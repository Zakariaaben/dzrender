import { z } from "zod";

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
        name: "Découverte",
        credits: 5,
        price: 400, // DA (Algerian Dinar)
        features: ["5 générations", "Export standard"],
    },
    [PACK_IDS.PROFESSIONNEL]: {
        id: PACK_IDS.PROFESSIONNEL,
        name: "Professionnel",
        credits: 40,
        price: 2500, // DA
        features: ["40 générations", "Export HD", "Support prioritaire"],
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
    userId: z.string().uuid(),
    packId: packIdSchema,
    credits: z.number().int().positive(),
});

export type CheckoutMetadata = z.infer<typeof checkoutMetadataSchema>;
