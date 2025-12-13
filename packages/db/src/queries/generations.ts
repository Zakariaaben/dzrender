import { eq, and, desc } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { GenerationPresets } from "../schema/generations"
import type {
    GetAllGenerationsInput,
    GetGenerationInput,
    ImageRole,
} from "@dzrender/schemas"
import type { AspectRatioId, GenerationTypeId, ResolutionId } from "@dzrender/config"

export const getAllGenerationsQuery = async (
    db: DbOrTx,
    input: GetAllGenerationsInput & { userId: string }
) => {
    return db.query.generation.findMany({
        where: and(
            eq(schema.generation.userId, input.userId),
            input.projectId ? eq(schema.generation.projectId, input.projectId) : undefined,
            input.type ? eq(schema.generation.type, input.type) : undefined,
            input.status ? eq(schema.generation.status, input.status) : undefined
        ),
        with: {
            images: true,
            project: {
                columns: {
                    id: true,
                    name: true,
                },
            },
        },
        orderBy: [desc(schema.generation.createdAt)],
    })
}

export const getGenerationByIdQuery = async (
    db: DbOrTx,
    input: GetGenerationInput & { userId: string }
) => {
    return db.query.generation.findFirst({
        where: and(
            eq(schema.generation.id, input.id),
            eq(schema.generation.userId, input.userId)
        ),
        with: {
            images: true,
            project: {
                columns: {
                    id: true,
                    name: true,
                },
            },
            parent: {
                with: {
                    images: true,
                },
            },
            children: {
                with: {
                    images: true,
                },
            },
        },
    })
}

export const getGenerationWithChildrenQuery = async (
    db: DbOrTx,
    input: GetGenerationInput & { userId: string }
) => {
    return db.query.generation.findFirst({
        where: and(
            eq(schema.generation.id, input.id),
            eq(schema.generation.userId, input.userId)
        ),
        with: {
            images: true,
            children: {
                columns: { id: true },
            },
        },
    })
}

export const insertGenerationQuery = async (
    db: DbOrTx,
    input: {
        userId: string
        projectId?: string
        parentId?: string
        type: GenerationTypeId
        resolution: ResolutionId
        aspectRatio?: AspectRatioId
        presets?: GenerationPresets
        prompt?: string
        cost: number
        status?: "pending" | "completed" | "failed"
    }
) => {
    const [result] = await db
        .insert(schema.generation)
        .values({
            userId: input.userId,
            projectId: input.projectId,
            parentId: input.parentId,
            type: input.type,
            resolution: input.resolution,
            aspectRatio: input.aspectRatio,
            presets: input.presets,
            prompt: input.prompt,
            cost: input.cost,
            status: input.status ?? "pending",
        })
        .returning()
    return result
}

export const insertGenerationImageQuery = async (
    db: DbOrTx,
    input: {
        generationId: string
        imageUrl: string
        role: ImageRole
        description?: string
    }
) => {
    const [result] = await db
        .insert(schema.generationImage)
        .values({
            generationId: input.generationId,
            imageUrl: input.imageUrl,
            role: input.role,
            description: input.description,
        })
        .returning()
    return result
}

export const deleteGenerationQuery = async (db: DbOrTx, generationId: string) => {
    await db.delete(schema.generation).where(eq(schema.generation.id, generationId))
}
