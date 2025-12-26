import { pgTable, foreignKey, unique, text, timestamp, index, uuid, jsonb, integer, uniqueIndex, boolean, date, bigint, pgEnum } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const contactStatus = pgEnum("contact_status", ['unread', 'read', 'replied'])
export const contactSubject = pgEnum("contact_subject", ['general', 'support', 'billing', 'student'])
export const generationStatus = pgEnum("generation_status", ['pending', 'processing', 'completed', 'failed'])
export const imageRole = pgEnum("image_role", ['source', 'additional', 'result'])
export const paymentStatus = pgEnum("payment_status", ['pending', 'paid', 'failed', 'expired', 'canceled'])
export const studentVerificationStatus = pgEnum("student_verification_status", ['pending', 'approved', 'rejected'])
export const transactionStatus = pgEnum("transaction_status", ['SUCCESS', 'FAILED', 'PENDING', 'EXPIRED', 'CANCELED'])
export const transactionType = pgEnum("transaction_type", ['PURCHASE', 'GENERATION_COST', 'REFUND'])


export const session = pgTable("session", {
	id: text().primaryKey().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	token: text().notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	userId: text("user_id").notNull(),
	impersonatedBy: text("impersonated_by"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "session_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("session_token_unique").on(table.token),
]);

export const generation = pgTable("generation", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	projectId: uuid("project_id"),
	parentId: uuid("parent_id"),
	type: text().notNull(),
	modelId: text("model_id").notNull(),
	resolution: text().default('2K').notNull(),
	aspectRatio: text("aspect_ratio"),
	presets: jsonb(),
	prompt: text(),
	cost: integer().default(1).notNull(),
	status: generationStatus().default('pending').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_generation_parent").using("btree", table.parentId.asc().nullsLast().op("uuid_ops")),
	index("idx_generation_project").using("btree", table.projectId.asc().nullsLast().op("uuid_ops")),
	index("idx_generation_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("idx_generation_user_created").using("btree", table.userId.asc().nullsLast().op("timestamp_ops"), table.createdAt.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "generation_user_id_user_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.projectId],
			foreignColumns: [project.id],
			name: "generation_project_id_project_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.parentId],
			foreignColumns: [table.id],
			name: "generation_parent_id_generation_id_fk"
		}).onDelete("set null"),
]);

export const project = pgTable("project", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	name: text().notNull(),
	description: text(),
	globalPrompt: text("global_prompt"),
	expiresAt: timestamp("expires_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_project_expires").using("btree", table.expiresAt.asc().nullsLast().op("timestamp_ops")),
	index("idx_project_user").using("btree", table.userId.asc().nullsLast().op("text_ops"), table.createdAt.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "project_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const verification = pgTable("verification", {
	id: text().primaryKey().notNull(),
	identifier: text().notNull(),
	value: text().notNull(),
	expiresAt: timestamp("expires_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }),
	updatedAt: timestamp("updated_at", { mode: 'string' }),
});

export const contact = pgTable("contact", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	subject: contactSubject().notNull(),
	message: text().notNull(),
	status: contactStatus().default('unread').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	readAt: timestamp("read_at", { mode: 'string' }),
}, (table) => [
	index("idx_contact_created").using("btree", table.createdAt.asc().nullsLast().op("timestamp_ops")),
	index("idx_contact_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
]);

export const generationImage = pgTable("generation_image", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	generationId: uuid("generation_id").notNull(),
	imageUrl: text("image_url").notNull(),
	role: imageRole().notNull(),
	description: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.generationId],
			foreignColumns: [generation.id],
			name: "generation_image_generation_id_generation_id_fk"
		}).onDelete("cascade"),
]);

export const generationMetrics = pgTable("generation_metrics", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	generationId: uuid("generation_id").notNull(),
	modelId: text("model_id").notNull(),
	inputTokens: integer("input_tokens").notNull(),
	outputTokens: integer("output_tokens").notNull(),
	totalTokens: integer("total_tokens").notNull(),
	priceInputPer1M: integer("price_input_per_1m").notNull(),
	priceOutputPer1M: integer("price_output_per_1m").notNull(),
	costCents: integer("cost_cents").notNull(),
	processingTimeMs: integer("processing_time_ms").notNull(),
	imageSizeBytes: integer("image_size_bytes").notNull(),
	attemptNumber: integer("attempt_number").default(1).notNull(),
	recordedAt: timestamp("recorded_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.generationId],
			foreignColumns: [generation.id],
			name: "generation_metrics_generation_id_generation_id_fk"
		}).onDelete("cascade"),
]);

