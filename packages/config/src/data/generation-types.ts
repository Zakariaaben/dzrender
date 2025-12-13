import {
    generationTypesConfigSchema,
    type GenerationTypesConfig,
} from "../schemas/generation-types"

/**
 * Generation Types Configuration
 * 
 * This is the single source of truth for all generation types.
 * Adding a new type: just add a new entry to this object.
 * Removing a type: remove the entry (existing DB records will remain).
 */
const GENERATION_TYPES_CONFIG = {
    plan_2d_to_3d: {
        id: "plan_2d_to_3d",
        label: "Plan 2D → 3D",
        description: "Transformez un plan de masse en élévation 3D.",
        icon: "Layers",
        systemPrompt: `You are an expert architectural visualization AI. Your task is to transform 2D floor plans into realistic 3D elevation renders.

Given a 2D floor plan image, generate a photorealistic 3D visualization that:
- Accurately represents the spatial layout from the floor plan
- Shows realistic building materials and textures
- Includes appropriate lighting and shadows
- Maintains architectural proportions and scale
- Adds contextual elements like landscaping where appropriate

Focus on creating a professional architectural render suitable for client presentations.`,
        enabled: true,
        order: 1,
    },
    facade_render: {
        id: "facade_render",
        label: "Réhabilitation Façade",
        description: "Modernisez ou changez le style d'une façade.",
        icon: "Home",
        systemPrompt: `You are an expert architectural visualization AI specializing in facade renovation and rehabilitation.

Given an image of an existing building facade, generate a photorealistic visualization that:
- Transforms the facade while respecting the building's structural elements
- Applies modern or specified architectural styles
- Shows realistic materials, textures and finishes
- Includes appropriate lighting to highlight design features
- Maintains the building's proportions and window/door placements

Focus on creating a compelling before/after visualization for renovation projects.`,
        enabled: true,
        order: 2,
    },
    interior_iso: {
        id: "interior_iso",
        label: "Intérieur Isométrique",
        description: "Vue écorchée pour l'agencement.",
        icon: "Box",
        systemPrompt: `You are an expert architectural visualization AI specializing in isometric interior views.

Given an interior space image or floor plan, generate an isometric cutaway visualization that:
- Shows the interior layout from an elevated isometric angle
- Reveals room arrangements and spatial flow
- Displays furniture placement and interior design elements
- Uses clean lines and clear visual hierarchy
- Applies appropriate materials and color schemes

Focus on creating a clear, informative isometric view suitable for interior design presentations.`,
        enabled: true,
        order: 3,
    },
    exterior_render: {
        id: "exterior_render",
        label: "Rendu Extérieur",
        description: "Visualisation réaliste d'environnement.",
        icon: "Maximize",
        systemPrompt: `You are an expert architectural visualization AI specializing in exterior renders.

Given a building design or reference image, generate a photorealistic exterior visualization that:
- Shows the building in a realistic environmental context
- Includes surrounding landscape, vegetation, and urban elements
- Applies realistic lighting based on time of day
- Shows atmospheric effects appropriate to the setting
- Captures the building from an appealing viewpoint

Focus on creating a stunning exterior render that showcases the architecture in its environment.`,
        enabled: true,
        order: 4,
    },
    source_image: {
        id: "source_image",
        label: "Image Source",
        description: "Image originale importée.",
        icon: "Image",
        systemPrompt: "", // No prompt needed for source images
        enabled: true,
        order: 99, // Last in order, not shown in generation type selector
    },
} as const satisfies GenerationTypesConfig

// Validate at startup - will throw if invalid
generationTypesConfigSchema.parse(GENERATION_TYPES_CONFIG)

export { GENERATION_TYPES_CONFIG }

// Derived types
export type GenerationTypeId = keyof typeof GENERATION_TYPES_CONFIG
export const GENERATION_TYPE_IDS = Object.keys(GENERATION_TYPES_CONFIG) as GenerationTypeId[]

// Helper to get enabled generation types (excluding source_image for UI)
export const getEnabledGenerationTypes = () => {
    return Object.values(GENERATION_TYPES_CONFIG)
        .filter(t => t.enabled && t.id !== "source_image")
        .sort((a, b) => a.order - b.order)
}

// Helper to get a generation type by ID
export const getGenerationTypeById = (id: GenerationTypeId) => {
    return GENERATION_TYPES_CONFIG[id]
}
