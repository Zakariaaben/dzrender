import { db } from "@dzrender/db";
import {
	getAllContactsQuery,
	getContactByIdQuery,
	insertContactQuery,
	markContactAsReadQuery,
	updateContactStatusQuery,
} from "@dzrender/db/queries";
import {
	submitContactInputSchema,
	getContactInputSchema,
	updateContactStatusInputSchema,
} from "@dzrender/schemas";
import { TRPCError } from "@trpc/server";
import { publicProcedure, adminProcedure, router } from "..";

export const contactsRouter = router({
	submit: publicProcedure
		.input(submitContactInputSchema)
		.mutation(async ({ input }) => {
			const contact = await insertContactQuery(db, {
				name: input.name,
				email: input.email,
				subject: input.subject,
				message: input.message,
			});

			return {
				success: true,
				message:
					"Votre message a été envoyé. Nous vous répondrons dans les 48 heures.",
				contactId: contact.id,
			};
		}),

	getAll: adminProcedure.query(async () => {
		return getAllContactsQuery(db);
	}),

	getById: adminProcedure.input(getContactInputSchema).query(async ({ input }) => {
		const contact = await getContactByIdQuery(db, input.contactId);

		if (!contact) {
			throw new TRPCError({
				code: "NOT_FOUND",
				message: "Message non trouvé",
			});
		}

		return contact;
	}),

	markAsRead: adminProcedure
		.input(getContactInputSchema)
		.mutation(async ({ input }) => {
			const contact = await markContactAsReadQuery(db, input.contactId);

			if (!contact) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Message non trouvé",
				});
			}

			return { success: true };
		}),

	updateStatus: adminProcedure
		.input(updateContactStatusInputSchema)
		.mutation(async ({ input }) => {
			const contact = await updateContactStatusQuery(
				db,
				input.contactId,
				input.status
			);

			if (!contact) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Message non trouvé",
				});
			}

			return { success: true };
		}),
});
