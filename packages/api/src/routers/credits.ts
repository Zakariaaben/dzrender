import { db, eq, schema} from "@dzrender/db";
import { protectedProcedure, router } from "..";

export const creditsRouter = router({
    getRemaining : protectedProcedure.query(async ({ ctx }) => {
        const userId = ctx.session.user.id;
        // Fetch remaining credits from DB
        const userCredits = await db.query.user.findFirst({
            where: eq(schema.user.id, userId),
            columns: {
                credits: true,
            },
        });

        return {
            remainingCredits: userCredits?.credits || 0,
        };
    }
)
})