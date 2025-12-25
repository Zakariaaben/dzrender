import { adminProcedure, router } from "../index"
import { db } from "@dzrender/db"
import {
    getDailyMetricsQuery,
    getMetricsSummaryQuery,
    getMetricsTableQuery,
    getMetricsByModelQuery,
    getDailyRevenueQuery,
} from "@dzrender/db/queries"
import {
    getDailyMetricsInputSchema,
    getMetricsSummaryInputSchema,
    getMetricsTableInputSchema,
    getMetricsByModelInputSchema,
} from "@dzrender/schemas"

export const metricsRouter = router({
    getDailyMetrics: adminProcedure
        .input(getDailyMetricsInputSchema)
        .query(async ({ input }) => {
            return getDailyMetricsQuery(db, input)
        }),

    getSummary: adminProcedure
        .input(getMetricsSummaryInputSchema)
        .query(async ({ input }) => {
            return getMetricsSummaryQuery(db, input)
        }),

    getTable: adminProcedure
        .input(getMetricsTableInputSchema)
        .query(async ({ input }) => {
            return getMetricsTableQuery(db, input)
        }),

    getByModel: adminProcedure
        .input(getMetricsByModelInputSchema)
        .query(async ({ input }) => {
            return getMetricsByModelQuery(db, input)
        }),

    getDailyRevenue: adminProcedure
        .input(getDailyMetricsInputSchema)
        .query(async ({ input }) => {
            return getDailyRevenueQuery(db, input)
        }),
})
