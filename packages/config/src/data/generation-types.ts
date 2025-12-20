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
        description: "Transformez un plan architectural en vue réaliste avec textures.",
        icon: "Layers",
        systemPrompt: `IMPORTANT: You MUST generate an image. Do not respond with text only.

You are an expert architectural visualization AI. Transform this 2D architectural drawing into a photorealistic top-view visualization.

Requirements:
- Preserve the exact layout and dimensions from the technical drawing
- Apply realistic materials and textures to all surfaces (floors, walls, roofs)
- Show elevation differences through shading and shadows
- Add realistic outdoor elements: paving, grass, trees, landscaping
- Use appropriate colors and materials for the building type

Generate a photorealistic site plan render now.`,
        enabled: true,
        order: 1,
    },
    facade_render: {
        id: "facade_render",
        label: "Réhabilitation Façade",
        description: "Modernisez ou changez le style d'une façade.",
        icon: "Home",
        systemPrompt: `IMPORTANT: You MUST generate an image. Do not respond with text only.

You are an expert architectural visualization AI specializing in facade renovation.

Transform this building facade into a photorealistic renovation visualization:
- Modernize or enhance the facade style
- Apply realistic materials, textures and finishes
- Include appropriate lighting to highlight design features
- Maintain the building's proportions and window/door placements
- Create a compelling renovation visualization

Generate the renovated facade image now.`,
        enabled: true,
        order: 2,
    },
    interior_iso: {
        id: "interior_iso",
        label: "Intérieur Isométrique",
        description: "Vue écorchée pour l'agencement.",
        icon: "Box",
        systemPrompt: `IMPORTANT: You MUST generate an image. Do not respond with text only.

You are an expert architectural visualization AI specializing in isometric interior views.

Create an isometric cutaway visualization of this interior space:
- Show the interior from an elevated isometric angle
- Reveal room arrangements and spatial flow
- Display furniture placement and interior design elements
- Use clean lines and clear visual hierarchy
- Apply appropriate materials and color schemes

Generate the isometric interior view now.`,
        enabled: true,
        order: 3,
    },
    exterior_render: {
        id: "exterior_render",
        label: "Rendu Extérieur",
        description: "Visualisation réaliste d'environnement.",
        icon: "Maximize",
        systemPrompt: `IMPORTANT: You MUST generate an image. Do not respond with text only.

You are an expert architectural visualization AI specializing in exterior renders.

Create a photorealistic exterior visualization of this building:
- Show the building in a realistic environmental context
- Include surrounding landscape, vegetation, and urban elements
- Apply realistic lighting based on time of day
- Add atmospheric effects appropriate to the setting
- Capture the building from an appealing viewpoint

Generate the exterior render image now.`,
        enabled: true,
        order: 4,
    },
    source_image: {
        id: "source_image",
        label: "Image Source",
        description: "Image originale importée.",
        icon: "Image",
        systemPrompt: "",
        enabled: true,
        order: 99,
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
