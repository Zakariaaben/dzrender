import { pgTable, text, timestamp, pgEnum, uuid, index } from "drizzle-orm/pg-core";

export const contactStatusEnum = pgEnum("contact_status", [
	"unread",
	"read",
	"replied",
]);

export const contactSubjectEnum = pgEnum("contact_subject", [
	"general",
	"support",
	"billing",
	"student",
]);

export const contact = pgTable("contact", {
	id: uuid("id").primaryKey().defaultRandom(),
	name: text("name").notNull(),
	email: text("email").notNull(),
	subject: contactSubjectEnum("subject").notNull(),
	message: text("message").notNull(),
	status: contactStatusEnum("status").default("unread").notNull(),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	readAt: timestamp("read_at"),
}, (table) => [
	index("idx_contact_created").on(table.createdAt),
	index("idx_contact_status").on(table.status),
]);

export type Contact = typeof contact.$inferSelect;
export type NewContact = typeof contact.$inferInsert;
