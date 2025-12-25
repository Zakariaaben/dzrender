import { db } from "@dzrender/db"
import {
    countUserProjectsQuery,
    getProjectsByUserQuery,
    getProjectByIdQuery,
    createProjectQuery,
    updateProjectQuery,
    deleteProjectQuery,
} from "@dzrender/db/queries"
import { createProjectInputSchema, updateProjectInputSchema, getProjectInputSchema, deleteProjectInputSchema } from "@dzrender/schemas"
import { TRPCError } from "@trpc/server"
import { protectedProcedure, router } from ".."
import { deleteUploadThingFiles } from "../services/uploadthing"

const MAX_PROJECTS_PER_USER = 20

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
            const projectCount = await countUserProjectsQuery(db, ctx.session.user.id)

            if (projectCount >= MAX_PROJECTS_PER_USER) {
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: `Vous avez atteint la limite de ${MAX_PROJECTS_PER_USER} projets. Veuillez supprimer un projet existant.`,
                })
            }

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
            const project = await getProjectByIdQuery(db, { ...input, userId: ctx.session.user.id })
            
            if (project) {
                const imageUrls = project.generations
                    .flatMap(gen => gen.images)
                    .map(img => img.imageUrl)
                    .filter((url): url is string => Boolean(url))
                
                if (imageUrls.length > 0) {
                    await deleteUploadThingFiles(imageUrls)
                }
            }
            
            await deleteProjectQuery(db, { ...input, userId: ctx.session.user.id })
            return { success: true }
        }),
})
