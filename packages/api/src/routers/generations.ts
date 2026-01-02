import { db } from "@dzrender/db"
import {
    countSourceImagesInProjectQuery,
    getAllGenerationsQuery,
    getGenerationByIdQuery,
    getGenerationWithChildrenQuery,
    getGenerationWithRegenerationsQuery,
    insertGenerationQuery,
    insertGenerationImageQuery,
    insertTransactionQuery,
    deleteGenerationQuery,
    deductCreditsAtomicQuery,
    countRegenerationsQuery,
    insertRegenerationQuery,
} from "@dzrender/db/queries"
import {
    getAllGenerationsInputSchema,
    getGenerationInputSchema,
    deleteGenerationInputSchema,
    createSourceInputSchema,
    createGenerationInputSchema,
    regenerateInputSchema,
} from "@dzrender/schemas"
import { 
    calculateGenerationCredits, 
    modelSupportsResolution, 
    getDefaultModelId,
    canRegenerateFree,
} from "@dzrender/config"
import { TRPCError } from "@trpc/server"
import { createLogger } from "@dzrender/logger"
import { protectedProcedure, router } from ".."
import { deleteUploadThingFiles } from "../services/uploadthing"
import { processGeneration } from "../services/generation-processor"

const MAX_SOURCE_IMAGES_PER_PROJECT = 50
const log = createLogger("generations")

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

    getWithRegenerations: protectedProcedure
        .input(getGenerationInputSchema)
        .query(async ({ ctx, input }) => {
            const generation = await getGenerationWithRegenerationsQuery(db, {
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

            log.info({ userId, generationId: generation.id, projectId: input.projectId }, "Source image created")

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

            log.info({
                userId,
                type: input.type,
                modelId: input.modelId,
                resolution: input.resolution,
                aspectRatio: input.aspectRatio,
                cost,
                imageCount: input.images.length,
            }, "Creating generation")

            const result = await db.transaction(async (tx) => {
                const deductResult = await deductCreditsAtomicQuery(tx, {
                    userId,
                    amount: cost,
                })

                if (!deductResult.success) {
                    log.warn({ userId, cost, required: cost }, "Insufficient credits")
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

            log.info({ generationId: result.generation.id, userId }, "Generation created, starting async processing")

            const processingPromise = processGeneration(result.generation.id)
                .then((processingResult) => {
                    log.info({
                        generationId: result.generation.id,
                        success: processingResult.success,
                        resultUrl: processingResult.resultImageUrl,
                    }, "Async processing complete")
                })
                .catch((error) => {
                    log.error({
                        generationId: result.generation.id,
                        err: error,
                    }, "Async processing failed")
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
                    log.warn({ generationId: input.id, failedUrls: deleteResult.failedUrls }, "Some files could not be deleted from storage")
                }
            }

            await deleteGenerationQuery(db, input.id)

            log.info({ generationId: input.id, userId }, "Generation deleted")

            return { success: true }
        }),

    regenerate: protectedProcedure
        .input(regenerateInputSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id

            const original = await getGenerationByIdQuery(db, {
                id: input.generationId,
                userId,
            })

            if (!original) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Génération originale non trouvée",
                })
            }

            if (original.status !== "completed") {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Seules les générations terminées peuvent être régénérées",
                })
            }

            if (original.regenerationOf) {
                throw new TRPCError({
                    code: "BAD_REQUEST",
                    message: "Impossible de régénérer à partir d'une régénération. Utilisez la génération originale.",
                })
            }

            const regenerationCount = await countRegenerationsQuery(db, original.id)

            const eligibility = canRegenerateFree(
                original.modelId,
                original.updatedAt,
                regenerationCount
            )

            if (!eligibility.canRegenerate) {
                log.debug({ userId, originalId: original.id, reason: eligibility.reason }, "Regeneration not eligible")
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: eligibility.reason ?? "Régénération gratuite non disponible",
                })
            }

            log.info({
                userId,
                originalId: original.id,
                regenerationCount,
                remainingSeconds: eligibility.remainingSeconds,
            }, "Creating free regeneration")

            const result = await db.transaction(async (tx) => {
                const regeneration = await insertRegenerationQuery(tx, {
                    userId,
                    projectId: original.projectId ?? undefined,
                    regenerationOf: original.id,
                    type: original.type,
                    modelId: original.modelId,
                    resolution: original.resolution,
                    aspectRatio: original.aspectRatio ?? undefined,
                    presets: original.presets ?? undefined,
                    prompt: input.prompt ?? original.prompt ?? undefined,
                    cost: 0,
                })

                if (!regeneration) {
                    throw new TRPCError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: "Failed to create regeneration",
                    })
                }

                const sourceImages = original.images.filter((img) => img.role === "source")
                for (const image of sourceImages) {
                    await insertGenerationImageQuery(tx, {
                        generationId: regeneration.id,
                        imageUrl: image.imageUrl,
                        role: image.role,
                        description: image.description ?? undefined,
                    })
                }

                return { regeneration }
            })

            log.info({
                regenerationId: result.regeneration.id,
                originalId: original.id,
                userId,
            }, "Regeneration created, starting async processing")

            const processingPromise = processGeneration(result.regeneration.id)
                .then((processingResult) => {
                    log.info({
                        regenerationId: result.regeneration.id,
                        success: processingResult.success,
                    }, "Regeneration processing complete")
                })
                .catch((error) => {
                    log.error({
                        regenerationId: result.regeneration.id,
                        err: error,
                    }, "Regeneration processing failed")
                })

            if (ctx.waitUntil) {
                ctx.waitUntil(processingPromise)
            }

            return {
                success: true,
                generationId: result.regeneration.id,
                cost: 0,
                remainingSeconds: eligibility.remainingSeconds,
            }
        }),
})
