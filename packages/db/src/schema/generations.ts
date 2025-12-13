import { pgTable, text, timestamp, pgEnum, PgColumn, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";
import { project } from "./projects";

// --- Enums ---
export const generationStatusEnum = pgEnum("generation_status", ["pending", "completed", "failed"]);
export const generationAspectRatioEnum = pgEnum("aspect_ratio", ["16:9", "4:3", "1:1", "9:16"]);
export const generationTypeEnum = pgEnum("generation_type", ["plan_2d_to_3d", "facade_render", "interior_iso", "exterior_render", "source_image"]);
export const imageRoleEnum = pgEnum("image_role", ["source", "additional", "result"]);
export const presetCategoryEnum = pgEnum("preset_category", ["style", "lighting", "season", "weather", "material"]);

// --- Main Generation Table ---
export const generation = pgTable("generation", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    projectId: text("project_id")
        .references(() => project.id, { onDelete: "set null" }),
    parentId: text("parent_id").references((): PgColumn => generation.id, { onDelete: "set null" }),

    // Generation config
    type: generationTypeEnum("type").notNull(),
    resolution: text("resolution").notNull().default("2K"),
    aspectRatio: generationAspectRatioEnum("aspect_ratio"),

    // Cost tracking
    cost: integer("cost").notNull().default(1),
    status: generationStatusEnum("status").default("pending").notNull(),

    // Timestamps
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

// --- Generation Images Table (multi-image support) ---
export const generationImage = pgTable("generation_image", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    generationId: text("generation_id")
        .notNull()
        .references(() => generation.id, { onDelete: "cascade" }),
    imageUrl: text("image_url").notNull(),
    role: imageRoleEnum("role").notNull(), // source | additional | result
    description: text("description"), // optional context for additional images
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- Generation Presets Table (extensible presets) ---
export const generationPreset = pgTable("generation_preset", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    generationId: text("generation_id")
        .notNull()
        .references(() => generation.id, { onDelete: "cascade" }),
    category: presetCategoryEnum("category").notNull(), // style | lighting | season | weather | material
    value: text("value").notNull(), // e.g., "moderne", "nuit", "été"
});

// --- Generation Prompt Table (user prompt with char tracking) ---
export const generationPrompt = pgTable("generation_prompt", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    generationId: text("generation_id")
        .notNull()
        .references(() => generation.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    charCount: integer("char_count").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// --- Relations ---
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
    presets: many(generationPreset),
    prompt: one(generationPrompt),
}));

export const generationImageRelations = relations(generationImage, ({ one }) => ({
    generation: one(generation, {
        fields: [generationImage.generationId],
        references: [generation.id],
    }),
}));

export const generationPresetRelations = relations(generationPreset, ({ one }) => ({
    generation: one(generation, {
        fields: [generationPreset.generationId],
        references: [generation.id],
    }),
}));

export const generationPromptRelations = relations(generationPrompt, ({ one }) => ({
    generation: one(generation, {
        fields: [generationPrompt.generationId],
        references: [generation.id],
    }),
}));
