import { pgTable, text, timestamp, integer, date, uuid, unique, index, bigint } from "drizzle-orm/pg-core";

export const metricsDaily = pgTable("metrics_daily", {
    id: uuid("id").primaryKey().defaultRandom(),
    date: date("date").notNull(),
    modelId: text("model_id").notNull(),

    generationCount: integer("generation_count").notNull().default(0),
    successCount: integer("success_count").notNull().default(0),
    failedCount: integer("failed_count").notNull().default(0),

    totalInputTokens: integer("total_input_tokens").notNull().default(0),
    totalOutputTokens: integer("total_output_tokens").notNull().default(0),

    totalCostCents: integer("total_cost_cents").notNull().default(0),

    totalProcessingTimeMs: integer("total_processing_time_ms").notNull().default(0),
    totalImageSizeBytes: bigint("total_image_size_bytes", { mode: "number" }).notNull().default(0),

    totalCreditsSpent: integer("total_credits_spent").notNull().default(0),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
    unique("metrics_daily_date_model_unique").on(table.date, table.modelId),
    index("metrics_daily_date_idx").on(table.date),
]);
