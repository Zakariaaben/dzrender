import { createFileRoute } from '@tanstack/react-router'
import { db } from "@dzrender/db"
import {
    getExpiredProjectsWithImagesQuery,
    getExpiredOrphanGenerationsQuery,
    deleteProjectByIdQuery,
    deleteGenerationQuery,
} from "@dzrender/db/queries"
import { deleteUploadThingFiles } from "@dzrender/api/services/uploadthing"
import { getServerEnv } from "@dzrender/config"
import { createLogger } from "@dzrender/logger"
import { timingSafeEqual } from "crypto"

const log = createLogger("cron:cleanup")

interface CleanupStats {
    deletedProjects: number
    deletedOrphanGenerations: number
    deletedFiles: number
    errors: string[]
}

function safeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a)
    const bufB = Buffer.from(b)
    if (bufA.length !== bufB.length) {
        return false
    }
    return timingSafeEqual(bufA, bufB)
}

export const Route = createFileRoute('/api/cron/cleanup')({
    server: {
        handlers: {
            POST: async ({ request }) => {
                const env = getServerEnv()
                const cronSecret = request.headers.get('x-cron-secret')

                if (!env.CRON_SECRET) {
                    log.error("CRON_SECRET not configured")
                    return new Response('Server configuration error', { status: 500 })
                }

                if (!cronSecret || !safeCompare(cronSecret, env.CRON_SECRET)) {
                    log.warn("Unauthorized cron request")
                    return new Response('Unauthorized', { status: 401 })
                }

                log.info("Starting cleanup job")

                const stats: CleanupStats = {
                    deletedProjects: 0,
                    deletedOrphanGenerations: 0,
                    deletedFiles: 0,
                    errors: [],
                }

                const expiredProjects = await getExpiredProjectsWithImagesQuery(db)
                log.debug({ count: expiredProjects.length }, "Found expired projects")

                for (const project of expiredProjects) {
                    try {
                        const imageUrls = project.generations
                            .flatMap(gen => gen.images)
                            .map(img => img.imageUrl)
                            .filter((url): url is string => Boolean(url))

                        if (imageUrls.length > 0) {
                            const deleteResult = await deleteUploadThingFiles(imageUrls)
                            stats.deletedFiles += deleteResult.deletedKeys.length
                        }

                        await deleteProjectByIdQuery(db, project.id)
                        stats.deletedProjects++
                        log.debug({ projectId: project.id }, "Deleted expired project")
                    } catch (error) {
                        const errorMsg = error instanceof Error ? error.message : String(error)
                        stats.errors.push(`Project ${project.id}: ${errorMsg}`)
                        log.error({ err: error, projectId: project.id }, "Failed to delete project")
                    }
                }

                const expiredOrphanGenerations = await getExpiredOrphanGenerationsQuery(db)
                log.debug({ count: expiredOrphanGenerations.length }, "Found expired orphan generations")

                for (const generation of expiredOrphanGenerations) {
                    try {
                        const imageUrls = generation.images
                            .map(img => img.imageUrl)
                            .filter((url): url is string => Boolean(url))

                        if (imageUrls.length > 0) {
                            const deleteResult = await deleteUploadThingFiles(imageUrls)
                            stats.deletedFiles += deleteResult.deletedKeys.length
                        }

                        await deleteGenerationQuery(db, generation.id)
                        stats.deletedOrphanGenerations++
                        log.debug({ generationId: generation.id }, "Deleted orphan generation")
                    } catch (error) {
                        const errorMsg = error instanceof Error ? error.message : String(error)
                        stats.errors.push(`Generation ${generation.id}: ${errorMsg}`)
                        log.error({ err: error, generationId: generation.id }, "Failed to delete generation")
                    }
                }

                log.info({
                    deletedProjects: stats.deletedProjects,
                    deletedOrphanGenerations: stats.deletedOrphanGenerations,
                    deletedFiles: stats.deletedFiles,
                    errorCount: stats.errors.length,
                }, "Cleanup job completed")

                return new Response(JSON.stringify(stats), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                })
            }
        }
    }
})
