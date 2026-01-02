import { eq, and, desc, count } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type {
    GetAllGenerationsInput,
    GetGenerationInput,
    InsertGenerationInput,
    InsertGenerationImageInput,
    UpdateGenerationStatusInput,
} from "@dzrender/schemas"
import type { GenerationTypeId, AIModelId, ResolutionId, AspectRatioId } from "@dzrender/config"

export const countSourceImagesInProjectQuery = async (
    db: DbOrTx,
    projectId: string
) => {
    const [result] = await db
        .select({ count: count() })
        .from(schema.generation)
        .where(
            and(
                eq(schema.generation.projectId, projectId),
                eq(schema.generation.type, "source_image")
            )
        )
    return result?.count ?? 0
}

export const getAllGenerationsQuery = async (
    db: DbOrTx,
    input: GetAllGenerationsInput & { userId: string }
) => {
    return db.query.generation.findMany({
        where: and(
            eq(schema.generation.userId, input.userId),
            input.projectId ? eq(schema.generation.projectId, input.projectId) : undefined,
            input.type ? eq(schema.generation.type, input.type) : undefined,
            input.status ? eq(schema.generation.status, input.status) : undefined
        ),
        with: {
            images: true,
            project: {
                columns: {
                    id: true,
                    name: true,
                    expiresAt: true,
                },
            },
        },
        orderBy: [desc(schema.generation.createdAt)],
    })
}

export const getGenerationByIdQuery = async (
    db: DbOrTx,
    input: GetGenerationInput & { userId: string }
) => {
    return db.query.generation.findFirst({
        where: and(
            eq(schema.generation.id, input.id),
            eq(schema.generation.userId, input.userId)
        ),
        with: {
            images: true,
            project: {
                columns: {
                    id: true,
                    name: true,
                },
            },
            parent: {
                with: {
                    images: true,
                },
            },
            children: {
                with: {
                    images: true,
                },
            },
        },
    })
}

export const getGenerationWithChildrenQuery = async (
    db: DbOrTx,
    input: GetGenerationInput & { userId: string }
) => {
    return db.query.generation.findFirst({
        where: and(
            eq(schema.generation.id, input.id),
            eq(schema.generation.userId, input.userId)
        ),
        with: {
            images: true,
            children: {
                columns: { id: true },
            },
        },
    })
}

export const insertGenerationQuery = async (
    db: DbOrTx,
    input: InsertGenerationInput
) => {
    const [result] = await db
        .insert(schema.generation)
        .values({
            userId: input.userId,
            projectId: input.projectId,
            parentId: input.parentId,
            type: input.type,
            modelId: input.modelId,
            resolution: input.resolution,
            aspectRatio: input.aspectRatio,
            presets: input.presets,
            prompt: input.prompt,
            cost: input.cost,
            status: input.status ?? "pending",
        })
        .returning()
    return result
}

export const insertGenerationImageQuery = async (
    db: DbOrTx,
    input: InsertGenerationImageInput
) => {
    const [result] = await db
        .insert(schema.generationImage)
        .values({
            generationId: input.generationId,
            imageUrl: input.imageUrl,
            role: input.role,
            description: input.description,
        })
        .returning()
    return result
}

export const deleteGenerationQuery = async (db: DbOrTx, generationId: string) => {
    await db.delete(schema.generation).where(eq(schema.generation.id, generationId))
}

// ============================================================================
// Queries for AI Generation Processing
// ============================================================================

export const getGenerationForProcessingQuery = async (
    db: DbOrTx,
    generationId: string
) => {
    return db.query.generation.findFirst({
        where: eq(schema.generation.id, generationId),
        with: {
            images: true,
        },
    })
}

export const claimGenerationForProcessingQuery = async (
    db: DbOrTx,
    generationId: string
): Promise<boolean> => {
    const result = await db
        .update(schema.generation)
        .set({
            status: "processing",
            updatedAt: new Date()
        })
        .where(
            and(
                eq(schema.generation.id, generationId),
                eq(schema.generation.status, "pending")
            )
        )
        .returning({ id: schema.generation.id })

    return result.length > 0
}

/**
 * Update generation status after AI processing
 */
/**
 * Update generation status after AI processing
 */
