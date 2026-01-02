import { TRPCError } from "@trpc/server"
import { tryCatch } from "@dzrender/common"
import { packIdSchema, type CheckoutMetadata } from "@dzrender/schemas"
import { getPackById, getStudentDiscountPercent, isStudentDiscountEnabled } from "@dzrender/config"
import { db } from "@dzrender/db"
import { getUserByIdQuery } from "@dzrender/db/queries"
import { createLogger } from "@dzrender/logger"
import { protectedProcedure, router } from "../index"
import { chargilyClient } from "../services/chargily-client"

const log = createLogger("checkout")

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

			log.info({ userId, packId: input.packId, packName: pack.name, price: pack.price }, "Creating checkout")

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
					log.info({ userId, discount: getStudentDiscountPercent() }, "Applied student discount")
				}
			}

			const [error, checkout] = await tryCatch(
				chargilyClient.createCheckout(checkoutParams as Parameters<typeof chargilyClient.createCheckout>[0])
			)

			if (error || !checkout?.checkout_url) {
				log.error({ err: error, userId, packId: input.packId }, "Checkout creation failed")
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to create checkout",
				})
			}

			log.info({ userId, checkoutId: checkout.id, packId: input.packId }, "Checkout created successfully")

			return {
				checkoutUrl: checkout.checkout_url,
				checkoutId: checkout.id,
			}
		}),
})
