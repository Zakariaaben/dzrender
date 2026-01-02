import { db } from "@dzrender/db"
import {
    getUserStatsQuery,
    adjustUserCreditsQuery,
    insertTransactionQuery,
    getUsersTableQuery,
} from "@dzrender/db/queries"
import {
    getUserStatsInputSchema,
    adjustUserCreditsInputSchema,
    getUsersTableInputSchema,
} from "@dzrender/schemas"
import { createLogger } from "@dzrender/logger"
import { adminProcedure, router } from ".."

const log = createLogger("users")

export const usersRouter = router({
    getAll: adminProcedure
        .input(getUsersTableInputSchema)
        .query(async ({ input }) => {
            return getUsersTableQuery(db, input)
        }),

    getStats: adminProcedure
        .input(getUserStatsInputSchema)
        .query(async ({ input }) => {
            return getUserStatsQuery(db, input.userId)
        }),

    adjustCredits: adminProcedure
        .input(adjustUserCreditsInputSchema)
        .mutation(async ({ ctx, input }) => {
            const adminId = ctx.session.user.id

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

            log.info({
                adminId,
                targetUserId: input.userId,
                amount: input.amount,
                newCredits,
                reason: input.reason,
            }, "Admin adjusted user credits")

            return { newCredits }
        }),
})
