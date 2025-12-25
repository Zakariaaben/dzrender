import { eq, and, gte, lte, sql, desc, asc, inArray } from "drizzle-orm"
import type { DbOrTx } from ".."
import * as schema from "../schema"

export interface UpsertDailyMetricsInput {
    date: string
    modelId: string
    generationCount?: number
    successCount?: number
    failedCount?: number
    totalInputTokens?: number
    totalOutputTokens?: number
    totalCostCents?: number
    totalProcessingTimeMs?: number
    totalImageSizeBytes?: number
    totalCreditsSpent?: number
}

export const upsertDailyMetricsQuery = async (
    db: DbOrTx,
    input: UpsertDailyMetricsInput
) => {
    const [result] = await db
        .insert(schema.metricsDaily)
        .values({
            date: input.date,
            modelId: input.modelId,
            generationCount: input.generationCount ?? 0,
            successCount: input.successCount ?? 0,
            failedCount: input.failedCount ?? 0,
            totalInputTokens: input.totalInputTokens ?? 0,
            totalOutputTokens: input.totalOutputTokens ?? 0,
            totalCostCents: input.totalCostCents ?? 0,
            totalProcessingTimeMs: input.totalProcessingTimeMs ?? 0,
            totalImageSizeBytes: input.totalImageSizeBytes ?? 0,
            totalCreditsSpent: input.totalCreditsSpent ?? 0,
        })
        .onConflictDoUpdate({
            target: [schema.metricsDaily.date, schema.metricsDaily.modelId],
            set: {
                generationCount: sql`${schema.metricsDaily.generationCount} + ${input.generationCount ?? 0}`,
                successCount: sql`${schema.metricsDaily.successCount} + ${input.successCount ?? 0}`,
                failedCount: sql`${schema.metricsDaily.failedCount} + ${input.failedCount ?? 0}`,
                totalInputTokens: sql`${schema.metricsDaily.totalInputTokens} + ${input.totalInputTokens ?? 0}`,
                totalOutputTokens: sql`${schema.metricsDaily.totalOutputTokens} + ${input.totalOutputTokens ?? 0}`,
                totalCostCents: sql`${schema.metricsDaily.totalCostCents} + ${input.totalCostCents ?? 0}`,
                totalProcessingTimeMs: sql`${schema.metricsDaily.totalProcessingTimeMs} + ${input.totalProcessingTimeMs ?? 0}`,
                totalImageSizeBytes: sql`${schema.metricsDaily.totalImageSizeBytes} + ${input.totalImageSizeBytes ?? 0}`,
                totalCreditsSpent: sql`${schema.metricsDaily.totalCreditsSpent} + ${input.totalCreditsSpent ?? 0}`,
                updatedAt: new Date(),
            },
        })
        .returning()

    return result
}

export interface GetDailyMetricsInput {
    startDate: string
    endDate: string
    modelId?: string
}

export const getDailyMetricsQuery = async (
    db: DbOrTx,
    input: GetDailyMetricsInput
) => {
    const conditions = [
        gte(schema.metricsDaily.date, input.startDate),
        lte(schema.metricsDaily.date, input.endDate),
    ]

    if (input.modelId) {
        conditions.push(eq(schema.metricsDaily.modelId, input.modelId))
    }

    return db.query.metricsDaily.findMany({
        where: and(...conditions),
        orderBy: [asc(schema.metricsDaily.date)],
    })
}

export interface GetMetricsSummaryInput {
    startDate: string
    endDate: string
}

