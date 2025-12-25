import { TRPCError } from "@trpc/server"
import { tryCatch } from "@dzrender/common"
import { packIdSchema, type CheckoutMetadata } from "@dzrender/schemas"
import { getPackById, getStudentDiscountPercent, isStudentDiscountEnabled } from "@dzrender/config"
import { db } from "@dzrender/db"
import { getUserByIdQuery } from "@dzrender/db/queries"
import { protectedProcedure, router } from "../index"
import { chargilyClient } from "../services/chargily-client"

/**
 * Extended checkout params to include percentage_discount
 * (missing from @chargily/chargily-pay types but supported by API)
 */
interface ChargilyCheckoutParams {
	amount: number
	currency: "dzd"
	success_url: string
	failure_url: string
	description: string
	locale: "fr" | "ar" | "en"
	metadata: CheckoutMetadata
	percentage_discount?: number
}

const isValidStudent = (user: { is_student: boolean | null; student_expires_at: Date | null }) => {
	if (!user.is_student) return false
	if (!user.student_expires_at) return false
	return user.student_expires_at > new Date()
}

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
				priceDzd: pack.price,
			}

			const checkoutParams: ChargilyCheckoutParams = {
				amount: pack.price,
				currency: "dzd",
				success_url: `${process.env.APP_URL}/payment/success`,
				failure_url: `${process.env.APP_URL}/payment/failure`,
				description: `Pack ${pack.name} - ${pack.credits} crédits`,
				locale: "fr",
				metadata,
			}

			if (isStudentDiscountEnabled()) {
				const user = await getUserByIdQuery(db, userId)
				if (user && isValidStudent(user)) {
					checkoutParams.percentage_discount = getStudentDiscountPercent()
					checkoutParams.description = `Pack ${pack.name} - ${pack.credits} crédits (Réduction étudiant -${getStudentDiscountPercent()}%)`
				}
			}

			const [error, checkout] = await tryCatch(
				chargilyClient.createCheckout(checkoutParams as Parameters<typeof chargilyClient.createCheckout>[0])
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
