import {
    getGenerationTypeById,
    PRESETS_CONFIG,
    type GenerationTypeId,
    type PresetCategoryId,
} from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"

/**
 * Build the complete prompt for AI generation
 * 
 * Combines:
 * 1. Generation type system prompt (e.g., facade_render, plan_2d_to_3d)
 * 2. Preset prompts (style, lighting, season, weather, material)
 * 3. User's custom prompt (optional)
 */
export function buildGenerationPrompt(input: {
    generationType: GenerationTypeId
    presets?: PresetsInput | null
    customPrompt?: string | null
}): string {
    const parts: string[] = []

    // 1. Add generation type system prompt
    const generationTypeConfig = getGenerationTypeById(input.generationType)
    if (generationTypeConfig.systemPrompt) {
        parts.push(generationTypeConfig.systemPrompt)
    }

    // 2. Add preset prompts
    if (input.presets) {
        const presetPrompts = buildPresetPrompts(input.presets)
        if (presetPrompts) {
            parts.push(presetPrompts)
        }
    }

    // 3. Add user's custom prompt
    if (input.customPrompt?.trim()) {
        parts.push(`Additional instructions: ${input.customPrompt.trim()}`)
    }

    return parts.join("\n\n")
}

/**
 * Build prompts from selected presets
 * 
 * For each preset category (style, lighting, etc.), replaces {value} 
 * in the category's systemPrompt with the selected option's promptValue
 */
function buildPresetPrompts(presets: PresetsInput): string {
    const promptParts: string[] = []

    for (const [categoryId, optionId] of Object.entries(presets)) {
        if (!optionId) continue

        const category = PRESETS_CONFIG[categoryId as PresetCategoryId]
        if (!category) continue

        const options = category.options as Record<string, { id: string; label: string; promptValue: string }>
        const option = options[optionId]
        if (!option) continue

        // Replace {value} placeholder with the option's promptValue
        const prompt = category.systemPrompt.replace("{value}", option.promptValue)
        promptParts.push(prompt)
    }

    return promptParts.join("\n\n")
}
