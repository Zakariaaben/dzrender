import { z } from "zod"
import {
    GENERATION_TYPE_IDS,
    RESOLUTION_IDS,
    ASPECT_RATIO_IDS,
    AI_MODEL_IDS,
    getDefaultModelId,
    type GenerationTypeId,
    type ResolutionId,
    type AspectRatioId,
    type AIModelId,
} from "@dzrender/config"
import { presetsInputSchema } from "./presets"

// ============================================================================
// Generation Types - Re-export from config for convenience
// ============================================================================

export { type GenerationTypeId } from "@dzrender/config"

export const generationTypeSchema = z.enum(GENERATION_TYPE_IDS as [GenerationTypeId, ...GenerationTypeId[]])
export type GenerationType = z.infer<typeof generationTypeSchema>

// ============================================================================
// Resolutions - Re-export from config for convenience
// ============================================================================

export { type ResolutionId } from "@dzrender/config"

export const resolutionSchema = z.enum(RESOLUTION_IDS as [ResolutionId, ...ResolutionId[]])
export type Resolution = z.infer<typeof resolutionSchema>

// ============================================================================
// Aspect Ratios - Re-export from config for convenience
// ============================================================================

export { type AspectRatioId } from "@dzrender/config"

export const aspectRatioSchema = z.enum(ASPECT_RATIO_IDS as [AspectRatioId, ...AspectRatioId[]])
export type AspectRatio = z.infer<typeof aspectRatioSchema>

// ============================================================================
// AI Models - Re-export from config for convenience
// ============================================================================

export { type AIModelId } from "@dzrender/config"

const AI_MODEL_ID_VALUES = Object.values(AI_MODEL_IDS) as [AIModelId, ...AIModelId[]]
export const modelIdSchema = z.enum(AI_MODEL_ID_VALUES)
export type ModelId = z.infer<typeof modelIdSchema>

// ============================================================================
// Generation Statuses - System enum (keep here, won't change based on config)
// ============================================================================

export const GENERATION_STATUSES = ["pending", "processing", "completed", "failed"] as const
export const generationStatusSchema = z.enum(GENERATION_STATUSES)
export type GenerationStatus = z.infer<typeof generationStatusSchema>

// ============================================================================
// Image Roles - System enum (keep here, won't change based on config)
// ============================================================================

export const IMAGE_ROLES = ["source", "additional", "result"] as const
export const imageRoleSchema = z.enum(IMAGE_ROLES)
export type ImageRole = z.infer<typeof imageRoleSchema>

// ============================================================================
// Input Schemas
// ============================================================================

export const generationImageInputSchema = z.object({
    imageUrl: z.url(),
    role: z.enum(["source", "additional"]),
    description: z.string().max(500).optional(),
})
export type GenerationImageInput = z.infer<typeof generationImageInputSchema>

export const createGenerationInputSchema = z.object({
    type: generationTypeSchema,
    modelId: modelIdSchema.default(getDefaultModelId()),
    resolution: resolutionSchema,
    aspectRatio: aspectRatioSchema,
    projectId: z.string().optional(),
    parentId: z.string().optional(),
    images: z.array(generationImageInputSchema).min(1),
    presets: presetsInputSchema,
    prompt: z.string().max(2000).optional(),
})
export type CreateGenerationInput = z.infer<typeof createGenerationInputSchema>

export const createSourceInputSchema = z.object({
    projectId: z.string(),
    imageUrl: z.string().url(),
    name: z.string().max(200).optional(),
})
export type CreateSourceInput = z.infer<typeof createSourceInputSchema>

export const getGenerationInputSchema = z.object({
    id: z.string(),
})
export type GetGenerationInput = z.infer<typeof getGenerationInputSchema>

export const getAllGenerationsInputSchema = z.object({
    projectId: z.string().optional(),
    type: generationTypeSchema.optional(),
    status: generationStatusSchema.optional(),
})
export type GetAllGenerationsInput = z.infer<typeof getAllGenerationsInputSchema>

export const deleteGenerationInputSchema = z.object({
    id: z.string(),
})
export type DeleteGenerationInput = z.infer<typeof deleteGenerationInputSchema>

// ============================================================================
// DB Query Input Schemas (used internally by queries)
// ============================================================================

/**
 * Input for inserting a new generation record
 */
export const insertGenerationInputSchema = z.object({
    userId: z.string(),
    projectId: z.string().optional(),
    parentId: z.string().optional(),
    type: generationTypeSchema,
    modelId: modelIdSchema,
    resolution: resolutionSchema,
    aspectRatio: aspectRatioSchema.optional(),
    presets: presetsInputSchema.optional(),
    prompt: z.string().max(2000).optional(),
    cost: z.number().int().min(0),
    status: generationStatusSchema.optional(),
})
export type InsertGenerationInput = z.infer<typeof insertGenerationInputSchema>

/**
 * Input for inserting a generation image record
 */
export const insertGenerationImageInputSchema = z.object({
    generationId: z.string(),
    imageUrl: z.string().url(),
    role: imageRoleSchema,
    description: z.string().max(500).optional(),
})
export type InsertGenerationImageInput = z.infer<typeof insertGenerationImageInputSchema>

/**
 * Input for updating generation status after AI processing
 */
export const updateGenerationStatusInputSchema = z.object({
    id: z.string(),
    status: generationStatusSchema,
})
export type UpdateGenerationStatusInput = z.infer<typeof updateGenerationStatusInputSchema>

// ============================================================================
// Regeneration Schemas
// ============================================================================

export const regenerateInputSchema = z.object({
    generationId: z.string().uuid(),
    prompt: z.string().max(2000).optional(),
})
export type RegenerateInput = z.infer<typeof regenerateInputSchema>