export const updateGenerationStatusQuery = async (
    db: DbOrTx,
    input: UpdateGenerationStatusInput
) => {
    const [result] = await db
        .update(schema.generation)
        .set({
            status: input.status,
            updatedAt: new Date(),
        })
        .where(eq(schema.generation.id, input.id))
        .returning()
    return result
}

// ============================================================================
// Generation Metrics Queries
// ============================================================================

export interface InsertGenerationMetricsInput {
    generationId: string
    modelId: string
    inputTokens: number
    outputTokens: number
    totalTokens: number
    priceInputPer1M: number      // In cents
    priceOutputPer1M: number     // In cents
    costCents: number            // Pre-calculated cost in cents
    processingTimeMs: number
    imageSizeBytes: number
    attemptNumber: number
}

/**
 * Calculate cost in cents from token usage and pricing
 * Note: outputTokens already includes image tokens (~1290 per image)
 */
export function calculateCostCents(
    inputTokens: number,
    outputTokens: number,
    priceInputPer1M: number,
    priceOutputPer1M: number
): number {
    const inputCost = (inputTokens / 1_000_000) * priceInputPer1M
    const outputCost = (outputTokens / 1_000_000) * priceOutputPer1M
    return Math.round(inputCost + outputCost)
}

/**
 * Insert generation metrics with price snapshot
 * Prices and cost are stored in cents for precision
 */
export const insertGenerationMetricsQuery = async (
    db: DbOrTx,
    input: InsertGenerationMetricsInput
) => {
    const [result] = await db
        .insert(schema.generationMetrics)
        .values({
            generationId: input.generationId,
            modelId: input.modelId,
            inputTokens: input.inputTokens,
            outputTokens: input.outputTokens,
            totalTokens: input.totalTokens,
            priceInputPer1M: input.priceInputPer1M,
            priceOutputPer1M: input.priceOutputPer1M,
            costCents: input.costCents,
            processingTimeMs: input.processingTimeMs,
            imageSizeBytes: input.imageSizeBytes,
            attemptNumber: input.attemptNumber,
        })
        .returning()

    return result
}

/**
 * Get all metrics for a generation (including retries)
 */
export const getGenerationMetricsQuery = async (
    db: DbOrTx,
    generationId: string
) => {
    return db.query.generationMetrics.findMany({
        where: eq(schema.generationMetrics.generationId, generationId),
        orderBy: [desc(schema.generationMetrics.attemptNumber)],
    })
}

// ============================================================================
// Regeneration Queries
// ============================================================================

export const countRegenerationsQuery = async (
    db: DbOrTx,
    originalGenerationId: string
): Promise<number> => {
    const [result] = await db
        .select({ count: count() })
        .from(schema.generation)
        .where(eq(schema.generation.regenerationOf, originalGenerationId))
    return result?.count ?? 0
}

export const getGenerationWithRegenerationsQuery = async (
    db: DbOrTx,
    input: GetGenerationInput & { userId: string }
) => {
    return db.query.generation.findFirst({
        where: and(
            eq(schema.generation.id, input.id),
            eq(schema.generation.userId, input.userId)
        ),
        with: {
            images: true,
            project: {
                columns: {
                    id: true,
                    name: true,
                },
            },
            regenerations: {
                with: {
                    images: true,
                },
                orderBy: [desc(schema.generation.createdAt)],
            },
        },
    })
}

export interface InsertRegenerationInput {
    userId: string
    projectId?: string
    regenerationOf: string
    type: GenerationTypeId
    modelId: AIModelId
    resolution: ResolutionId
    aspectRatio?: AspectRatioId
    presets?: schema.GenerationPresets
    prompt?: string
    cost: number
}

export const insertRegenerationQuery = async (
    db: DbOrTx,
    input: InsertRegenerationInput
) => {
    const [result] = await db
        .insert(schema.generation)
        .values({
            userId: input.userId,
            projectId: input.projectId,
            regenerationOf: input.regenerationOf,
            type: input.type,
            modelId: input.modelId,
            resolution: input.resolution,
            aspectRatio: input.aspectRatio,
            presets: input.presets,
            prompt: input.prompt,
            cost: input.cost,
            status: "pending",
        })
        .returning()
    return result
}
