import { z } from "zod";
import {
  PRESET_CATEGORY_IDS,
  PRESET_OPTION_IDS_BY_CATEGORY,
  type PresetCategoryId,
  type PresetOptionIdMap,
} from "@dzrender/config";

export { type PresetCategoryId } from "@dzrender/config";

export const presetCategorySchema = z.enum(
  PRESET_CATEGORY_IDS as [PresetCategoryId, ...PresetCategoryId[]],
);
export type PresetCategory = z.infer<typeof presetCategorySchema>;

export type PresetsInput = {
  [K in PresetCategoryId]?: PresetOptionIdMap[K];
};

const presetOptionSchemas = {
  style: z.enum(PRESET_OPTION_IDS_BY_CATEGORY.style as [string, ...string[]]),
  lighting: z.enum(
    PRESET_OPTION_IDS_BY_CATEGORY.lighting as [string, ...string[]],
  ),
  season: z.enum(PRESET_OPTION_IDS_BY_CATEGORY.season as [string, ...string[]]),
  weather: z.enum(
    PRESET_OPTION_IDS_BY_CATEGORY.weather as [string, ...string[]],
  ),
  material: z.enum(
    PRESET_OPTION_IDS_BY_CATEGORY.material as [string, ...string[]],
  ),
} as const;

export const presetsInputSchema = z
  .object({
    style: presetOptionSchemas.style.optional(),
    lighting: presetOptionSchemas.lighting.optional(),
    season: presetOptionSchemas.season.optional(),
    weather: presetOptionSchemas.weather.optional(),
    material: presetOptionSchemas.material.optional(),
  })
  .partial()
  .optional() as z.ZodType<PresetsInput | undefined>;
