import {
    resolutionsConfigSchema,
    type ResolutionsConfig,
} from "../schemas/resolutions"

/**
 * Resolutions Configuration
 * 
 * This is the single source of truth for all resolution options.
 */
const RESOLUTIONS_CONFIG = {
    "2K": {
        id: "2K",
        label: "Standard (2K)",
        description: "Résolution standard, idéale pour les aperçus et présentations",
        costMultiplier: 0, // Base cost, no extra
        enabled: true,
        order: 1,
    },
    "4K": {
        id: "4K",
        label: "Haute Définition (4K)",
        description: "Haute résolution pour les rendus détaillés et impressions",
        costMultiplier: 1, // +1 credit
        enabled: true,
        order: 2,
    },

} as const satisfies ResolutionsConfig

// Validate at startup - will throw if invalid
resolutionsConfigSchema.parse(RESOLUTIONS_CONFIG)

export { RESOLUTIONS_CONFIG }

// Derived types
export type ResolutionId = keyof typeof RESOLUTIONS_CONFIG
export const RESOLUTION_IDS = Object.keys(RESOLUTIONS_CONFIG) as ResolutionId[]

// Helper to get enabled resolutions
export const getEnabledResolutions = () => {
    return Object.values(RESOLUTIONS_CONFIG)
        .filter(r => r.enabled)
        .sort((a, b) => a.order - b.order)
}

// Helper to get a resolution by ID
export const getResolutionById = (id: ResolutionId) => {
    return RESOLUTIONS_CONFIG[id]
}

// Helper to get cost multiplier for a resolution
export const getResolutionCostMultiplier = (id: ResolutionId): number => {
    return RESOLUTIONS_CONFIG[id].costMultiplier
}
