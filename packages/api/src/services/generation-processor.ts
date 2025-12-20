import { db } from "@dzrender/db"
import {
    getGenerationForProcessingQuery,
    claimGenerationForProcessingQuery,
    updateGenerationStatusQuery,
    insertGenerationImageQuery,
    insertTransactionQuery,
    addCreditsAtomicQuery,
    insertGenerationMetricsQuery,
    calculateCostCents,
    upsertDailyMetricsQuery,
} from "@dzrender/db/queries"
import type { GenerationTypeId, AspectRatioId, ResolutionId, AIModelId } from "@dzrender/config"
import { getPricingSnapshotCents, getDefaultModelId } from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"
import { tryCatch } from "@dzrender/common"
import { generateArchitecturalRender } from "./ai-generation"
import { uploadFromBuffer } from "./uploadthing"

const PROCESSOR_CONFIG = {
    maxRetries: 0,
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

function log(generationId: string, message: string, data?: Record<string, unknown>) {
    const timestamp = new Date().toISOString()
    const prefix = `[Generation:${generationId}]`
    if (data) {
        console.log(`${timestamp} ${prefix} ${message}`, JSON.stringify(data))
    } else {
        console.log(`${timestamp} ${prefix} ${message}`)
    }
}

function logError(generationId: string, message: string, error?: unknown) {
    const timestamp = new Date().toISOString()
    const prefix = `[Generation:${generationId}]`
    const errorMsg = error instanceof Error ? error.message : String(error)
    console.error(`${timestamp} ${prefix} ERROR: ${message}`, errorMsg)
}

async function refundCredits(
    userId: string,
    generationId: string,
    cost: number
): Promise<void> {
    if (cost <= 0 || cost > 1000) {
        logError(generationId, `Invalid refund amount: ${cost}`)
        return
    }

    log(generationId, "Initiating refund", { userId, cost })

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
        logError(generationId, "Refund failed", error)
    } else {
        log(generationId, "Refund completed", { cost })
    }
}

