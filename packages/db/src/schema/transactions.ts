import { pgTable, text, timestamp, integer, pgEnum, index, uniqueIndex } from "drizzle-orm/pg-core";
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
}, (table) => [
    index("idx_transaction_user_created").on(table.userId, table.createdAt),
    index("idx_transaction_reference").on(table.referenceId),
    // Prevent duplicate successful purchases for same checkout
    uniqueIndex("idx_transaction_unique_purchase")
        .on(table.referenceId, table.type, table.status),
]);

export const transactionRelations = relations(transaction, ({ one }) => ({
    user: one(user, {
        fields: [transaction.userId],
        references: [user.id],
    }),
}));
