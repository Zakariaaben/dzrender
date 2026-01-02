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
import { createOperationLogger } from "@dzrender/logger"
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

async function refundCredits(
    userId: string,
    generationId: string,
    cost: number
): Promise<void> {
    const log = createOperationLogger("refund", generationId, { userId })

    if (cost <= 0 || cost > 1000) {
        log.error({ cost }, "Invalid refund amount")
        return
    }

    log.info({ cost }, "Initiating refund")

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
        log.error({ err: error, cost }, "Refund failed")
    } else {
        log.info({ cost }, "Refund completed")
    }
}

export async function processGeneration(generationId: string): Promise<ProcessingResult> {
    const log = createOperationLogger("generation", generationId)
    const startTime = Date.now()
    
    log.info("Starting processing")

    const claimed = await claimGenerationForProcessingQuery(db, generationId)

    if (!claimed) {
        log.warn("Failed to claim - already processing or not found")
        return {
            success: false,
            generationId,
            error: "Generation already being processed or not found",
        }
    }

    log.debug("Claimed for processing")

    const generation = await getGenerationForProcessingQuery(db, generationId)

    if (!generation) {
        log.error("Generation not found after claiming")
        return {
            success: false,
            generationId,
            error: "Generation not found",
        }
    }

    log.info({
        type: generation.type,
        userId: generation.userId,
        cost: generation.cost,
        imageCount: generation.images.length,
        modelId: generation.modelId,
        aspectRatio: generation.aspectRatio,
        resolution: generation.resolution,
    }, "Loaded generation data")

    const sourceImages = generation.images
        .filter((img) => img.role === "source" || img.role === "additional")
        .map((img) => ({
            imageUrl: img.imageUrl,
            role: img.role as "source" | "additional",
        }))

    if (sourceImages.length === 0) {
        log.error("No source images provided")
        await updateGenerationStatusQuery(db, { id: generationId, status: "failed" })
        await refundCredits(generation.userId, generationId, generation.cost)
        return {
            success: false,
            generationId,
            error: "No source images provided",
        }
    }

    log.debug({ count: sourceImages.length }, "Source images ready")

    let lastError: Error | null = null

    for (let attempt = 1; attempt <= PROCESSOR_CONFIG.maxRetries + 1; attempt++) {
        log.info({ attempt, maxAttempts: PROCESSOR_CONFIG.maxRetries + 1 }, "Starting attempt")

        const [error, result] = await tryCatch(async () => {
            log.debug("Calling AI generation service")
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

            log.info({
                durationMs: aiDuration,
                modelId: aiResult.usage.modelId,
                mediaType: aiResult.mediaType,
                sizeBytes: imageSizeBytes,
                inputTokens: aiResult.usage.inputTokens,
                outputTokens: aiResult.usage.outputTokens,
                totalTokens: aiResult.usage.totalTokens,
            }, "AI generation completed")

            const pricingSnapshot = getPricingSnapshotCents(aiResult.usage.modelId)
            if (!pricingSnapshot) {
                log.error({ modelId: aiResult.usage.modelId }, "Unknown model pricing")
                throw new Error(`Unknown model pricing: ${aiResult.usage.modelId}`)
            }

            const costCents = calculateCostCents(
                aiResult.usage.inputTokens,
                aiResult.usage.outputTokens,
                pricingSnapshot.priceInputPer1MCents,
                pricingSnapshot.priceOutputPer1MCents
            )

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

            log.debug({
                attempt,
                costCents,
                costUsd: (costCents / 100).toFixed(4),
            }, "Metrics recorded")

            const filename = generateResultFilename(generationId, aiResult.mediaType)
            log.debug({ filename }, "Uploading to storage")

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
            log.debug({ durationMs: uploadDuration }, "Upload completed")

            log.debug("Saving result to database")
            await db.transaction(async (tx) => {
                await insertGenerationImageQuery(tx, {
                    generationId,
                    imageUrl: uploadResult.url,
                    role: "result",
                })

                await updateGenerationStatusQuery(tx, { id: generationId, status: "completed" })
            })

            log.debug("Database updated successfully")
            return uploadResult.url
        })

        if (result) {
            const totalDuration = Date.now() - startTime
            log.info({
                totalDurationMs: totalDuration,
                resultUrl: result,
            }, "Processing completed successfully")
            return {
                success: true,
                generationId,
                resultImageUrl: result,
            }
        }

        lastError = error instanceof Error ? error : new Error(String(error))
        log.error({ err: lastError, attempt }, "Attempt failed")

        if (attempt <= PROCESSOR_CONFIG.maxRetries) {
            log.debug({ delayMs: PROCESSOR_CONFIG.retryDelayMs }, "Waiting before retry")
            await sleep(PROCESSOR_CONFIG.retryDelayMs)
        }
    }

    const totalDuration = Date.now() - startTime
    log.error({ err: lastError, totalDurationMs: totalDuration }, "All attempts exhausted")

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
