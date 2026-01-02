// Generation Types
export {
    GENERATION_TYPES_CONFIG,
    GENERATION_TYPE_IDS,
    getEnabledGenerationTypes,
    getGenerationTypeById,
    type GenerationTypeId,
} from "./generation-types"

// Presets
export {
    PRESETS_CONFIG,
    PRESET_CATEGORY_IDS,
    getEnabledPresetCategories,
    getPresetCategoryById,
    getPresetOptions,
    getOptionPromptValue,
    buildPresetPrompt,
    type PresetCategoryId,
    type StyleOptionId,
    type LightingOptionId,
    type SeasonOptionId,
    type WeatherOptionId,
    type MaterialOptionId,
    type PresetOptionIdMap,
    type PresetOptionId,
    type PresetOptionIdsFor,
    STYLE_OPTION_IDS,
    LIGHTING_OPTION_IDS,
    SEASON_OPTION_IDS,
    WEATHER_OPTION_IDS,
    MATERIAL_OPTION_IDS,
    PRESET_OPTION_IDS_BY_CATEGORY,
} from "./presets"

// Packs
export {
    PACKS_CONFIG,
    PACK_IDS,
    getEnabledPacks,
    getPackById,
    getPackSavings,
    type PackId,
} from "./packs"

// Resolutions
export {
    RESOLUTIONS_CONFIG,
    RESOLUTION_IDS,
    getEnabledResolutions,
    getResolutionById,
    getResolutionCostMultiplier,
    type ResolutionId,
} from "./resolutions"

// Aspect Ratios
export {
    ASPECT_RATIOS_CONFIG,
    ASPECT_RATIO_IDS,
    getEnabledAspectRatios,
    getAspectRatioById,
    getAspectRatioValue,
    getAspectRatioIdByValue,
    type AspectRatioId,
} from "./aspect-ratios"

// Model Pricing (internal API costs)
export {
    AI_MODEL_IDS,
    MODEL_PRICING,
    getModelPricing,
    getPricingSnapshotCents,
    calculateAICost,
    calculateCostFromMetrics,
    usdToCents,
    centsToUsd,
    type AIModelId,
    type ModelPricing,
} from "./model-pricing"

// Model Config (user-facing)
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
    type ModelId,
    type ResolutionCapabilities,
    type CreditPricing,
} from "./model-config"

// Student Discount
export {
    STUDENT_DISCOUNT_CONFIG,
    getStudentDiscountConfig,
    isStudentDiscountEnabled,
    getStudentDiscountPercent,
    getStudentValidityDays,
    calculateStudentPrice,
} from "./student-discount"

export {
    USE_CASES,
    getUseCaseById,
    getUseCasesByType,
    type UseCase,
} from "./use-cases"

export {
    RETENTION_CONFIG,
    getRetentionConfig,
    getRetentionDays,
    getRetentionWarningMessage,
    getRetentionBadgeLabel,
} from "./retention"

// Regeneration
export {
    REGENERATION_CONFIG,
    getModelRegenerationLimits,
    canRegenerateFree,
    formatRemainingTime,
    getRemainingRegenerations,
    type ModelRegenerationLimits,
    type RegenerationConfig,
} from "./regeneration"
