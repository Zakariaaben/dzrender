import { eq, desc } from "drizzle-orm";
import type { DbOrTx } from "..";
import * as schema from "../schema";
import type { NewContact } from "../schema/contacts";

export const getAllContactsQuery = async (db: DbOrTx) => {
	return db.query.contact.findMany({
		orderBy: [desc(schema.contact.createdAt)],
	});
};

export const getContactByIdQuery = async (db: DbOrTx, id: string) => {
	return db.query.contact.findFirst({
		where: eq(schema.contact.id, id),
	});
};

export const insertContactQuery = async (db: DbOrTx, input: NewContact) => {
	const [result] = await db.insert(schema.contact).values(input).returning();
	return result!;
};

export const markContactAsReadQuery = async (db: DbOrTx, id: string) => {
	const [result] = await db
		.update(schema.contact)
		.set({
			status: "read",
			readAt: new Date(),
		})
		.where(eq(schema.contact.id, id))
		.returning();
	return result;
};

export const updateContactStatusQuery = async (
	db: DbOrTx,
	id: string,
	status: "unread" | "read" | "replied"
) => {
	const [result] = await db
		.update(schema.contact)
		.set({ status })
		.where(eq(schema.contact.id, id))
		.returning();
	return result;
};
