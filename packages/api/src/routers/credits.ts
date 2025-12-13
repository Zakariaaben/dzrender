import { db } from "@dzrender/db"
import { getUserCreditsQuery } from "@dzrender/db/queries"
import { protectedProcedure, router } from ".."

export const creditsRouter = router({
    getRemaining: protectedProcedure.query(async ({ ctx }) => {
        const credits = await getUserCreditsQuery(db, ctx.session.user.id)
        return { remainingCredits: credits }
    }),
})
