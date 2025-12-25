import { eq, and, desc, asc, sql, inArray } from "drizzle-orm"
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

export interface GetPaymentsTableInput {
    page: number
    perPage: number
    sort?: { id: string; desc: boolean }[]
    filters?: { id: string; value: string | string[] }[]
}

export const getPaymentsTableQuery = async (
    db: DbOrTx,
    input: GetPaymentsTableInput
) => {
    const { page, perPage, sort, filters } = input
    const conditions: ReturnType<typeof eq>[] = []

    if (filters) {
        for (const filter of filters) {
            if (filter.id === "status" && filter.value) {
                const values = Array.isArray(filter.value) ? filter.value : [filter.value]
                if (values.length > 0) {
                    conditions.push(inArray(schema.payment.status, values as ("pending" | "paid" | "failed" | "expired" | "canceled")[]))
                }
            }
            if (filter.id === "packId" && filter.value) {
                const values = Array.isArray(filter.value) ? filter.value : [filter.value]
                if (values.length > 0) {
                    conditions.push(inArray(schema.payment.packId, values))
                }
            }
        }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const countResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.payment)
        .where(whereClause)

    const total = countResult[0]?.count ?? 0
    const pageCount = Math.ceil(total / perPage)

    let orderBy: ReturnType<typeof desc>[] = [desc(schema.payment.createdAt)]

    if (sort && sort.length > 0) {
        orderBy = sort.map((s) => {
            const column = getPaymentColumn(s.id)
            return s.desc ? desc(column) : asc(column)
        })
    }

    const data = await db
        .select({
            id: schema.payment.id,
            userId: schema.payment.userId,
            chargilyCheckoutId: schema.payment.chargilyCheckoutId,
            packId: schema.payment.packId,
            credits: schema.payment.credits,
            amountDzd: schema.payment.amountDzd,
            discountDzd: schema.payment.discountDzd,
            amountPaidDzd: schema.payment.amountPaidDzd,
            status: schema.payment.status,
            createdAt: schema.payment.createdAt,
            paidAt: schema.payment.paidAt,
            userName: schema.user.name,
            userEmail: schema.user.email,
        })
        .from(schema.payment)
        .leftJoin(schema.user, eq(schema.payment.userId, schema.user.id))
        .where(whereClause)
        .orderBy(...orderBy)
        .offset((page - 1) * perPage)
        .limit(perPage)

    return { data, pageCount, total }
}

function getPaymentColumn(id: string) {
    switch (id) {
        case "status":
            return schema.payment.status
        case "amountPaidDzd":
            return schema.payment.amountPaidDzd
        case "credits":
            return schema.payment.credits
        case "packId":
            return schema.payment.packId
        case "paidAt":
            return schema.payment.paidAt
        case "createdAt":
        default:
            return schema.payment.createdAt
    }
}
