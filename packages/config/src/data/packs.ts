import {
    packsConfigSchema,
    type PacksConfig,
} from "../schemas/packs"

/**
 * Packs Configuration
 * 
 * This is the single source of truth for all credit packs.
 * Adding a new pack: add a new entry to this object.
 */
const PACKS_CONFIG = {
    decouverte: {
        id: "decouverte",
        name: "5 Crédits",
        credits: 5,
        price: 400,
        displayPrice: "400 DA",
        originalPrice: null,
        discount: null,
        features: ["Idéal pour découvrir", "Sans expiration"],
        tag: null,
        highlighted: false,
        enabled: true,
        order: 1,
    },
    professionnel: {
        id: "professionnel",
        name: "40 Crédits",
        credits: 40,
        price: 2500,
        displayPrice: "2 500 DA",
        originalPrice: 2800,
        discount: 0.11, // ~11% discount
        features: ["Idéal pour les professionnels", "Sans expiration"],
        tag: "Meilleur rapport",
        highlighted: true,
        enabled: true,
        order: 2,
    },
} as const satisfies PacksConfig

// Validate at startup - will throw if invalid
packsConfigSchema.parse(PACKS_CONFIG)

export { PACKS_CONFIG }

// Derived types
export type PackId = keyof typeof PACKS_CONFIG
export const PACK_IDS = Object.keys(PACKS_CONFIG) as PackId[]

// Helper to get enabled packs
export const getEnabledPacks = () => {
    return Object.values(PACKS_CONFIG)
        .filter(p => p.enabled)
        .sort((a, b) => a.order - b.order)
}

// Helper to get a pack by ID
export const getPackById = (id: PackId) => {
    return PACKS_CONFIG[id]
}

// Helper to calculate savings for a pack
export const getPackSavings = (id: PackId): number | null => {
    const pack = PACKS_CONFIG[id]
    if (pack.originalPrice === null) return null
    return Math.round(((pack.originalPrice - pack.price) / pack.originalPrice) * 100)
}
