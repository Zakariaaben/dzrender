import { eq, sql, gte, and } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"

export const getUserCreditsQuery = async (db: DbOrTx, userId: string) => {
    const result = await db.query.user.findFirst({
        where: eq(schema.user.id, userId),
        columns: {
            credits: true,
        },
    })
    return result?.credits ?? 0
}

export const getUserByIdQuery = async (db: DbOrTx, userId: string) => {
    return db.query.user.findFirst({
        where: eq(schema.user.id, userId),
    })
}

export const updateUserCreditsQuery = async (
    db: DbOrTx,
    input: { userId: string; credits: number }
) => {
    const [result] = await db
        .update(schema.user)
        .set({ credits: input.credits })
        .where(eq(schema.user.id, input.userId))
        .returning()
    return result
}

export const deductCreditsAtomicQuery = async (
    db: DbOrTx,
    input: { userId: string; amount: number }
): Promise<{ success: boolean; newCredits: number }> => {
    const [result] = await db
        .update(schema.user)
        .set({ credits: sql`${schema.user.credits} - ${input.amount}` })
        .where(
            and(
                eq(schema.user.id, input.userId),
                gte(schema.user.credits, input.amount)
            )
        )
        .returning({ credits: schema.user.credits })

    if (!result) {
        return { success: false, newCredits: 0 }
    }

    return { success: true, newCredits: result.credits ?? 0 }
}

export const addCreditsAtomicQuery = async (
    db: DbOrTx,
    input: { userId: string; amount: number }
): Promise<number> => {
    const [result] = await db
        .update(schema.user)
        .set({ credits: sql`${schema.user.credits} + ${input.amount}` })
        .where(eq(schema.user.id, input.userId))
        .returning({ credits: schema.user.credits })

    return result?.credits ?? 0
}
