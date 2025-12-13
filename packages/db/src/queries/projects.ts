import { eq, and, desc } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { CreateProjectInput, UpdateProjectInput, GetProjectInput, DeleteProjectInput } from "@dzrender/schemas"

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
    input: CreateProjectInput & { userId: string }
) => {
    const [result] = await db
        .insert(schema.project)
        .values({
            userId: input.userId,
            name: input.name,
            description: input.description,
            globalPrompt: input.globalPrompt,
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
