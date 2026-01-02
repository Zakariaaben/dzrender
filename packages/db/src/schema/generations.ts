import { pgTable, text, timestamp, pgEnum, integer, uuid, jsonb, type PgColumn, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";
import { project } from "./projects";
import type { GenerationTypeId, ResolutionId, AspectRatioId, PresetCategoryId, AIModelId } from "@dzrender/config";

// ============================================================================
// Enums
// ============================================================================

// System enums - these are fixed and won't change based on config
export const generationStatusEnum = pgEnum("generation_status", ["pending", "processing", "completed", "failed"]);
export const imageRoleEnum = pgEnum("image_role", ["source", "additional", "result"]);

// ============================================================================
// Types
// ============================================================================

// Presets stored as JSON: { "style": "moderne", "lighting": "nuit", ... }
export type GenerationPresets = Partial<Record<PresetCategoryId, string>>;

// ============================================================================
// Main Generation Table
// ============================================================================

export const generation = pgTable("generation", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    projectId: uuid("project_id")
        .references(() => project.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): PgColumn => generation.id, { onDelete: "set null" }),

    // Regeneration tracking (free regenerations within time window)
    regenerationOf: uuid("regeneration_of").references((): PgColumn => generation.id, { onDelete: "set null" }),
    regenerationMode: text("regeneration_mode"),

    // Generation config
    type: text("type").notNull().$type<GenerationTypeId>(),
    modelId: text("model_id").notNull().$type<AIModelId>(),
    resolution: text("resolution").notNull().default("2K").$type<ResolutionId>(),
    aspectRatio: text("aspect_ratio").$type<AspectRatioId>(),
    presets: jsonb("presets").$type<GenerationPresets>(),
    prompt: text("prompt"), // User's custom prompt (optional)

    // Cost tracking (in credits)
    cost: integer("cost").notNull().default(1),
    status: generationStatusEnum("status").default("pending").notNull(),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
    index("idx_generation_user_created").on(table.userId, table.createdAt),
    index("idx_generation_project").on(table.projectId),
    index("idx_generation_status").on(table.status),
    index("idx_generation_parent").on(table.parentId),
    index("idx_generation_regeneration_of").on(table.regenerationOf),
]);

// ============================================================================
// Generation Images Table (multi-image support)
// ============================================================================

export const generationImage = pgTable("generation_image", {
    id: uuid("id").primaryKey().defaultRandom(),
    generationId: uuid("generation_id")
        .notNull()
        .references(() => generation.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    role: imageRoleEnum("role").notNull(), // source | additional | result
    description: text("description"), // optional context for additional images
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ============================================================================
// Generation Metrics Table (AI usage tracking)
// ============================================================================

export const generationMetrics = pgTable("generation_metrics", {
    id: uuid("id").primaryKey().defaultRandom(),
    generationId: uuid("generation_id")
        .notNull()
        .references(() => generation.id, { onDelete: "cascade" }),
    
    // AI Model tracking
    modelId: text("model_id").notNull(),
    
    // Token usage (output tokens include image tokens - ~1290 per image)
    inputTokens: integer("input_tokens").notNull(),
    outputTokens: integer("output_tokens").notNull(),
    totalTokens: integer("total_tokens").notNull(),
    
    // Price snapshot (stored in cents for precision)
    // These are captured at generation time so cost calculations remain accurate
    // even if pricing changes in the future
    priceInputPer1M: integer("price_input_per_1m").notNull(),   // cents per 1M tokens
    priceOutputPer1M: integer("price_output_per_1m").notNull(), // cents per 1M tokens
    
    // Pre-calculated cost in cents (for fast queries)
    // Formula: (inputTokens/1M * priceInputPer1M) + (outputTokens/1M * priceOutputPer1M)
    costCents: integer("cost_cents").notNull(),
    
    // Performance tracking
    processingTimeMs: integer("processing_time_ms").notNull(),
    
    // Storage tracking
    imageSizeBytes: integer("image_size_bytes").notNull(),
    
    // Retry tracking
    attemptNumber: integer("attempt_number").notNull().default(1),
    
    // Timestamp
    recordedAt: timestamp("recorded_at").defaultNow().notNull(),
});

// ============================================================================
// Relations
// ============================================================================

export const generationRelations = relations(generation, ({ one, many }) => ({
    user: one(user, {
        fields: [generation.userId],
        references: [user.id],
    }),
    project: one(project, {
        fields: [generation.projectId],
        references: [project.id],
    }),
    parent: one(generation, {
        fields: [generation.parentId],
        references: [generation.id],
        relationName: "generation_history",
    }),
    children: many(generation, {
        relationName: "generation_history",
    }),
    originalGeneration: one(generation, {
        fields: [generation.regenerationOf],
        references: [generation.id],
        relationName: "regenerations",
    }),
    regenerations: many(generation, {
        relationName: "regenerations",
    }),
    images: many(generationImage),
    metrics: many(generationMetrics),
}));

export const generationImageRelations = relations(generationImage, ({ one }) => ({
    generation: one(generation, {
        fields: [generationImage.generationId],
        references: [generation.id],
    }),
}));

export const generationMetricsRelations = relations(generationMetrics, ({ one }) => ({
    generation: one(generation, {
        fields: [generationMetrics.generationId],
        references: [generation.id],
    }),
}));