export const transaction = pgTable("transaction", {
	id: text().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	amount: integer().notNull(),
	type: transactionType().notNull(),
	status: transactionStatus().default('SUCCESS').notNull(),
	referenceId: text("reference_id"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_transaction_reference").using("btree", table.referenceId.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_transaction_unique_purchase").using("btree", table.referenceId.asc().nullsLast().op("enum_ops"), table.type.asc().nullsLast().op("enum_ops"), table.status.asc().nullsLast().op("enum_ops")),
	index("idx_transaction_user_created").using("btree", table.userId.asc().nullsLast().op("timestamp_ops"), table.createdAt.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "transaction_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const user = pgTable("user", {
	id: text().primaryKey().notNull(),
	name: text().notNull(),
	email: text().notNull(),
	emailVerified: boolean("email_verified").notNull(),
	image: text(),
	credits: integer().default(0),
	role: text().default('user'),
	banned: boolean().default(false),
	banReason: text("ban_reason"),
	banExpires: timestamp("ban_expires", { mode: 'string' }),
	isStudent: boolean("is_student").default(false),
	studentVerifiedAt: timestamp("student_verified_at", { mode: 'string' }),
	studentExpiresAt: timestamp("student_expires_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
}, (table) => [
	unique("user_email_unique").on(table.email),
]);

export const studentVerificationRequest = pgTable("student_verification_request", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	status: studentVerificationStatus().default('pending').notNull(),
	firstName: text("first_name").notNull(),
	lastName: text("last_name").notNull(),
	certificateUrl: text("certificate_url").notNull(),
	studentCardUrl: text("student_card_url").notNull(),
	university: text().notNull(),
	fieldOfStudy: text("field_of_study").notNull(),
	rejectionReason: text("rejection_reason"),
	canResubmit: boolean("can_resubmit").default(false).notNull(),
	reviewedBy: text("reviewed_by"),
	reviewedAt: timestamp("reviewed_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_student_verification_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("idx_student_verification_user").using("btree", table.userId.asc().nullsLast().op("text_ops"), table.createdAt.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "student_verification_request_user_id_user_id_fk"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.reviewedBy],
			foreignColumns: [user.id],
			name: "student_verification_request_reviewed_by_user_id_fk"
		}),
]);

export const metricsDaily = pgTable("metrics_daily", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	date: date().notNull(),
	modelId: text("model_id").notNull(),
	generationCount: integer("generation_count").default(0).notNull(),
	successCount: integer("success_count").default(0).notNull(),
	failedCount: integer("failed_count").default(0).notNull(),
	totalInputTokens: integer("total_input_tokens").default(0).notNull(),
	totalOutputTokens: integer("total_output_tokens").default(0).notNull(),
	totalCostCents: integer("total_cost_cents").default(0).notNull(),
	totalProcessingTimeMs: integer("total_processing_time_ms").default(0).notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	totalImageSizeBytes: bigint("total_image_size_bytes", { mode: "number" }).default(0).notNull(),
	totalCreditsSpent: integer("total_credits_spent").default(0).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("metrics_daily_date_idx").using("btree", table.date.asc().nullsLast().op("date_ops")),
	unique("metrics_daily_date_model_unique").on(table.date, table.modelId),
]);

export const account = pgTable("account", {
	id: text().primaryKey().notNull(),
	accountId: text("account_id").notNull(),
	providerId: text("provider_id").notNull(),
	userId: text("user_id").notNull(),
	accessToken: text("access_token"),
	refreshToken: text("refresh_token"),
	idToken: text("id_token"),
	accessTokenExpiresAt: timestamp("access_token_expires_at", { mode: 'string' }),
	refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { mode: 'string' }),
	scope: text(),
	password: text(),
	createdAt: timestamp("created_at", { mode: 'string' }).notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).notNull(),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "account_user_id_user_id_fk"
		}).onDelete("cascade"),
]);

export const payment = pgTable("payment", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	userId: text("user_id").notNull(),
	chargilyCheckoutId: text("chargily_checkout_id").notNull(),
	packId: text("pack_id").notNull(),
	credits: integer().notNull(),
	amountDzd: integer("amount_dzd").notNull(),
	discountDzd: integer("discount_dzd").default(0),
	amountPaidDzd: integer("amount_paid_dzd").notNull(),
	status: paymentStatus().notNull(),
	chargilyMetadata: jsonb("chargily_metadata"),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	paidAt: timestamp("paid_at", { mode: 'string' }),
}, (table) => [
	index("idx_payment_paid_at").using("btree", table.paidAt.asc().nullsLast().op("timestamp_ops")),
	index("idx_payment_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("idx_payment_user").using("btree", table.userId.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.userId],
			foreignColumns: [user.id],
			name: "payment_user_id_user_id_fk"
		}).onDelete("cascade"),
	unique("payment_chargily_checkout_id_unique").on(table.chargilyCheckoutId),
]);
