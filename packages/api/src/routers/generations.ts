import { db } from "@dzrender/db"
import {
    countSourceImagesInProjectQuery,
    getAllGenerationsQuery,
    getGenerationByIdQuery,
    getGenerationWithChildrenQuery,
    insertGenerationQuery,
    insertGenerationImageQuery,
    insertTransactionQuery,
    deleteGenerationQuery,
    deductCreditsAtomicQuery,
} from "@dzrender/db/queries"
import {
    getAllGenerationsInputSchema,
    getGenerationInputSchema,
    deleteGenerationInputSchema,
    createSourceInputSchema,
    createGenerationInputSchema,
} from "@dzrender/schemas"
import { calculateGenerationCredits, modelSupportsResolution, getDefaultModelId } from "@dzrender/config"
import { TRPCError } from "@trpc/server"
import { protectedProcedure, router } from ".."
import { deleteUploadThingFiles } from "../services/uploadthing"
import { processGeneration } from "../services/generation-processor"

const MAX_SOURCE_IMAGES_PER_PROJECT = 50

function log(message: string, data?: Record<string, unknown>) {
    const timestamp = new Date().toISOString()
    if (data) {
        console.log(`${timestamp} [Generations] ${message}`, JSON.stringify(data))
    } else {
        console.log(`${timestamp} [Generations] ${message}`)
    }
}

export const generationsRouter = router({
    getAll: protectedProcedure
        .input(getAllGenerationsInputSchema.optional())
        .query(async ({ ctx, input }) => {
            return getAllGenerationsQuery(db, {
                userId: ctx.session.user.id,
                projectId: input?.projectId,
                type: input?.type,
                status: input?.status,
            })
        }),

    getById: protectedProcedure
        .input(getGenerationInputSchema)
        .query(async ({ ctx, input }) => {
            const generation = await getGenerationByIdQuery(db, {
                ...input,

                userId: ctx.session.user.id,
            })

            if (!generation) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Génération non trouvée",
                })
            }

            return generation
        }),

    createSource: protectedProcedure
        .input(createSourceInputSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id

            if (input.projectId) {
                const sourceCount = await countSourceImagesInProjectQuery(db, input.projectId)
                if (sourceCount >= MAX_SOURCE_IMAGES_PER_PROJECT) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: `Ce projet a atteint la limite de ${MAX_SOURCE_IMAGES_PER_PROJECT} images sources. Veuillez en supprimer pour en ajouter de nouvelles.`,
                    })
                }
            }

            const generation = await insertGenerationQuery(db, {
                userId,
                projectId: input.projectId,
                type: "source_image",
                modelId: getDefaultModelId(),
                resolution: "2K",
                aspectRatio: "square",
                prompt: input.name,
                cost: 0,
                status: "completed",
            })

            if (!generation) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create source generation",
                })
            }

            await insertGenerationImageQuery(db, {
                generationId: generation.id,
                imageUrl: input.imageUrl,
                role: "source",
                description: input.name,
            })

            await insertGenerationImageQuery(db, {
                generationId: generation.id,
                imageUrl: input.imageUrl,
                role: "result",
            })

            return generation
        }),

    create: protectedProcedure
        .input(createGenerationInputSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id
            const promptLength = input.prompt?.length ?? 0

            if (!modelSupportsResolution(input.modelId, input.resolution)) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: `Le modèle sélectionné ne supporte pas la résolution ${input.resolution}. Veuillez choisir une résolution différente.`,
                })
            }

            const cost = calculateGenerationCredits(input.modelId, input.resolution, promptLength)

            log("Creating generation", {
                userId,
                type: input.type,
                modelId: input.modelId,
                cost,
                imageCount: input.images.length,
            })

            const result = await db.transaction(async (tx) => {
                const deductResult = await deductCreditsAtomicQuery(tx, {
                    userId,
                    amount: cost,
                })

                if (!deductResult.success) {
                    throw new TRPCError({
                        code: "FORBIDDEN",
                        message: `Crédits insuffisants. Cette génération coûte ${cost} crédits.`,
                    })
                }

                await insertTransactionQuery(tx, {
                    userId,
                    type: "GENERATION_COST",
                    amount: -cost,
                    status: "SUCCESS",
                })

                const generation = await insertGenerationQuery(tx, {
                    userId,
                    projectId: input.projectId,
                    parentId: input.parentId,
                    type: input.type,
                    modelId: input.modelId,
                    resolution: input.resolution,
                    aspectRatio: input.aspectRatio,
                    presets: input.presets,
                    prompt: input.prompt,
                    cost,
                    status: "pending",
                })

                if (!generation) {
                    throw new TRPCError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: "Failed to create generation",
                    })
                }

                for (const image of input.images) {
                    await insertGenerationImageQuery(tx, {
                        generationId: generation.id,
                        imageUrl: image.imageUrl,
                        role: image.role,
                        description: image.description,
                    })
                }

                return { generation, remainingCredits: deductResult.newCredits }
            })

            log("Generation created, starting async processing", {
                generationId: result.generation.id,
            })

            const processingPromise = processGeneration(result.generation.id)
                .then((processingResult) => {
                    log("Async processing complete", {
                        generationId: result.generation.id,
                        success: processingResult.success,
                        resultUrl: processingResult.resultImageUrl,
                    })
                })
                .catch((error) => {
                    log("Async processing failed", {
                        generationId: result.generation.id,
                        error: error instanceof Error ? error.message : String(error),
                    })
                })

            if (ctx.waitUntil) {
                ctx.waitUntil(processingPromise)
            }

            return {
                success: true,
                generationId: result.generation.id,
                cost,
                remainingCredits: result.remainingCredits,
            }
        }),

    getStatus: protectedProcedure
        .input(getGenerationInputSchema)
        .query(async ({ ctx, input }) => {
            const generation = await getGenerationByIdQuery(db, {
                ...input,
                userId: ctx.session.user.id,
            })

            if (!generation) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Génération non trouvée",
                })
            }

            const resultImage = generation.images.find((img) => img.role === "result")

            return {
                id: generation.id,
                status: generation.status,
                resultImageUrl: resultImage?.imageUrl ?? null,
                updatedAt: generation.updatedAt,
            }
        }),

    delete: protectedProcedure
        .input(deleteGenerationInputSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id

            const generation = await getGenerationWithChildrenQuery(db, {
                ...input,
                userId,
            })

            if (!generation) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Génération non trouvée",
                })
            }

            if (generation.children.length > 0) {
                throw new TRPCError({
                    code: "PRECONDITION_FAILED",
                    message: "Impossible de supprimer une génération qui a des variantes. Supprimez d'abord les variantes.",
                })
            }

            const imageUrls = generation.images
                .map((img) => img.imageUrl)
                .filter((url): url is string => Boolean(url))

            if (imageUrls.length > 0) {
                const deleteResult = await deleteUploadThingFiles(imageUrls)
                if (!deleteResult.success) {
                    console.warn(
                        "[Generations] Some files could not be deleted from storage:",
                        deleteResult.failedUrls
                    )
                }
            }

            await deleteGenerationQuery(db, input.id)

            return { success: true }
        }),
})
