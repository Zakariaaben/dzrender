import { z } from "zod"
import {
    PRESET_CATEGORY_IDS,
    type PresetCategoryId,
} from "@dzrender/config"

// ============================================================================
// Preset Categories - Re-export from config for convenience
// ============================================================================

export { type PresetCategoryId } from "@dzrender/config"

export const presetCategorySchema = z.enum(PRESET_CATEGORY_IDS as [PresetCategoryId, ...PresetCategoryId[]])
export type PresetCategory = z.infer<typeof presetCategorySchema>

// ============================================================================
// Presets Input Schema
// ============================================================================

// Presets as a partial record: { "style": "moderne", "lighting": "nuit", ... }
// All categories are optional
export type PresetsInput = Partial<Record<PresetCategoryId, string>>

export const presetsInputSchema = z.record(
    presetCategorySchema,
    z.string().min(1)
).optional() as z.ZodType<PresetsInput | undefined>