export const getMetricsSummaryQuery = async (
    db: DbOrTx,
    input: GetMetricsSummaryInput
) => {
    const result = await db
        .select({
            totalGenerations: sql<number>`COALESCE(SUM(${schema.metricsDaily.generationCount}), 0)::int`,
            totalSuccess: sql<number>`COALESCE(SUM(${schema.metricsDaily.successCount}), 0)::int`,
            totalFailed: sql<number>`COALESCE(SUM(${schema.metricsDaily.failedCount}), 0)::int`,
            totalInputTokens: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalInputTokens}), 0)::int`,
            totalOutputTokens: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalOutputTokens}), 0)::int`,
            totalCostCents: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalCostCents}), 0)::int`,
            totalProcessingTimeMs: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalProcessingTimeMs}), 0)::int`,
            totalCreditsSpent: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalCreditsSpent}), 0)::int`,
        })
        .from(schema.metricsDaily)
        .where(
            and(
                gte(schema.metricsDaily.date, input.startDate),
                lte(schema.metricsDaily.date, input.endDate)
            )
        )

    const summary = result[0] ?? {
        totalGenerations: 0,
        totalSuccess: 0,
        totalFailed: 0,
        totalInputTokens: 0,
        totalOutputTokens: 0,
        totalCostCents: 0,
        totalProcessingTimeMs: 0,
        totalCreditsSpent: 0,
    }

    const successRate = summary.totalGenerations > 0
        ? (summary.totalSuccess / summary.totalGenerations) * 100
        : 0

    const avgProcessingTimeMs = summary.totalSuccess > 0
        ? Math.round(summary.totalProcessingTimeMs / summary.totalSuccess)
        : 0

    return {
        ...summary,
        successRate: Math.round(successRate * 10) / 10,
        avgProcessingTimeMs,
    }
}

export interface GetMetricsTableInput {
    page: number
    perPage: number
    sort?: { id: string; desc: boolean }[]
    filters?: { id: string; value: string | string[]; operator: string }[]
    startDate?: string
    endDate?: string
}

export const getMetricsTableQuery = async (
    db: DbOrTx,
    input: GetMetricsTableInput
) => {
    const { page, perPage, sort, filters, startDate, endDate } = input

    const conditions: ReturnType<typeof eq>[] = []

    if (startDate) {
        conditions.push(gte(schema.generationMetrics.recordedAt, new Date(startDate)))
    }
    if (endDate) {
        conditions.push(lte(schema.generationMetrics.recordedAt, new Date(endDate + "T23:59:59")))
    }

    if (filters) {
        for (const filter of filters) {
            if (filter.id === "modelId" && filter.value) {
                const values = Array.isArray(filter.value) ? filter.value : [filter.value]
                if (values.length > 0) {
                    conditions.push(inArray(schema.generationMetrics.modelId, values))
                }
            }
        }
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const countResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(schema.generationMetrics)
        .innerJoin(
            schema.generation,
            eq(schema.generationMetrics.generationId, schema.generation.id)
        )
        .where(whereClause)

    const total = countResult[0]?.count ?? 0
    const pageCount = Math.ceil(total / perPage)

    let orderBy: ReturnType<typeof desc>[] = [desc(schema.generationMetrics.recordedAt)]

    if (sort && sort.length > 0) {
        orderBy = sort.map((s) => {
            const column = getMetricsColumn(s.id)
            return s.desc ? desc(column) : asc(column)
        })
    }

    const data = await db
        .select({
            id: schema.generationMetrics.id,
            generationId: schema.generationMetrics.generationId,
            modelId: schema.generationMetrics.modelId,
            inputTokens: schema.generationMetrics.inputTokens,
            outputTokens: schema.generationMetrics.outputTokens,
            totalTokens: schema.generationMetrics.totalTokens,
            costCents: schema.generationMetrics.costCents,
            processingTimeMs: schema.generationMetrics.processingTimeMs,
            imageSizeBytes: schema.generationMetrics.imageSizeBytes,
            recordedAt: schema.generationMetrics.recordedAt,
            generationStatus: schema.generation.status,
            generationType: schema.generation.type,
        })
        .from(schema.generationMetrics)
        .innerJoin(
            schema.generation,
            eq(schema.generationMetrics.generationId, schema.generation.id)
        )
        .where(whereClause)
        .orderBy(...orderBy)
        .offset((page - 1) * perPage)
        .limit(perPage)

    return { data, pageCount, total }
}

function getMetricsColumn(id: string) {
    switch (id) {
        case "modelId":
            return schema.generationMetrics.modelId
        case "inputTokens":
            return schema.generationMetrics.inputTokens
        case "outputTokens":
            return schema.generationMetrics.outputTokens
        case "totalTokens":
            return schema.generationMetrics.totalTokens
        case "costCents":
            return schema.generationMetrics.costCents
        case "processingTimeMs":
            return schema.generationMetrics.processingTimeMs
        case "imageSizeBytes":
            return schema.generationMetrics.imageSizeBytes
        case "recordedAt":
        default:
            return schema.generationMetrics.recordedAt
    }
}

export const getMetricsByModelQuery = async (
    db: DbOrTx,
    input: GetDailyMetricsInput
) => {
    const conditions = [
        gte(schema.metricsDaily.date, input.startDate),
        lte(schema.metricsDaily.date, input.endDate),
    ]

    const result = await db
        .select({
            modelId: schema.metricsDaily.modelId,
            totalGenerations: sql<number>`COALESCE(SUM(${schema.metricsDaily.generationCount}), 0)::int`,
            totalCostCents: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalCostCents}), 0)::int`,
            totalTokens: sql<number>`COALESCE(SUM(${schema.metricsDaily.totalInputTokens} + ${schema.metricsDaily.totalOutputTokens}), 0)::int`,
        })
        .from(schema.metricsDaily)
        .where(and(...conditions))
        .groupBy(schema.metricsDaily.modelId)
        .orderBy(desc(sql`SUM(${schema.metricsDaily.generationCount})`))

    return result
}

export const getDailyRevenueQuery = async (
    db: DbOrTx,
    input: GetDailyMetricsInput
) => {
    const result = await db
        .select({
            date: sql<string>`DATE(${schema.payment.paidAt})::text`,
            totalRevenue: sql<number>`COALESCE(SUM(${schema.payment.amountPaidDzd}), 0)::int`,
            transactionCount: sql<number>`COUNT(*)::int`,
        })
        .from(schema.payment)
        .where(
            and(
                eq(schema.payment.status, "paid"),
                gte(schema.payment.paidAt, new Date(input.startDate)),
                lte(schema.payment.paidAt, new Date(input.endDate + "T23:59:59"))
            )
        )
        .groupBy(sql`DATE(${schema.payment.paidAt})`)
        .orderBy(asc(sql`DATE(${schema.payment.paidAt})`))

    return result
}

export const getRevenueSummaryQuery = async (
    db: DbOrTx,
    input: GetMetricsSummaryInput
) => {
    const result = await db
        .select({
            totalRevenue: sql<number>`COALESCE(SUM(${schema.payment.amountPaidDzd}), 0)::int`,
            transactionCount: sql<number>`COUNT(*)::int`,
        })
        .from(schema.payment)
        .where(
            and(
                eq(schema.payment.status, "paid"),
                gte(schema.payment.paidAt, new Date(input.startDate)),
                lte(schema.payment.paidAt, new Date(input.endDate + "T23:59:59"))
            )
        )

    return result[0] ?? { totalRevenue: 0, transactionCount: 0 }
}
