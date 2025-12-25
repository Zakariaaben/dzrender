import { eq, and, desc, lt, isNotNull, isNull, count } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { CreateProjectInput, UpdateProjectInput, GetProjectInput, DeleteProjectInput } from "@dzrender/schemas"

const DEFAULT_PROJECT_EXPIRATION_DAYS = 14

export const countUserProjectsQuery = async (db: DbOrTx, userId: string) => {
    const [result] = await db
        .select({ count: count() })
        .from(schema.project)
        .where(eq(schema.project.userId, userId))
    return result?.count ?? 0
}

export const getProjectsByUserQuery = async (db: DbOrTx, userId: string) => {
    return db.query.project.findMany({
        where: eq(schema.project.userId, userId),
        orderBy: [desc(schema.project.createdAt)],
    })
}

export const getProjectByIdQuery = async (
    db: DbOrTx,
    input: GetProjectInput & { userId: string }
) => {
    return db.query.project.findFirst({
        where: and(
            eq(schema.project.id, input.id),
            eq(schema.project.userId, input.userId)
        ),
        with: {
            generations: {
                with: {
                    images: true,
                },
            },
        },
    })
}

export const createProjectQuery = async (
    db: DbOrTx,
    input: CreateProjectInput & { userId: string; expiresAt?: Date | null }
) => {
    const expiresAt = input.expiresAt !== undefined
        ? input.expiresAt
        : new Date(Date.now() + DEFAULT_PROJECT_EXPIRATION_DAYS * 24 * 60 * 60 * 1000)
    
    const [result] = await db
        .insert(schema.project)
        .values({
            userId: input.userId,
            name: input.name,
            description: input.description,
            globalPrompt: input.globalPrompt,
            expiresAt,
        })
        .returning()
    return result
}

export const updateProjectQuery = async (
    db: DbOrTx,
    input: UpdateProjectInput & { userId: string }
) => {
    const { id, userId, ...data } = input
    const [result] = await db
        .update(schema.project)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(schema.project.id, id), eq(schema.project.userId, userId)))
        .returning()
    return result
}

export const deleteProjectQuery = async (
    db: DbOrTx,
    input: DeleteProjectInput & { userId: string }
) => {
    await db
        .delete(schema.project)
        .where(and(eq(schema.project.id, input.id), eq(schema.project.userId, input.userId)))
}

export const getExpiredProjectsWithImagesQuery = async (db: DbOrTx) => {
    return db.query.project.findMany({
        where: and(
            isNotNull(schema.project.expiresAt),
            lt(schema.project.expiresAt, new Date())
        ),
        with: {
            generations: {
                with: {
                    images: true,
                },
            },
        },
    })
}

export const getExpiredOrphanGenerationsQuery = async (
    db: DbOrTx,
    expirationDays = DEFAULT_PROJECT_EXPIRATION_DAYS
) => {
    const expirationDate = new Date(Date.now() - expirationDays * 24 * 60 * 60 * 1000)
    return db.query.generation.findMany({
        where: and(
            isNull(schema.generation.projectId),
            lt(schema.generation.createdAt, expirationDate)
        ),
        with: {
            images: true,
        },
    })
}

export const deleteProjectByIdQuery = async (db: DbOrTx, projectId: string) => {
    await db.delete(schema.project).where(eq(schema.project.id, projectId))
}
