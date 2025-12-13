import { db } from "@dzrender/db"
import {
    getProjectsByUserQuery,
    getProjectByIdQuery,
    createProjectQuery,
    updateProjectQuery,
    deleteProjectQuery,
} from "@dzrender/db/queries"
import { createProjectInputSchema, updateProjectInputSchema, getProjectInputSchema, deleteProjectInputSchema } from "@dzrender/schemas"
import { protectedProcedure, router } from ".."

export const projectsRouter = router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
        return getProjectsByUserQuery(db, ctx.session.user.id)
    }),

    getById: protectedProcedure
        .input(getProjectInputSchema)
        .query(async ({ ctx, input }) => {
            return getProjectByIdQuery(db, { ...input, userId: ctx.session.user.id })
        }),

    create: protectedProcedure
        .input(createProjectInputSchema)
        .mutation(async ({ ctx, input }) => {
            return createProjectQuery(db, { ...input, userId: ctx.session.user.id })
        }),

    update: protectedProcedure
        .input(updateProjectInputSchema)
        .mutation(async ({ ctx, input }) => {
            return updateProjectQuery(db, { ...input, userId: ctx.session.user.id })
        }),

    delete: protectedProcedure
        .input(deleteProjectInputSchema)
        .mutation(async ({ ctx, input }) => {
            await deleteProjectQuery(db, { ...input, userId: ctx.session.user.id })
            return { success: true }
        }),
})
