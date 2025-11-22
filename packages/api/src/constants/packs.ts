import { z } from "zod";

// Pack tags for marketing and promotions
export const PACK_TAGS = {
    SPECIAL: "Spécial",
    PROMOTION: "Promotion",
    POPULAR: "Populaire",
    NEW: "Nouveau",
    BEST_VALUE: "Meilleur rapport",
} as const;

export type PackTag = (typeof PACK_TAGS)[keyof typeof PACK_TAGS];

// Pack IDs as const for type safety
export const PACK_IDS = {
    DECOUVERTE: "decouverte",
    PROFESSIONNEL: "professionnel",
} as const;

export type PackId = (typeof PACK_IDS)[keyof typeof PACK_IDS];

// Pack definitions
export const PACKS = {
    [PACK_IDS.DECOUVERTE]: {
        id: PACK_IDS.DECOUVERTE,
        name: "5 Crédits",
        credits: 5,
        price: 400, // DA (Algerian Dinar)
        originalPrice: null, // Set to a number if there's a discount
        features: ["Idéal pour découvrir", "Sans expiration"],
        tag: null, // Can be PACK_TAGS.SPECIAL, PACK_TAGS.PROMOTION, etc.
        highlighted: false, // Whether to highlight this pack in the UI
    },
    [PACK_IDS.PROFESSIONNEL]: {
        id: PACK_IDS.PROFESSIONNEL,
        name: "40 Crédits",
        credits: 40,
        price: 2500, // DA
        originalPrice: 2800, // e.g., 3000 if discounted to 2500
        features: ["Idéal pour les professionnels", "Sans expiration"],
        tag: PACK_TAGS.BEST_VALUE, // Example: mark as best value
        highlighted: true, // Highlight in the UI
    },
} as const;

export type Pack = (typeof PACKS)[PackId];

// Zod schema for validation
export const packIdSchema = z.enum([PACK_IDS.DECOUVERTE, PACK_IDS.PROFESSIONNEL]);

// Helper function to get pack by ID with type safety
export function getPackById(packId: PackId): Pack {
    return PACKS[packId];
}

// Type-safe metadata for Chargily checkout
export const checkoutMetadataSchema = z.object({
    userId: z.string(),
    packId: packIdSchema,
    credits: z.number().int().positive(),
});

export type CheckoutMetadata = z.infer<typeof checkoutMetadataSchema>;
