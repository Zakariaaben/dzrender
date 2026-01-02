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
import { createLogger } from "@dzrender/logger";
import { publicProcedure, adminProcedure, router } from "..";
import { notifyNewContact } from "@dzrender/config/telegram";

const log = createLogger("contacts");
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipRequestMap = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
	const now = Date.now();
	const requests = ipRequestMap.get(ip) ?? [];
	const recentRequests = requests.filter(
		(timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
	);

	if (recentRequests.length >= RATE_LIMIT_MAX_REQUESTS) {
		ipRequestMap.set(ip, recentRequests);
		return false;
	}

	recentRequests.push(now);
	ipRequestMap.set(ip, recentRequests);
	return true;
}

setInterval(() => {
	const now = Date.now();
	for (const [ip, requests] of ipRequestMap.entries()) {
		const recentRequests = requests.filter(
			(timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
		);
		if (recentRequests.length === 0) {
			ipRequestMap.delete(ip);
		} else {
			ipRequestMap.set(ip, recentRequests);
		}
	}
}, 10 * 60 * 1000);

export const contactsRouter = router({
	submit: publicProcedure
		.input(submitContactInputSchema)
		.mutation(async ({ input, ctx }) => {
			const clientIp = ctx.clientIp ?? "unknown";

			if (!checkRateLimit(clientIp)) {
				log.warn({ clientIp }, "Contact rate limit exceeded");
				throw new TRPCError({
					code: "TOO_MANY_REQUESTS",
					message:
						"Trop de messages envoyés. Veuillez réessayer dans une heure.",
				});
			}

			const contact = await insertContactQuery(db, {
				name: input.name,
				email: input.email,
				subject: input.subject,
				message: input.message,
			});

			log.info({ contactId: contact.id, subject: input.subject }, "New contact message received");

			notifyNewContact({
				name: input.name,
				email: input.email,
				subject: input.subject,
				message: input.message,
			}).catch(err => log.error({ err }, "Telegram notification failed"));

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

			log.info({ contactId: input.contactId, status: input.status }, "Contact status updated");

			return { success: true };
		}),
});
