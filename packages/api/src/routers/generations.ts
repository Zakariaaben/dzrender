import { db, eq, schema } from "@dzrender/db";
import { TRPCError } from "@trpc/server";
import { protectedProcedure, router } from "..";
import {
    createGenerationSchema,
    calculateGenerationCost,
} from "../constants/generations";

export const generationsRouter = router({
    create: protectedProcedure
        .input(createGenerationSchema)
        .mutation(async ({ ctx, input  }) => {
            const userId = ctx.session.user.id;

            // Calculate the cost
            const cost = calculateGenerationCost(input.type, input.resolution);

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
            const [generation] = await db.transaction(async (tx) => {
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
                const newGeneration = await tx
                    .insert(schema.generation)
                    .values({
                        userId,
                        projectId: input.projectId,
                        type: input.type,
                        resolution: input.resolution,
                        aspectRatio: input.aspectRatio,
                        prompt: input.prompt,
                        sourceImageUrl: input.sourceImageUrl,
                        status: "pending",
                        
                    })
                    .returning();

                return newGeneration;
            });

            if (!generation) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create generation",
                });
            }

            return {
                success: true,
                generationId: generation.id,
                cost,
                remainingCredits: currentCredits - cost,
            };
        }),
});
