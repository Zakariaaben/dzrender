import { z } from "zod";
import { protectedProcedure, router } from "../index";
import { chargilyClient } from "../services/chargily-client";
import { getPackById, packIdSchema, type CheckoutMetadata } from "../constants/packs";

export const checkoutRouter = router({
    createCheckout: protectedProcedure
        .input(
            z.object({
                packId: packIdSchema,
            })
        )
        .mutation(async ({ input, ctx }) => {
            const userId = ctx.session.user.id;
            const pack = getPackById(input.packId);

            // Type-safe metadata
            const metadata: CheckoutMetadata = {
                userId,
                packId: input.packId,
                credits: pack.credits,
            };

            // Create Chargily checkout
            const checkout = await chargilyClient.createCheckout({
                amount: pack.price,
                currency: "dzd",
                success_url: `${process.env.APP_URL}/payment/success`,
                failure_url: `${process.env.APP_URL}/payment/failure`,
                webhook_endpoint: `${process.env.APP_URL}/api/webhook/chargily`,
                description: `Pack ${pack.name} - ${pack.credits} crédits`,
                locale: "fr",
                metadata, // Type-safe metadata
            });

            if (!checkout.checkout_url) {
                throw new Error("Failed to create checkout");
            }

            return {
                checkoutUrl: checkout.checkout_url,
                checkoutId: checkout.id,
            };
        }),
});
