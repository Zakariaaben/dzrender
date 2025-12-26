import { db } from "@dzrender/db"
import {
    getUserStatsQuery,
    adjustUserCreditsQuery,
    insertTransactionQuery,
} from "@dzrender/db/queries"
import {
    getUserStatsInputSchema,
    adjustUserCreditsInputSchema,
} from "@dzrender/schemas"
import { adminProcedure, router } from ".."

export const usersRouter = router({
    getStats: adminProcedure
        .input(getUserStatsInputSchema)
        .query(async ({ input }) => {
            return getUserStatsQuery(db, input.userId)
        }),

    adjustCredits: adminProcedure
        .input(adjustUserCreditsInputSchema)
        .mutation(async ({ input }) => {
            const newCredits = await adjustUserCreditsQuery(db, {
                userId: input.userId,
                amount: input.amount,
            })

            const transactionType = input.amount >= 0 ? "REFUND" : "GENERATION_COST"
            await insertTransactionQuery(db, {
                userId: input.userId,
                amount: Math.abs(input.amount),
                type: transactionType,
                status: "SUCCESS",
                referenceId: input.reason ?? `Admin_adjustment_${crypto.randomUUID()}_${Date.now()}`,
            })

            return { newCredits }
        }),
})
