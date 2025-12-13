import { eq } from "drizzle-orm"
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
