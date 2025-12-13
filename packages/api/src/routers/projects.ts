import { db, eq, schema, desc, and } from "@dzrender/db";
import { z } from "zod";
import { protectedProcedure, router } from "..";

export const projectsRouter = router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
        const userId = ctx.session.user.id;
        return await db.query.project.findMany({
            where: eq(schema.project.userId, userId),
            orderBy: [desc(schema.project.createdAt)],
        });
    }),

    getById: protectedProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const project = await db.query.project.findFirst({
                where: and(eq(schema.project.id, input.id), eq(schema.project.userId, userId)),
                with: {
                    generations: {
                        with: {
                            images: true,
                            prompt: true,
                        },
                    },
                },
            });
            return project;
        }),

    create: protectedProcedure
        .input(
            z.object({
                name: z.string().min(1, "Le nom est requis"),
                description: z.string().optional(),
                globalPrompt: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const [newProject] = await db
                .insert(schema.project)
                .values({
                    userId,
                    name: input.name,
                    description: input.description,
                    globalPrompt: input.globalPrompt,
                })
                .returning();
            return newProject;
        }),

    update: protectedProcedure
        .input(
            z.object({
                id: z.string(),
                name: z.string().min(1, "Le nom est requis").optional(),
                description: z.string().optional(),
                globalPrompt: z.string().optional(),
            })
        )
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            const { id, ...data } = input;

            const [updatedProject] = await db
                .update(schema.project)
                .set({
                    ...data,
                    updatedAt: new Date(),
                })
                .where(and(eq(schema.project.id, id), eq(schema.project.userId, userId)))
                .returning();

            return updatedProject;
        }),

    delete: protectedProcedure
        .input(z.object({ id: z.string() }))
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id;
            await db
                .delete(schema.project)
                .where(and(eq(schema.project.id, input.id), eq(schema.project.userId, userId)));
            return { success: true };
        }),
});
