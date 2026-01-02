import { eq, sql, gte, and, count, sum, desc, asc, or, ilike, inArray } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"
import type { UserStats } from "@dzrender/schemas"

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

export const getUserStatsQuery = async (
    db: DbOrTx,
    userId: string
): Promise<UserStats> => {
    const [generationsResult] = await db
        .select({
            total: count(),
            completed: count(
                sql`CASE WHEN ${schema.generation.status} = 'completed' THEN 1 END`
            ),
            failed: count(
                sql`CASE WHEN ${schema.generation.status} = 'failed' THEN 1 END`
            ),
            totalCost: sum(schema.generation.cost),
            lastAt: sql<Date | null>`MAX(${schema.generation.createdAt})`,
        })
        .from(schema.generation)
        .where(eq(schema.generation.userId, userId))

    const [projectsResult] = await db
        .select({ count: count() })
        .from(schema.project)
        .where(eq(schema.project.userId, userId))

    const [purchasesResult] = await db
        .select({
            total: sum(schema.transaction.amount),
            lastAt: sql<Date | null>`MAX(${schema.transaction.createdAt})`,
        })
        .from(schema.transaction)
        .where(
            and(
                eq(schema.transaction.userId, userId),
                eq(schema.transaction.type, "PURCHASE"),
                eq(schema.transaction.status, "SUCCESS")
            )
        )

    return {
        userId,
        generationsCount: generationsResult?.total ?? 0,
        completedGenerationsCount: Number(generationsResult?.completed ?? 0),
        failedGenerationsCount: Number(generationsResult?.failed ?? 0),
        projectsCount: projectsResult?.count ?? 0,
        totalCreditsSpent: Number(generationsResult?.totalCost ?? 0),
        totalCreditsPurchased: Number(purchasesResult?.total ?? 0),
        lastGenerationAt: generationsResult?.lastAt ?? null,
        lastPurchaseAt: purchasesResult?.lastAt ?? null,
    }
}

export const adjustUserCreditsQuery = async (
    db: DbOrTx,
    input: { userId: string; amount: number }
): Promise<number> => {
    const [result] = await db
        .update(schema.user)
        .set({ credits: sql`GREATEST(0, ${schema.user.credits} + ${input.amount})` })
        .where(eq(schema.user.id, input.userId))
        .returning({ credits: schema.user.credits })

    return result?.credits ?? 0
}

export interface GetUsersTableInput {
    page: number
    perPage: number
    sort?: { id: string; desc: boolean }[]
    search?: string
    filters?: { id: string; value: string | string[] }[]
}

export const getUsersTableQuery = async (
    db: DbOrTx,
    input: GetUsersTableInput
) => {
    const { page, perPage, sort, search, filters } = input
    const conditions: ReturnType<typeof eq>[] = []

    if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`
        conditions.push(
            or(
                ilike(schema.user.name, searchTerm),
                ilike(schema.user.email, searchTerm)
            )!
        )
    }

    if (filters) {
        for (const filter of filters) {
            if (filter.id === "role" && filter.value) {
                const values = Array.isArray(filter.value) ? filter.value : [filter.value]
                if (values.length > 0) {
                    conditions.push(inArray(schema.user.role, values))
                }
            }
            if (filter.id === "banned" && filter.value) {
                const value = Array.isArray(filter.value) ? filter.value[0] : filter.value
                conditions.push(eq(schema.user.banned, value === "true"))
            }
        }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const countResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.user)
        .where(whereClause)

    const total = countResult[0]?.count ?? 0
    const pageCount = Math.ceil(total / perPage)

    let orderBy: ReturnType<typeof desc>[] = [desc(schema.user.createdAt)]

    if (sort && sort.length > 0) {
        orderBy = sort.map((s) => {
            const column = getUserColumn(s.id)
            return s.desc ? desc(column) : asc(column)
        })
    }

    const data = await db
        .select({
            id: schema.user.id,
            name: schema.user.name,
            email: schema.user.email,
            emailVerified: schema.user.emailVerified,
            image: schema.user.image,
            credits: schema.user.credits,
            role: schema.user.role,
            banned: schema.user.banned,
            banReason: schema.user.banReason,
            banExpires: schema.user.banExpires,
            createdAt: schema.user.createdAt,
            updatedAt: schema.user.updatedAt,
        })
        .from(schema.user)
        .where(whereClause)
        .orderBy(...orderBy)
        .offset((page - 1) * perPage)
        .limit(perPage)

    return { data, pageCount, total }
}

function getUserColumn(id: string) {
    switch (id) {
        case "name":
            return schema.user.name
        case "email":
            return schema.user.email
        case "credits":
            return schema.user.credits
        case "role":
            return schema.user.role
        case "banned":
            return schema.user.banned
        case "createdAt":
        default:
            return schema.user.createdAt
    }
}