export async function processGeneration(generationId: string): Promise<ProcessingResult> {
    const startTime = Date.now()
    log(generationId, "Starting processing")

    const claimed = await claimGenerationForProcessingQuery(db, generationId)

    if (!claimed) {
        log(generationId, "Failed to claim - already processing or not found")
        return {
            success: false,
            generationId,
            error: "Generation already being processed or not found",
        }
    }

    log(generationId, "Claimed for processing")

    const generation = await getGenerationForProcessingQuery(db, generationId)

    if (!generation) {
        logError(generationId, "Generation not found after claiming")
        return {
            success: false,
            generationId,
            error: "Generation not found",
        }
    }

    log(generationId, "Loaded generation data", {
        type: generation.type,
        userId: generation.userId,
        cost: generation.cost,
        imageCount: generation.images.length,
    })

    const sourceImages = generation.images
        .filter((img) => img.role === "source" || img.role === "additional")
        .map((img) => ({
            imageUrl: img.imageUrl,
            role: img.role as "source" | "additional",
        }))

    if (sourceImages.length === 0) {
        logError(generationId, "No source images provided")
        await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
        await refundCredits(generation.userId, generationId, generation.cost)
        return {
            success: false,
            generationId,
            error: "No source images provided",
        }
    }

    log(generationId, "Source images ready", { count: sourceImages.length })

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= PROCESSOR_CONFIG.maxRetries + 1; attempt++) {
        log(generationId, `Attempt ${attempt}/${PROCESSOR_CONFIG.maxRetries + 1}`)

        const [error, result] = await tryCatch(async () => {
            log(generationId, "Calling AI generation service")
            const aiStartTime = Date.now()

            const aiResult = await generateArchitecturalRender({
                modelId: (generation.modelId ?? getDefaultModelId()) as AIModelId,
                sourceImages,
                generationType: generation.type as GenerationTypeId,
                presets: generation.presets as PresetsInput | null,
                customPrompt: generation.prompt,
                aspectRatio: (generation.aspectRatio ?? "landscape_16_9") as AspectRatioId,
                resolution: (generation.resolution ?? "2K") as ResolutionId,
            })

            const aiDuration = Date.now() - aiStartTime
            const imageSizeBytes = aiResult.imageData.length

            log(generationId, "AI generation completed", {
                durationMs: aiDuration,
                modelId: aiResult.usage.modelId,
                mediaType: aiResult.mediaType,
                sizeBytes: imageSizeBytes,
                inputTokens: aiResult.usage.inputTokens,
                outputTokens: aiResult.usage.outputTokens,
                totalTokens: aiResult.usage.totalTokens,
            })

            // Snapshot current pricing (in cents)
            const pricingSnapshot = getPricingSnapshotCents(aiResult.usage.modelId)
            if (!pricingSnapshot) {
                logError(generationId, `Unknown model pricing: ${aiResult.usage.modelId}`)
                throw new Error(`Unknown model pricing: ${aiResult.usage.modelId}`)
            }

            // Calculate cost in cents
            const costCents = calculateCostCents(
                aiResult.usage.inputTokens,
                aiResult.usage.outputTokens,
                pricingSnapshot.priceInputPer1MCents,
                pricingSnapshot.priceOutputPer1MCents
            )

            // Record metrics for this attempt (even if upload fails later)
            await insertGenerationMetricsQuery(db, {
                generationId,
                modelId: aiResult.usage.modelId,
                inputTokens: aiResult.usage.inputTokens,
                outputTokens: aiResult.usage.outputTokens,
                totalTokens: aiResult.usage.totalTokens,
                priceInputPer1M: pricingSnapshot.priceInputPer1MCents,
                priceOutputPer1M: pricingSnapshot.priceOutputPer1MCents,
                costCents,
                processingTimeMs: aiDuration,
                imageSizeBytes,
                attemptNumber: attempt,
            })

            await upsertDailyMetricsQuery(db, {
                date: new Date().toISOString().split('T')[0]!,
                modelId: aiResult.usage.modelId,
                generationCount: 1,
                successCount: 1,
                failedCount: 0,
                totalInputTokens: aiResult.usage.inputTokens,
                totalOutputTokens: aiResult.usage.outputTokens,
                totalCostCents: costCents,
                totalProcessingTimeMs: aiDuration,
                totalImageSizeBytes: imageSizeBytes,
                totalCreditsSpent: generation.cost,
            })

            log(generationId, "Metrics recorded", {
                attempt,
                costCents,
                costUsd: (costCents / 100).toFixed(4),
                priceSnapshot: pricingSnapshot,
            })

            const filename = generateResultFilename(generationId, aiResult.mediaType)
            log(generationId, "Uploading to storage", { filename })

            const uploadStartTime = Date.now()
            const uploadResult = await uploadFromBuffer(
                aiResult.imageData,
                filename,
                aiResult.mediaType
            )

            if (!uploadResult) {
                throw new Error("Failed to upload generated image to storage")
            }

            const uploadDuration = Date.now() - uploadStartTime
            log(generationId, "Upload completed", {
                durationMs: uploadDuration,
                url: uploadResult.url,
            })

            log(generationId, "Saving result to database")
            await db.transaction(async (tx) => {
                await insertGenerationImageQuery(tx, {
                    generationId,
                    imageUrl: uploadResult.url,
                    role: "result",
                })

                await updateGenerationStatusQuery(tx, { id: generationId, status: "completed" })
            })

            log(generationId, "Database updated successfully")
            return uploadResult.url
        })

        if (result) {
            const totalDuration = Date.now() - startTime
            log(generationId, "Processing completed successfully", {
                totalDurationMs: totalDuration,
                resultUrl: result,
            })
            return {
                success: true,
                generationId,
                resultImageUrl: result,
            }
        }

        lastError = error instanceof Error ? error : new Error(String(error))
        logError(generationId, `Attempt ${attempt} failed`, lastError)

        if (attempt <= PROCESSOR_CONFIG.maxRetries) {
            log(generationId, `Waiting ${PROCESSOR_CONFIG.retryDelayMs}ms before retry`)
            await sleep(PROCESSOR_CONFIG.retryDelayMs)
        }
    }

    const totalDuration = Date.now() - startTime
    logError(generationId, "All attempts exhausted", lastError)
    log(generationId, "Marking as failed and refunding", { totalDurationMs: totalDuration })

    await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
    await refundCredits(generation.userId, generationId, generation.cost)

    await upsertDailyMetricsQuery(db, {
        date: new Date().toISOString().split('T')[0]!,
        modelId: generation.modelId ?? getDefaultModelId(),
        generationCount: 1,
        successCount: 0,
        failedCount: 1,
        totalInputTokens: 0,
        totalOutputTokens: 0,
        totalCostCents: 0,
        totalProcessingTimeMs: totalDuration,
        totalImageSizeBytes: 0,
        totalCreditsSpent: 0,
    })

    return {
        success: false,
        generationId,
        error: lastError?.message ?? "Unknown error during generation",
    }
}
