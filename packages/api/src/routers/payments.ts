import { z } from "zod"
import { db } from "@dzrender/db"
import { getPaymentsTableQuery } from "@dzrender/db/queries"
import { adminProcedure, router } from ".."

const getPaymentsInputSchema = z.object({
    page: z.number().int().min(1).default(1),
    perPage: z.number().int().min(1).max(100).default(10),
    sort: z.array(z.object({
        id: z.string(),
        desc: z.boolean(),
    })).optional(),
    filters: z.array(z.object({
        id: z.string(),
        value: z.union([z.string(), z.array(z.string())]),
    })).optional(),
})

export const paymentsRouter = router({
    getAll: adminProcedure
        .input(getPaymentsInputSchema)
        .query(async ({ input }) => {
            return getPaymentsTableQuery(db, input)
        }),
})
