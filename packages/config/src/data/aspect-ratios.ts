import {
    aspectRatiosConfigSchema,
    type AspectRatiosConfig,
} from "../schemas/aspect-ratios"

/**
 * Aspect Ratios Configuration
 * 
 * This is the single source of truth for all aspect ratio options.
 */
const ASPECT_RATIOS_CONFIG = {
    square: {
        id: "square",
        label: "Carré",
        description: "Format carré, idéal pour les réseaux sociaux",
        ratio: "1:1",
        enabled: true,
        order: 1,
    },
    landscape: {
        id: "landscape",
        label: "Paysage",
        description: "Format paysage large, idéal pour les présentations",
        ratio: "16:9",
        enabled: true,
        order: 2,
    },
    portrait: {
        id: "portrait",
        label: "Portrait",
        description: "Format portrait, idéal pour les façades verticales",
        ratio: "9:16",
        enabled: true,
        order: 3,
    },
    standard: {
        id: "standard",
        label: "Standard",
        description: "Format standard 4:3",
        ratio: "4:3",
        enabled: true,
        order: 4,
    },
} as const satisfies AspectRatiosConfig

// Validate at startup - will throw if invalid
aspectRatiosConfigSchema.parse(ASPECT_RATIOS_CONFIG)

export { ASPECT_RATIOS_CONFIG }

// Derived types
export type AspectRatioId = keyof typeof ASPECT_RATIOS_CONFIG
export const ASPECT_RATIO_IDS = Object.keys(ASPECT_RATIOS_CONFIG) as AspectRatioId[]

// Helper to get enabled aspect ratios
export const getEnabledAspectRatios = () => {
    return Object.values(ASPECT_RATIOS_CONFIG)
        .filter(a => a.enabled)
        .sort((a, b) => a.order - b.order)
}

// Helper to get an aspect ratio by ID
export const getAspectRatioById = (id: AspectRatioId) => {
    return ASPECT_RATIOS_CONFIG[id]
}

// Helper to get ratio string (e.g., "16:9") by ID
export const getAspectRatioValue = (id: AspectRatioId): string => {
    return ASPECT_RATIOS_CONFIG[id].ratio
}

// Helper to find aspect ratio ID by ratio value
export const getAspectRatioIdByValue = (ratio: string): AspectRatioId | undefined => {
    const entry = Object.entries(ASPECT_RATIOS_CONFIG).find(([, config]) => config.ratio === ratio)
    return entry?.[0] as AspectRatioId | undefined
}

const parseRatioToNumber = (ratio: string): number => {
    const [width, height] = ratio.split(":").map(Number)
    if (!width || !height) return 1
    return width / height
}

// Helper to find optimal aspect ratio based on image dimensions
export const findOptimalAspectRatio = (width: number, height: number): AspectRatioId => {
    if (width <= 0 || height <= 0) {
        return "landscape"
    }

    const imageRatio = width / height
    const enabledRatios = getEnabledAspectRatios()

    let closestId: AspectRatioId = enabledRatios[0]?.id as AspectRatioId ?? "landscape"
    let smallestDiff = Infinity

    for (const config of enabledRatios) {
        const configRatio = parseRatioToNumber(config.ratio)
        const diff = Math.abs(imageRatio - configRatio)

        if (diff < smallestDiff) {
            smallestDiff = diff
            closestId = config.id as AspectRatioId
        }
    }

    return closestId
}
