import { db, eq, schema } from "@dzrender/db";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "..";
import {
    createGenerationSchema,
    calculateGenerationCost,
    GENERATION_TYPES,
} from "../constants/generations";

export const generationsRouter = router({
    createSource: protectedProcedure
        .input(
            z.object({
                projectId: z.string(),
                imageUrl: z.string().url(),
                name: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;

            // Create generation record
            const [generation] = await db
                .insert(schema.generation)
                .values({
                    userId,
                    projectId: input.projectId,
                    type: GENERATION_TYPES.SOURCE_IMAGE,
                    resolution: "2K",
                    aspectRatio: "1:1",
                    cost: 0, // Source images are free
                    status: "completed",
                })
                .returning();

            if (!generation) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create source generation",
                });
            }    

            // Create source image record
            await db.insert(schema.generationImage).values({
                generationId: generation.id,
                imageUrl: input.imageUrl,
                role: "source",
                description: input.name || "Image Source",
            });

            // Create result image record (same as source for source_image type)
            await db.insert(schema.generationImage).values({
                generationId: generation.id,
                imageUrl: input.imageUrl,
                role: "result",
            });

            // Create empty prompt record
            await db.insert(schema.generationPrompt).values({
                generationId: generation.id,
                content: input.name || "Image Source",
                charCount: (input.name || "Image Source").length,
            });

            return generation;
        }),

    create: protectedProcedure
        .input(createGenerationSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;

            // Calculate prompt length for cost
            const promptLength = input.prompt?.length ?? 0;

            // Calculate the cost with new pricing model
            const cost = calculateGenerationCost(input.resolution, promptLength);

            // Fetch user's current credits
            const user = await db.query.user.findFirst({
                where: eq(schema.user.id, userId),
                columns: {
                    credits: true,
                },
            });

            if (!user) {
                throw new TRPCError({
                    code: "NOT_FOUND",
                    message: "Utilisateur non trouvé",
                });
            }

            // Check if user has enough credits
            const currentCredits = user.credits ?? 0;

            if (currentCredits < cost) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: `Crédits insuffisants. Vous avez ${currentCredits} crédits, mais cette génération coûte ${cost} crédits.`,
                });
            }

            // Create the generation record and deduct credits in a transaction
            const result = await db.transaction(async (tx) => {
                // Deduct credits
                await tx
                    .update(schema.user)
                    .set({
                        credits: currentCredits - cost,
                    })
                    .where(eq(schema.user.id, userId));

                // Create transaction record for audit
                await tx.insert(schema.transaction).values({
                    userId,
                    type: "GENERATION_COST",
                    amount: -cost,
                    status: "SUCCESS",
                });

                // Create generation record
                const [generation] = await tx
                    .insert(schema.generation)
                    .values({
                        userId,
                        projectId: input.projectId,
                        parentId: input.parentId,
                        type: input.type,
                        resolution: input.resolution,
                        aspectRatio: input.aspectRatio,
                        cost,
                        status: "pending",
                    })
                    .returning();

                if (!generation) {
                    throw new TRPCError({
                        code: "INTERNAL_SERVER_ERROR",
                        message: "Failed to create generation",
                    });
                }

                // Create image records
                for (const image of input.images) {
                    await tx.insert(schema.generationImage).values({
                        generationId: generation.id,
                        imageUrl: image.imageUrl,
                        role: image.role,
                        description: image.description,
                    });
                }

                // Create preset records if any
                if (input.presets && input.presets.length > 0) {
                    for (const preset of input.presets) {
                        await tx.insert(schema.generationPreset).values({
                            generationId: generation.id,
                            category: preset.category,
                            value: preset.value,
                        });
                    }
                }

                // Create prompt record if provided
                if (input.prompt) {
                    await tx.insert(schema.generationPrompt).values({
                        generationId: generation.id,
                        content: input.prompt,
                        charCount: promptLength,
                    });
                }

                return generation;
            });

            return {
                success: true,
                generationId: result.id,
                cost,
                remainingCredits: currentCredits - cost,
            };
        }),
});
