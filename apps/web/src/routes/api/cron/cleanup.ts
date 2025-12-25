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
import { timingSafeEqual } from "crypto"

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
                    console.error('[Cron Cleanup] CRON_SECRET not configured')
                    return new Response('Server configuration error', { status: 500 })
                }

                if (!cronSecret || !safeCompare(cronSecret, env.CRON_SECRET)) {
                    return new Response('Unauthorized', { status: 401 })
                }

                const stats: CleanupStats = {
                    deletedProjects: 0,
                    deletedOrphanGenerations: 0,
                    deletedFiles: 0,
                    errors: [],
                }

                const expiredProjects = await getExpiredProjectsWithImagesQuery(db)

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
                    } catch (error) {
                        const errorMsg = error instanceof Error ? error.message : String(error)
                        stats.errors.push(`Project ${project.id}: ${errorMsg}`)
                    }
                }

                const expiredOrphanGenerations = await getExpiredOrphanGenerationsQuery(db)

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
                    } catch (error) {
                        const errorMsg = error instanceof Error ? error.message : String(error)
                        stats.errors.push(`Generation ${generation.id}: ${errorMsg}`)
                    }
                }

                console.log('[Cron Cleanup] Completed:', stats)

                return new Response(JSON.stringify(stats), {
                    status: 200,
                    headers: { 'Content-Type': 'application/json' },
                })
            }
        }
    }
})
