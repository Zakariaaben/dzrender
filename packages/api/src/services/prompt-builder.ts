import {
    getGenerationTypeById,
    PRESETS_CONFIG,
    getOptionPromptValue,
    type GenerationTypeId,
    type PresetCategoryId,
    type PresetOptionId,
} from "@dzrender/config"
import type { PresetsInput } from "@dzrender/schemas"

export function buildGenerationPrompt(input: {
    generationType: GenerationTypeId
    presets?: PresetsInput | null
    customPrompt?: string | null
}): string {
    const parts: string[] = []

    // 1. Generation type system prompt FIRST (establishes context and quality baseline)
    const generationTypeConfig = getGenerationTypeById(input.generationType)
    if (generationTypeConfig.systemPrompt) {
        parts.push(generationTypeConfig.systemPrompt)
    }

    // 2. Presets (style modifiers - integrate with base)
    if (input.presets) {
        const presetPrompts = buildPresetPrompts(input.presets)
        if (presetPrompts) {
            parts.push(presetPrompts)
        }
    }

    // 3. User's custom prompt LAST with HIGH PRIORITY marker
    if (input.customPrompt?.trim()) {
        parts.push(`USER REQUEST (PRIORITY - must be applied): ${input.customPrompt.trim()}`)
    }

    return parts.join("\n\n")
}

function buildPresetPrompts(presets: PresetsInput): string {
    const promptParts: string[] = []

    for (const categoryId of Object.keys(presets) as PresetCategoryId[]) {
        const optionId = presets[categoryId]
        if (!optionId) continue

        const category = PRESETS_CONFIG[categoryId]
        const promptValue = getOptionPromptValue(categoryId, optionId as PresetOptionId)
        if (!promptValue) continue

        const prompt = category.systemPrompt.replace("{value}", promptValue)
        promptParts.push(prompt)
    }

    return promptParts.join("\n\n")
}
