import { eq } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { ChargilyPaymentMetadata } from "../schema/payments"

export interface UpsertPaymentInput {
    userId: string
    chargilyCheckoutId: string
    packId: string
    credits: number
    amountDzd: number
    discountDzd?: number
    amountPaidDzd: number
    status: "pending" | "paid" | "failed" | "expired" | "canceled"
    chargilyMetadata?: ChargilyPaymentMetadata
    paidAt?: Date
}

export const upsertPaymentQuery = async (
    db: DbOrTx,
    input: UpsertPaymentInput
) => {
    const [result] = await db
        .insert(schema.payment)
        .values({
            userId: input.userId,
            chargilyCheckoutId: input.chargilyCheckoutId,
            packId: input.packId,
            credits: input.credits,
            amountDzd: input.amountDzd,
            discountDzd: input.discountDzd ?? 0,
            amountPaidDzd: input.amountPaidDzd,
            status: input.status,
            chargilyMetadata: input.chargilyMetadata,
            paidAt: input.paidAt,
        })
        .onConflictDoUpdate({
            target: schema.payment.chargilyCheckoutId,
            set: {
                status: input.status,
                chargilyMetadata: input.chargilyMetadata,
                paidAt: input.paidAt,
            },
        })
        .returning()

    return result
}

export const getPaymentByCheckoutIdQuery = async (
    db: DbOrTx,
    chargilyCheckoutId: string
) => {
    return db.query.payment.findFirst({
        where: eq(schema.payment.chargilyCheckoutId, chargilyCheckoutId),
    })
}
