import { db } from "@dzrender/db"
import {
    getGenerationForProcessingQuery,
    claimGenerationForProcessingQuery,
    updateGenerationStatusQuery,
    insertGenerationImageQuery,
    insertTransactionQuery,
    addCreditsAtomicQuery,
} from "@dzrender/db/queries"
import type { GenerationTypeId, AspectRatioId, ResolutionId } from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { tryCatch } from "@dzrender/common"
import { generateArchitecturalRender } from "./ai-generation"
import { uploadFromBuffer } from "./uploadthing"

const PROCESSOR_CONFIG = {
    maxRetries: 2,
    retryDelayMs: 2000,
}

export interface ProcessingResult {
    success: boolean
    generationId: string
    resultImageUrl?: string
    error?: string
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

function generateResultFilename(generationId: string, mediaType: string): string {
    const extension = mediaType.split("/")[1] || "png"
    const timestamp = Date.now()
    return `generation-${generationId}-${timestamp}.${extension}`
}

async function refundCredits(
    userId: string,
    generationId: string,
    cost: number
): Promise<void> {
    if (cost <= 0 || cost > 1000) {
        console.error(`[GenerationProcessor] Invalid refund amount: ${cost}`);
        return;
    }

    const [error] = await tryCatch(
        db.transaction(async (tx) => {
            await addCreditsAtomicQuery(tx, {
                userId,
                amount: cost,
            })

            await insertTransactionQuery(tx, {
                userId,
                type: "REFUND",
                amount: cost,
                status: "SUCCESS",
                referenceId: generationId,
            })
        })
    )

    if (error) {
        console.error(`[GenerationProcessor] Refund failed for generation ${generationId}`);
    }
}

export async function processGeneration(generationId: string): Promise<ProcessingResult> {
    const claimed = await claimGenerationForProcessingQuery(db, generationId)

    if (!claimed) {
        return {
            success: false,
            generationId,
            error: "Generation already being processed or not found",
        }
    }

    const generation = await getGenerationForProcessingQuery(db, generationId)

    if (!generation) {
        return {
            success: false,
            generationId,
            error: "Generation not found",
        }
    }

    const sourceImages = generation.images
        .filter((img) => img.role === "source" || img.role === "additional")
        .map((img) => ({
            imageUrl: img.imageUrl,
            role: img.role as "source" | "additional",
        }))

    if (sourceImages.length === 0) {
        await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
        await refundCredits(generation.userId, generationId, generation.cost)
        return {
            success: false,
            generationId,
            error: "No source images provided",
        }
    }

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= PROCESSOR_CONFIG.maxRetries + 1; attempt++) {
        const [error, result] = await tryCatch(async () => {
            const aiResult = await generateArchitecturalRender({
                sourceImages,
                generationType: generation.type as GenerationTypeId,
                presets: generation.presets as PresetsInput | null,
                customPrompt: generation.prompt,
                aspectRatio: (generation.aspectRatio ?? "landscape_16_9") as AspectRatioId,
                resolution: (generation.resolution ?? "2K") as ResolutionId,
            })

            const filename = generateResultFilename(generationId, aiResult.mediaType)
            const uploadResult = await uploadFromBuffer(
                aiResult.imageData,
                filename,
                aiResult.mediaType
            )

            if (!uploadResult) {
                throw new Error("Failed to upload generated image to storage")
            }

            await insertGenerationImageQuery(db, {
                generationId,
                imageUrl: uploadResult.url,
                role: "result",
            })

            await updateGenerationStatusQuery(db, { id: generationId, status: "completed" })

            return uploadResult.url
        })

        if (result) {
            return {
                success: true,
                generationId,
                resultImageUrl: result,
            }
        }

        lastError = error instanceof Error ? error : new Error(String(error))

        if (attempt <= PROCESSOR_CONFIG.maxRetries) {
            await sleep(PROCESSOR_CONFIG.retryDelayMs)
        }
    }

    await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
    await refundCredits(generation.userId, generationId, generation.cost)

    return {
        success: false,
        generationId,
        error: lastError?.message ?? "Unknown error during generation",
    }
}

export function processGenerationInBackground(generationId: string): void {
    setImmediate(async () => {
        const [error] = await tryCatch(processGeneration(generationId))
        if (error) {
            console.error(`[GenerationProcessor] Unhandled error for ${generationId}`);
        }
    })
}
