import { pgTable, text, timestamp, json, pgEnum, PgColumn } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";
import { project } from "./projects";

export const generationStatusEnum = pgEnum("generation_status", ["pending", "completed", "failed"]);
export const generationAspectRatioEnum = pgEnum("aspect_ratio", ["16:9", "4:3", "1:1", "9:16"]);
export const generationTypeEnum = pgEnum("generation_type", ["plan_2d_to_3d", "facade_render", "interior_iso", "exterior_render"]);

export const generation = pgTable("generation", {
    id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
    userId: text("user_id")
        .notNull()
        .references(() => user.id, { onDelete: "cascade" }),
    projectId: text("project_id")
        .references(() => project.id, { onDelete: "set null" }),
    parentId: text("parent_id").references((): PgColumn => generation.id, { onDelete: "set null" }),
    type: generationTypeEnum("type").notNull(),
    resolution: text("resolution").notNull().default("2K"),
    prompt: text("prompt").notNull(),
    sourceImageUrl: text("source_image_url"),
    aspectRatio: generationAspectRatioEnum("aspect_ratio"),
    imageUrl: text("image_url"),
    status: generationStatusEnum("status").default("pending").notNull(),
    settings: json("settings"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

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
}));
