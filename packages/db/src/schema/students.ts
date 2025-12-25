import { pgTable, text, timestamp, pgEnum, uuid, boolean, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";

export const studentVerificationStatusEnum = pgEnum("student_verification_status", [
    "pending",
    "approved", 
    "rejected"
]);

export const studentVerificationRequest = pgTable("student_verification_request", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    status: studentVerificationStatusEnum("status").default("pending").notNull(),
    
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    
    certificateUrl: text("certificate_url").notNull(),
    studentCardUrl: text("student_card_url").notNull(),
    
    university: text("university").notNull(),
    fieldOfStudy: text("field_of_study").notNull(),
    
    rejectionReason: text("rejection_reason"),
    canResubmit: boolean("can_resubmit").default(false).notNull(),
    reviewedBy: text("reviewed_by").references(() => user.id),
    reviewedAt: timestamp("reviewed_at"),
    
    createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
    index("idx_student_verification_user").on(table.userId, table.createdAt),
    index("idx_student_verification_status").on(table.status),
]);

export const studentVerificationRequestRelations = relations(studentVerificationRequest, ({ one }) => ({
    user: one(user, {
        fields: [studentVerificationRequest.userId],
        references: [user.id],
    }),
    reviewer: one(user, {
        fields: [studentVerificationRequest.reviewedBy],
        references: [user.id],
    }),
}));
