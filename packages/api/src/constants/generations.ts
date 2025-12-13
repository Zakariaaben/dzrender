import { z } from "zod";

// --- Generation Types ---
export const GENERATION_TYPES = {
    PLAN_2D_TO_3D: "plan_2d_to_3d",
    FACADE_RENDER: "facade_render",
    INTERIOR_ISO: "interior_iso",
    EXTERIOR_RENDER: "exterior_render",
    CUSTOM: "custom",
    SOURCE_IMAGE: "source_image",
} as const;

export type GenerationType = (typeof GENERATION_TYPES)[keyof typeof GENERATION_TYPES];

export const GENERATION_TYPE_LABELS: Record<GenerationType, string> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: "Plan 2D → 3D",
    [GENERATION_TYPES.FACADE_RENDER]: "Réhabilitation Façade",
    [GENERATION_TYPES.INTERIOR_ISO]: "Intérieur Isométrique",
    [GENERATION_TYPES.EXTERIOR_RENDER]: "Rendu Extérieur",
    [GENERATION_TYPES.CUSTOM]: "Personnalisé",
    [GENERATION_TYPES.SOURCE_IMAGE]: "Image Source",
};

export const GENERATION_TYPE_DESCRIPTIONS: Record<GenerationType, string> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: "Transformez un plan de masse en élévation 3D.",
    [GENERATION_TYPES.FACADE_RENDER]: "Modernisez ou changez le style d'une façade.",
    [GENERATION_TYPES.INTERIOR_ISO]: "Vue écorchée pour l'agencement.",
    [GENERATION_TYPES.EXTERIOR_RENDER]: "Visualisation réaliste d'environnement.",
    [GENERATION_TYPES.CUSTOM]: "Décrivez librement ce que vous souhaitez générer.",
    [GENERATION_TYPES.SOURCE_IMAGE]: "Image originale importée.",
};

// Icon names for UI (lucide-react)
export const GENERATION_TYPE_ICONS: Record<GenerationType, string> = {
    [GENERATION_TYPES.PLAN_2D_TO_3D]: "Layers",
    [GENERATION_TYPES.FACADE_RENDER]: "Home",
    [GENERATION_TYPES.INTERIOR_ISO]: "Box",
    [GENERATION_TYPES.EXTERIOR_RENDER]: "Maximize",
    [GENERATION_TYPES.CUSTOM]: "Sparkles",
    [GENERATION_TYPES.SOURCE_IMAGE]: "Image",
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
// New pricing model: base cost + resolution + prompt length
export const BASE_GENERATION_COST = 1; // Base cost for any generation
export const RESOLUTION_4K_COST = 1; // Additional cost for 4K resolution
export const PROMPT_COST_PER_100_CHARS = 1; // +1 credit per 100 characters

// --- Helper Functions ---
/**
 * Calculate the cost based on prompt length
 * 0-99 chars = +0, 100-199 = +1, 200-299 = +2, etc.
 * @param promptLength - The length of the user prompt in characters
 * @returns The additional cost in credits
 */
export function calculatePromptCost(promptLength: number): number {
    return Math.floor(promptLength / 100) * PROMPT_COST_PER_100_CHARS;
}

/**
 * Calculate the total cost for a generation based on resolution and prompt length
 * Formula: 1 (base) + resolution (0 or 1) + floor(promptLength / 100)
 * @param resolution - The resolution (2K or 4K)
 * @param promptLength - The length of the user prompt in characters
 * @returns The total cost in credits
 */
export function calculateGenerationCost(resolution: Resolution, promptLength: number): number {
    const resolutionCost = resolution === RESOLUTIONS["4K"] ? RESOLUTION_4K_COST : 0;
    const promptCost = calculatePromptCost(promptLength);
    return BASE_GENERATION_COST + resolutionCost + promptCost;
}

// --- Zod Schemas (for API validation) ---
export const generationTypeSchema = z.enum([
    GENERATION_TYPES.PLAN_2D_TO_3D,
    GENERATION_TYPES.FACADE_RENDER,
    GENERATION_TYPES.INTERIOR_ISO,
    GENERATION_TYPES.EXTERIOR_RENDER,
    GENERATION_TYPES.CUSTOM,
    GENERATION_TYPES.SOURCE_IMAGE,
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

// Schema for image input
export const generationImageInputSchema = z.object({
    imageUrl: z.string().url("L'URL de l'image est invalide"),
    role: z.enum(["source", "additional"]),
    description: z.string().optional(),
});

export type GenerationImageInput = z.infer<typeof generationImageInputSchema>;

// Schema for preset input
export const generationPresetInputSchema = z.object({
    category: z.enum(["style", "lighting", "season", "weather", "material"]),
    value: z.string().min(1, "La valeur du preset est requise"),
});

export type GenerationPresetInput = z.infer<typeof generationPresetInputSchema>;

// Schema for creating a generation (normalized)
export const createGenerationSchema = z.object({
    type: generationTypeSchema,
    resolution: resolutionSchema,
    aspectRatio: aspectRatioSchema,
    projectId: z.string().optional(),
    parentId: z.string().optional(),
    // Normalized inputs
    images: z.array(generationImageInputSchema).min(1, "Au moins une image source est requise"),
    presets: z.array(generationPresetInputSchema).optional(),
    prompt: z.string().optional(), // Now optional, presets can be enough
});

export type CreateGenerationInput = z.infer<typeof createGenerationSchema>;
