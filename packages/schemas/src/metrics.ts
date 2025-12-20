import { z } from "zod"

export const metricsDateRangeSchema = z.object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export type MetricsDateRange = z.infer<typeof metricsDateRangeSchema>

export const getDailyMetricsInputSchema = metricsDateRangeSchema.extend({
    modelId: z.string().optional(),
})

export type GetDailyMetricsInput = z.infer<typeof getDailyMetricsInputSchema>

export const getMetricsSummaryInputSchema = metricsDateRangeSchema

export type GetMetricsSummaryInput = z.infer<typeof getMetricsSummaryInputSchema>

export const getMetricsTableInputSchema = z.object({
    page: z.number().int().min(1).default(1),
    perPage: z.number().int().min(1).max(100).default(20),
    sort: z.array(z.object({
        id: z.string(),
        desc: z.boolean(),
    })).optional(),
    filters: z.array(z.object({
        id: z.string(),
        value: z.union([z.string(), z.array(z.string())]),
        operator: z.string(),
    })).optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export type GetMetricsTableInput = z.infer<typeof getMetricsTableInputSchema>

export const getMetricsByModelInputSchema = metricsDateRangeSchema

export type GetMetricsByModelInput = z.infer<typeof getMetricsByModelInputSchema>

export interface MetricsSummary {
    totalGenerations: number
    totalSuccess: number
    totalFailed: number
    totalInputTokens: number
    totalOutputTokens: number
    totalCostCents: number
    totalProcessingTimeMs: number
    totalCreditsSpent: number
    successRate: number
    avgProcessingTimeMs: number
}

export interface DailyMetrics {
    id: string
    date: string
    modelId: string
    generationCount: number
    successCount: number
    failedCount: number
    totalInputTokens: number
    totalOutputTokens: number
    totalCostCents: number
    totalProcessingTimeMs: number
    totalImageSizeBytes: number
    totalCreditsSpent: number
    createdAt: Date
    updatedAt: Date
}

export interface MetricsTableRow {
    id: string
    generationId: string
    modelId: string
    inputTokens: number
    outputTokens: number
    totalTokens: number
    costCents: number
    processingTimeMs: number
    imageSizeBytes: number
    recordedAt: Date
    generationStatus: string
    generationType: string
}

export interface MetricsTableResult {
    data: MetricsTableRow[]
    pageCount: number
    total: number
}

export interface MetricsByModel {
    modelId: string
    totalGenerations: number
    totalCostCents: number
    totalTokens: number
}
