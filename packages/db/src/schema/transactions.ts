import { pgTable, text, timestamp, integer, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";

export const transactionTypeEnum = pgEnum("transaction_type", ["PURCHASE", "GENERATION_COST", "REFUND"]);
export const transactionStatusEnum = pgEnum("transaction_status", ["SUCCESS", "FAILED", "PENDING", "EXPIRED", "CANCELED"]);

export const transaction = pgTable("transaction", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    type: transactionTypeEnum("type").notNull(),
    status: transactionStatusEnum("status").notNull().default("SUCCESS"),
    referenceId: text("reference_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const transactionRelations = relations(transaction, ({ one }) => ({
    user: one(user, {
        fields: [transaction.userId],
        references: [user.id],
    }),
}));
