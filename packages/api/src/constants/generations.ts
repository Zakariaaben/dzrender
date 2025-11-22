import { z } from "zod";

// --- Generation Types ---
export const GENERATION_TYPES = {
    PLAN_2D_TO_3D: "plan_2d_to_3d",
    FACADE_RENDER: "facade_render",
    INTERIOR_ISO: "interior_iso",
    EXTERIOR_RENDER: "exterior_render",
} as const;

export type GenerationType = (typeof GENERATION_TYPES)[keyof typeof GENERATION_TYPES];

export const GENERATION_TYPE_LABELS: Record<GenerationType, string> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: "Plan 2D → 3D",
    [GENERATION_TYPES.FACADE_RENDER]: "Réhabilitation Façade",
    [GENERATION_TYPES.INTERIOR_ISO]: "Intérieur Isométrique",
    [GENERATION_TYPES.EXTERIOR_RENDER]: "Rendu Extérieur",
};

export const GENERATION_TYPE_DESCRIPTIONS: Record<GenerationType, string> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: "Transformez un plan de masse en élévation 3D.",
    [GENERATION_TYPES.FACADE_RENDER]: "Modernisez ou changez le style d'une façade.",
    [GENERATION_TYPES.INTERIOR_ISO]: "Vue écorchée pour l'agencement.",
    [GENERATION_TYPES.EXTERIOR_RENDER]: "Visualisation réaliste d'environnement.",
};

// Icon names for UI (lucide-react)
export const GENERATION_TYPE_ICONS: Record<GenerationType, string> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: "Layers",
    [GENERATION_TYPES.FACADE_RENDER]: "Home",
    [GENERATION_TYPES.INTERIOR_ISO]: "Box",
    [GENERATION_TYPES.EXTERIOR_RENDER]: "Maximize",
};

// --- Resolutions ---
export const RESOLUTIONS = {
    "2K": "2K",
    "4K": "4K",
} as const;

export type Resolution = (typeof RESOLUTIONS)[keyof typeof RESOLUTIONS];

export const RESOLUTION_LABELS: Record<Resolution, string> = {
    [RESOLUTIONS["2K"]]: "Standard (2K)",
    [RESOLUTIONS["4K"]]: "Haute Définition (4K)",
};

// --- Aspect Ratios (for UI only, doesn't affect price) ---
export const ASPECT_RATIOS = {
    SQUARE: "1:1",
    LANDSCAPE: "16:9",
    PORTRAIT: "9:16",
    STANDARD: "4:3",
} as const;

export type AspectRatio = (typeof ASPECT_RATIOS)[keyof typeof ASPECT_RATIOS];

// --- Pricing Configuration ---
// Base cost per generation type (in credits)
export const GENERATION_BASE_PRICES: Record<GenerationType, number> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: 1,
    [GENERATION_TYPES.FACADE_RENDER]: 1,
    [GENERATION_TYPES.INTERIOR_ISO]: 2,
    [GENERATION_TYPES.EXTERIOR_RENDER]: 2,
} as const;

// Additional cost per resolution (in credits)
export const RESOLUTION_PRICES: Record<Resolution, number> = {
    [RESOLUTIONS["2K"]]: 0, // Default, no additional cost
    [RESOLUTIONS["4K"]]: 1, // +1 credit
} as const;

// --- Helper Functions ---
/**
 * Calculate the total cost for a generation based on type and resolution
 * @param type - The generation type
 * @param resolution - The resolution (2K or 4K)
 * @returns The total cost in credits
 */
export function calculateGenerationCost(type: GenerationType, resolution: Resolution): number {
    const baseCost = GENERATION_BASE_PRICES[type];
    const resolutionCost = RESOLUTION_PRICES[resolution];

    if (baseCost === undefined) {
        throw new Error(`Invalid generation type: ${type}`);
    }

    return baseCost + resolutionCost;
}

// --- Zod Schemas (for API validation) ---
export const generationTypeSchema = z.enum([
    GENERATION_TYPES.PLAN_2D_TO_3D,
    GENERATION_TYPES.FACADE_RENDER,
    GENERATION_TYPES.INTERIOR_ISO,
    GENERATION_TYPES.EXTERIOR_RENDER,
]);

export const resolutionSchema = z.enum([
    RESOLUTIONS["2K"],
    RESOLUTIONS["4K"],
]);

export const aspectRatioSchema = z.enum([
    ASPECT_RATIOS.SQUARE,
    ASPECT_RATIOS.LANDSCAPE,
    ASPECT_RATIOS.PORTRAIT,
    ASPECT_RATIOS.STANDARD,
]);

// Schema for creating a generation
export const createGenerationSchema = z.object({
    type: generationTypeSchema,
    resolution: resolutionSchema,
    aspectRatio: aspectRatioSchema,
    prompt: z.string().min(1, "Le prompt est requis").max(1000, "Le prompt est trop long"),
    sourceImageUrl: z.url("L'URL de l'image source est invalide"),
    projectId: z.string().optional(),
});

export type CreateGenerationInput = z.infer<typeof createGenerationSchema>;
