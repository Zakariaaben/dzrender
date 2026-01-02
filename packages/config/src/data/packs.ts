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
        name: "20 Crédits",
        credits: 20,
        price: 500,
        displayPrice: "500 DA",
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
        name: "160 Crédits",
        credits: 160,
        price: 3200,
        displayPrice: "3 200 DA",
        originalPrice: 4000,
        discount: 0.25, // 25% more credits vs buying 6.4x decouverte
        features: ["Idéal pour les professionnels", "Sans expiration", "+25% de crédits bonus"],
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
