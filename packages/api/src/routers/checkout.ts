import { TRPCError } from "@trpc/server"
import { tryCatch } from "@dzrender/common"
import { packIdSchema, type CheckoutMetadata } from "@dzrender/schemas"
import { getPackById } from "@dzrender/config"
import { protectedProcedure, router } from "../index"
import { chargilyClient } from "../services/chargily-client"

export const checkoutRouter = router({
    createCheckout: protectedProcedure
        .input(packIdSchema.transform((packId) => ({ packId })))
        .mutation(async ({ input, ctx }) => {
            const userId = ctx.session.user.id
            const pack = getPackById(input.packId)

            const metadata: CheckoutMetadata = {
                userId,
                packId: input.packId,
                credits: pack.credits,
            }

            const [error, checkout] = await tryCatch(
                chargilyClient.createCheckout({
                    amount: pack.price,
                    currency: "dzd",
                    success_url: `${process.env.APP_URL}/payment/success`,
                    failure_url: `${process.env.APP_URL}/payment/failure`,
                    description: `Pack ${pack.name} - ${pack.credits} crédits`,
                    locale: "fr",
                    metadata,
                })
            )

            if (error || !checkout?.checkout_url) {
                console.error("Checkout creation failed:", error)
                throw new TRPCError({
                    code: "INTERNAL_SERVER_ERROR",
                    message: "Failed to create checkout",
                })
            }

            return {
                checkoutUrl: checkout.checkout_url,
                checkoutId: checkout.id,
            }
        }),
})
