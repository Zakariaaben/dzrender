import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { CreateTransactionInput } from "@dzrender/schemas"

export const insertTransactionQuery = async (db: DbOrTx, input: CreateTransactionInput) => {
    const [result] = await db
        .insert(schema.transaction)
        .values({
            userId: input.userId,
            amount: input.amount,
            type: input.type,
            status: input.status ?? "SUCCESS",
            referenceId: input.referenceId,
        })
        .returning()
    return result
}
