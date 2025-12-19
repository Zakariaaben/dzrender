import { pgTable, text, timestamp, pgEnum, integer, uuid, jsonb, type PgColumn } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";
import { project } from "./projects";
import type { GenerationTypeId, ResolutionId, AspectRatioId, PresetCategoryId } from "@dzrender/config";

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
        .references(() => project.id, { onDelete: "set null" }),
    parentId: uuid("parent_id").references((): PgColumn => generation.id, { onDelete: "set null" }),

    // Generation config
    type: text("type").notNull().$type<GenerationTypeId>(),
    resolution: text("resolution").notNull().default("2K").$type<ResolutionId>(),
    aspectRatio: text("aspect_ratio").$type<AspectRatioId>(),
    presets: jsonb("presets").$type<GenerationPresets>(),
    prompt: text("prompt"), // User's custom prompt (optional)

    // Cost tracking
    cost: integer("cost").notNull().default(1),
    status: generationStatusEnum("status").default("pending").notNull(),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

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
    images: many(generationImage),
}));

export const generationImageRelations = relations(generationImage, ({ one }) => ({
    generation: one(generation, {
        fields: [generationImage.generationId],
        references: [generation.id],
    }),
}));
