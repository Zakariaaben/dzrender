import { pgTable, text, timestamp, integer, pgEnum, uuid, jsonb, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";

export const paymentStatusEnum = pgEnum("payment_status", [
    "pending",
    "paid",
    "failed",
    "expired",
    "canceled"
]);

export interface ChargilyPaymentMetadata {
    fees?: number;
    paymentMethod?: string | null;
    customerId?: string;
    invoiceId?: string | null;
    livemode?: string;
}

export const payment = pgTable("payment", {
    id: uuid("id").primaryKey().defaultRandom(),

    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),

    chargilyCheckoutId: text("chargily_checkout_id").notNull().unique(),

    packId: text("pack_id").notNull(),
    credits: integer("credits").notNull(),

    amountDzd: integer("amount_dzd").notNull(),
    discountDzd: integer("discount_dzd").default(0),
    amountPaidDzd: integer("amount_paid_dzd").notNull(),

    status: paymentStatusEnum("status").notNull(),

    chargilyMetadata: jsonb("chargily_metadata").$type<ChargilyPaymentMetadata>(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    paidAt: timestamp("paid_at"),
}, (table) => [
    index("idx_payment_user").on(table.userId),
    index("idx_payment_status").on(table.status),
    index("idx_payment_paid_at").on(table.paidAt),
]);

export const paymentRelations = relations(payment, ({ one }) => ({
    user: one(user, {
        fields: [payment.userId],
        references: [user.id],
    }),
}));
