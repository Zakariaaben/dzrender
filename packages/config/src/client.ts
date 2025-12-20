/**
 * @dzrender/config/client - Client-safe exports
 * 
 * This module exports configuration data safe for client-side use.
 * Sensitive data like system prompts are stripped.
 * 
 * For server-side code with full access, import from "@dzrender/config" instead.
 */

import {
    GENERATION_TYPES_CONFIG,
    GENERATION_TYPE_IDS,
    getEnabledGenerationTypes as _getEnabledGenerationTypes,
    type GenerationTypeId,
} from "./data/generation-types"

import {
    PRESETS_CONFIG,
    PRESET_CATEGORY_IDS,
    getEnabledPresetCategories as _getEnabledPresetCategories,
    getPresetOptions as _getPresetOptions,
    type PresetCategoryId,
} from "./data/presets"

import {
    PACKS_CONFIG,
    PACK_IDS,
    getEnabledPacks,
    getPackById,
    getPackSavings,
    type PackId,
} from "./data/packs"

import {
    RESOLUTIONS_CONFIG,
    RESOLUTION_IDS,
    getEnabledResolutions,
    getResolutionById,
    getResolutionCostMultiplier,
    type ResolutionId,
} from "./data/resolutions"

// ============================================================================
// Generation Types (without systemPrompt)
// ============================================================================

type GenerationTypeClientConfig = Omit<typeof GENERATION_TYPES_CONFIG[GenerationTypeId], "systemPrompt">

const GENERATION_TYPES_CLIENT = Object.fromEntries(
    Object.entries(GENERATION_TYPES_CONFIG).map(([key, config]) => [
        key,
        {
            id: config.id,
            label: config.label,
            description: config.description,
            icon: config.icon,
            enabled: config.enabled,
            order: config.order,
        },
    ])
) as Record<GenerationTypeId, GenerationTypeClientConfig>

const getEnabledGenerationTypes = () => {
    return _getEnabledGenerationTypes().map(({ systemPrompt: _, ...rest }) => rest)
}

const getGenerationTypeById = (id: GenerationTypeId): GenerationTypeClientConfig => {
    const { systemPrompt: _, ...rest } = GENERATION_TYPES_CONFIG[id]
    return rest
}

export {
    GENERATION_TYPES_CLIENT,
    GENERATION_TYPE_IDS,
    getEnabledGenerationTypes,
    getGenerationTypeById,
    type GenerationTypeId,
    type GenerationTypeClientConfig,
}

// ============================================================================
// Presets (without systemPrompt)
// ============================================================================

type PresetOptionClientConfig = {
    id: string
    label: string
}

type PresetCategoryClientConfig = {
    id: string
    label: string
    icon: string
    options: Record<string, PresetOptionClientConfig>
    enabled: boolean
    order: number
}

const PRESETS_CLIENT = Object.fromEntries(
    Object.entries(PRESETS_CONFIG).map(([key, config]) => [
        key,
        {
            id: config.id,
            label: config.label,
            icon: config.icon,
            options: Object.fromEntries(
                Object.entries(config.options).map(([optKey, optConfig]) => [
                    optKey,
                    {
                        id: optConfig.id,
                        label: optConfig.label,
                        // promptValue stripped
                    },
                ])
            ),
            enabled: config.enabled,
            order: config.order,
            // systemPrompt stripped
        },
    ])
) as Record<PresetCategoryId, PresetCategoryClientConfig>

const getEnabledPresetCategories = (): PresetCategoryClientConfig[] => {
    return _getEnabledPresetCategories().map(({ systemPrompt: _, options, ...rest }) => ({
        ...rest,
        options: Object.fromEntries(
            Object.entries(options).map(([optKey, optConfig]) => [
                optKey,
                { id: optConfig.id, label: optConfig.label },
            ])
        ),
    }))
}

const getPresetCategoryById = (id: PresetCategoryId): PresetCategoryClientConfig => {
    const { systemPrompt: _, options, ...rest } = PRESETS_CONFIG[id]
    return {
        ...rest,
        options: Object.fromEntries(
            Object.entries(options).map(([optKey, optConfig]) => [
                optKey,
                { id: optConfig.id, label: optConfig.label },
            ])
        ),
    }
}

const getPresetOptions = (categoryId: PresetCategoryId): PresetOptionClientConfig[] => {
    return _getPresetOptions(categoryId).map(({ promptValue: _, ...rest }) => rest)
}

export {
    PRESETS_CLIENT,
    PRESET_CATEGORY_IDS,
    getEnabledPresetCategories,
    getPresetCategoryById,
    getPresetOptions,
    type PresetCategoryId,
    type PresetCategoryClientConfig,
    type PresetOptionClientConfig,
}

// ============================================================================
// Packs (all data is safe for client)
// ============================================================================

export {
    PACKS_CONFIG,
    PACK_IDS,
    getEnabledPacks,
    getPackById,
    getPackSavings,
    type PackId,
}

// ============================================================================
// Resolutions (all data is safe for client)
// ============================================================================

export {
    RESOLUTIONS_CONFIG,
    RESOLUTION_IDS,
    getEnabledResolutions,
    getResolutionById,
    getResolutionCostMultiplier,
    type ResolutionId,
}

// ============================================================================
// Aspect Ratios (all data is safe for client)
// ============================================================================

export {
    ASPECT_RATIOS_CONFIG,
    ASPECT_RATIO_IDS,
    getEnabledAspectRatios,
    getAspectRatioById,
    getAspectRatioValue,
    getAspectRatioIdByValue,
    type AspectRatioId,
} from "./data/aspect-ratios"

// ============================================================================
// Models (all data is safe for client)
// ============================================================================

export {
    MODEL_CONFIGS,
    getAllModels,
    getModelConfig,
    getDefaultModel,
    getDefaultModelId,
    modelSupportsResolution,
    getModelSupportedResolutions,
    calculateGenerationCredits,
    getCreditsBreakdown,
    type ModelConfig,
    type ModelId as AIModelId,
} from "./data/model-config"

// ============================================================================
// Business Logic Helpers (safe for client)
// ============================================================================

export const BASE_GENERATION_COST = 1
export const PROMPT_COST_PER_100_CHARS = 1

export function calculatePromptCost(promptLength: number): number {
    return Math.floor(promptLength / 100) * PROMPT_COST_PER_100_CHARS
}

export function calculateGenerationCost(resolution: ResolutionId, promptLength: number): number {
    const resolutionCost = getResolutionCostMultiplier(resolution)
    const promptCost = calculatePromptCost(promptLength)
    return BASE_GENERATION_COST + resolutionCost + promptCost
}

// ============================================================================
// Student Discount (all data is safe for client)
// ============================================================================

export {
    STUDENT_DISCOUNT_CONFIG,
    getStudentDiscountConfig,
    isStudentDiscountEnabled,
    getStudentDiscountPercent,
    getStudentValidityDays,
    calculateStudentPrice,
} from "./data/student-discount"
