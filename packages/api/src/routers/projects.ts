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
import { createLogger } from "@dzrender/logger"
import { protectedProcedure, router } from ".."
import { deleteUploadThingFiles } from "../services/uploadthing"

const log = createLogger("projects")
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
            const userId = ctx.session.user.id
            const projectCount = await countUserProjectsQuery(db, userId)

            if (projectCount >= MAX_PROJECTS_PER_USER) {
                log.warn({ userId, projectCount, max: MAX_PROJECTS_PER_USER }, "User reached project limit")
                throw new TRPCError({
                    code: "FORBIDDEN",
                    message: `Vous avez atteint la limite de ${MAX_PROJECTS_PER_USER} projets. Veuillez supprimer un projet existant.`,
                })
            }

            const project = await createProjectQuery(db, { ...input, userId })
            if (!project) {
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create project",
                })
            }
            log.info({ userId, projectId: project.id, name: input.name }, "Project created")

            return project
        }),

    update: protectedProcedure
        .input(updateProjectInputSchema)
        .mutation(async ({ ctx, input }) => {
            const result = await updateProjectQuery(db, { ...input, userId: ctx.session.user.id })
            log.debug({ projectId: input.id, userId: ctx.session.user.id }, "Project updated")
            return result
        }),

    delete: protectedProcedure
        .input(deleteProjectInputSchema)
        .mutation(async ({ ctx, input }) => {
            const userId = ctx.session.user.id
            const project = await getProjectByIdQuery(db, { ...input, userId })
            
            if (project) {
                const imageUrls = project.generations
                    .flatMap(gen => gen.images)
                    .map(img => img.imageUrl)
                    .filter((url): url is string => Boolean(url))
                
                if (imageUrls.length > 0) {
                    log.debug({ projectId: input.id, imageCount: imageUrls.length }, "Deleting project images from storage")
                    await deleteUploadThingFiles(imageUrls)
                }
            }
            
            await deleteProjectQuery(db, { ...input, userId })
            log.info({ projectId: input.id, userId }, "Project deleted")

            return { success: true }
        }),
})
