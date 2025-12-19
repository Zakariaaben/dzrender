import { db } from "@dzrender/db"
import {
    getGenerationForProcessingQuery,
    claimGenerationForProcessingQuery,
    updateGenerationStatusQuery,
    insertGenerationImageQuery,
    insertTransactionQuery,
    getUserCreditsQuery,
    updateUserCreditsQuery,
} from "@dzrender/db/queries"
import type { GenerationTypeId, AspectRatioId, ResolutionId } from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { generateArchitecturalRender } from "./ai-generation"
import { uploadFromBuffer } from "./uploadthing"

/**
 * Configuration for the generation processor
 */
const PROCESSOR_CONFIG = {
    /** Maximum number of retry attempts */
    maxRetries: 2,
    /** Delay between retries in ms */
    retryDelayMs: 2000,
}

/**
 * Result of processing a generation
 */
export interface ProcessingResult {
    success: boolean
    generationId: string
    resultImageUrl?: string
    error?: string
}

/**
 * Sleep helper for retry delays
 */
function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Generate a unique filename for the result image
 */
function generateResultFilename(generationId: string, mediaType: string): string {
    const extension = mediaType.split("/")[1] || "png"
    const timestamp = Date.now()
    return `generation-${generationId}-${timestamp}.${extension}`
}

/**
 * Refund credits to user when generation fails
 */
async function refundCredits(
    userId: string,
    generationId: string,
    cost: number
): Promise<void> {
    try {
        await db.transaction(async (tx) => {
            const currentCredits = await getUserCreditsQuery(tx, userId)

            await updateUserCreditsQuery(tx, {
                userId,
                credits: currentCredits + cost,
            })

            await insertTransactionQuery(tx, {
                userId,
                type: "REFUND",
                amount: cost,
                status: "SUCCESS",
                referenceId: generationId,
            })
        })

        console.log(`[GenerationProcessor] Refunded ${cost} credits to user ${userId} for generation ${generationId}`)
    } catch (error) {
        console.error(`[GenerationProcessor] Failed to refund credits for generation ${generationId}:`, error)
        // Don't throw - we don't want refund failure to mask the original error
    }
}

/**
 * Process a single generation request
 * 
 * This function:
 * 1. Fetches the generation data from DB
 * 2. Calls the AI service with retry logic
 * 3. Uploads the result to UploadThing
 * 4. Updates the generation status in DB
 * 5. Refunds credits if the generation fails after all retries
 */
export async function processGeneration(generationId: string): Promise<ProcessingResult> {
    console.log(`[GenerationProcessor] Starting processing for generation ${generationId}`)

    // Atomically claim this generation (prevents race conditions)
    const claimed = await claimGenerationForProcessingQuery(db, generationId)

    if (!claimed) {
        console.log(`[GenerationProcessor] Generation ${generationId} already claimed or not pending`)
        return {
            success: false,
            generationId,
            error: "Generation already being processed or not found",
        }
    }

    // Fetch generation data
    const generation = await getGenerationForProcessingQuery(db, generationId)

    if (!generation) {
        console.error(`[GenerationProcessor] Generation ${generationId} not found after claim`)
        return {
            success: false,
            generationId,
            error: "Generation not found",
        }
    }

    // Get source images
    const sourceImages = generation.images
        .filter((img) => img.role === "source" || img.role === "additional")
        .map((img) => ({
            imageUrl: img.imageUrl,
            role: img.role as "source" | "additional",
        }))

    if (sourceImages.length === 0) {
        console.error(`[GenerationProcessor] No source images for generation ${generationId}`)
        await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
        await refundCredits(generation.userId, generationId, generation.cost)
        return {
            success: false,
            generationId,
            error: "No source images provided",
        }
    }

    // Attempt generation with retries
    let lastError: Error | null = null

    for (let attempt = 1; attempt <= PROCESSOR_CONFIG.maxRetries + 1; attempt++) {
        try {
            console.log(`[GenerationProcessor] Attempt ${attempt}/${PROCESSOR_CONFIG.maxRetries + 1} for generation ${generationId}`)

            // Call AI service
            const result = await generateArchitecturalRender({
                sourceImages,
                generationType: generation.type as GenerationTypeId,
                presets: generation.presets as PresetsInput | null,
                customPrompt: generation.prompt,
                aspectRatio: (generation.aspectRatio ?? "landscape_16_9") as AspectRatioId,
                resolution: (generation.resolution ?? "2K") as ResolutionId,
            })

            // Upload result to UploadThing
            const filename = generateResultFilename(generationId, result.mediaType)
            const uploadResult = await uploadFromBuffer(
                result.imageData,
                filename,
                result.mediaType
            )

            if (!uploadResult) {
                throw new Error("Failed to upload generated image to storage")
            }

            // Save result image to DB
            await insertGenerationImageQuery(db, {
                generationId,
                imageUrl: uploadResult.url,
                role: "result",
            })

            // Mark generation as completed
            await updateGenerationStatusQuery(db, { id: generationId, status: "completed" })

            console.log(`[GenerationProcessor] Successfully completed generation ${generationId}`)

            return {
                success: true,
                generationId,
                resultImageUrl: uploadResult.url,
            }
        } catch (error) {
            lastError = error instanceof Error ? error : new Error(String(error))
            console.error(`[GenerationProcessor] Attempt ${attempt} failed for generation ${generationId}:`, lastError.message)

            // Wait before retrying (except on last attempt)
            if (attempt <= PROCESSOR_CONFIG.maxRetries) {
                await sleep(PROCESSOR_CONFIG.retryDelayMs)
            }
        }
    }

    // All retries exhausted - mark as failed and refund
    console.error(`[GenerationProcessor] All retries exhausted for generation ${generationId}`)

    await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
    await refundCredits(generation.userId, generationId, generation.cost)

    return {
        success: false,
        generationId,
        error: lastError?.message ?? "Unknown error during generation",
    }
}

/**
 * Process a generation in the background (fire-and-forget)
 * 
 * This function starts the processing but doesn't wait for it to complete.
 * Errors are logged but not thrown.
 */
export function processGenerationInBackground(generationId: string): void {
    // Use setImmediate to ensure we don't block the response
    setImmediate(async () => {
        try {
            await processGeneration(generationId)
        } catch (error) {
            console.error(`[GenerationProcessor] Unhandled error processing generation ${generationId}:`, error)
        }
    })
}
