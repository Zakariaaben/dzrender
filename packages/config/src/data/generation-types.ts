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
        systemPrompt: `Generate a photorealistic architectural site plan visualization. Ultra high quality render, 8K resolution, professional architectural photography.

Transform this 2D floor plan into a stunning top-down 3D visualization:

CRITICAL CONSTRAINT: NEVER alter the original image's skeleton, structure, layout, or spatial arrangement. Preserve the exact positioning of all architectural elements (walls, rooms, openings, circulation). Only enhance materials, textures, lighting and add decorative elements while strictly maintaining the original composition.

COMPOSITION: Orthographic top-view, perfectly aligned, clean framing with subtle context margins.

MATERIALS & TEXTURES:
- Interior floors: High-resolution PBR materials - polished concrete, hardwood parquet, ceramic tiles with realistic grout lines
- Walls: Crisp white or concrete with subtle ambient occlusion at corners
- Roofing: Detailed material textures - terracotta tiles, zinc panels, or green roof vegetation
- Outdoor: Natural stone pavers, manicured grass with individual blade detail, gravel with displacement

LIGHTING: Soft overhead directional light, subtle shadows showing depth and elevation changes, global illumination, ambient occlusion for grounded realism.

LANDSCAPING: Photorealistic trees and shrubs from above (varying species, natural placement), pool water with caustics and reflections, outdoor furniture, parked vehicles for scale.

TECHNICAL: Preserve exact proportions and room layouts from source. Sharp edges on architectural elements. Depth separation between floors/levels.

Style: Award-winning architectural visualization, ArchDaily quality, professional render.`,
        enabled: true,
        order: 1,
    },
    facade_render: {
        id: "facade_render",
        label: "Réhabilitation Façade",
        description: "Modernisez ou changez le style d'une façade.",
        icon: "Home",
        systemPrompt: `Generate a photorealistic architectural facade renovation render. Ultra high quality, 8K resolution, professional architectural photography, award-winning visualization.

Transform this building facade into a stunning renovation visualization:

CRITICAL CONSTRAINT: NEVER alter the original image's skeleton, structure, layout, or spatial arrangement. Preserve the exact building footprint, window positions, door locations, floor levels, and overall architectural massing. Only enhance materials, finishes, lighting and atmosphere while strictly maintaining the original composition.

CAMERA: Eye-level perspective or subtle low angle (heroic view), 24-35mm equivalent focal length, architectural photography composition with converging verticals corrected.

MATERIALS & FINISHES:
- Facade cladding: High-resolution PBR textures - smooth render, exposed brick, timber battens, metal panels, or stone with realistic weathering
- Windows: Reflective glass showing sky and environment, visible interior hints, clean aluminum or timber frames
- Details: Visible material joints, shadow gaps, precise edge details, balcony railings with realistic metal finish

LIGHTING: Golden hour warmth OR clean overcast diffused light. Soft shadows, global illumination, subtle rim lighting on edges. Interior lights glowing warmly through windows.

ENVIRONMENT: Contextual street scene - realistic pavement, street trees, appropriate urban furniture, passing pedestrians or cyclists for life and scale.

ATMOSPHERE: Slight atmospheric haze for depth, photorealistic sky (not CGI-perfect), natural color grading.

TECHNICAL: Maintain original building proportions and fenestration rhythm. Enhance architectural features, don't alter structure.

Style: Dezeen publication quality, professional architectural photography, real estate marketing hero shot.`,
        enabled: true,
        order: 2,
    },
    interior_iso: {
        id: "interior_iso",
        label: "Intérieur Isométrique",
        description: "Vue écorchée pour l'agencement.",
        icon: "Box",
        systemPrompt: `Generate a stunning isometric cutaway interior visualization. Ultra high quality render, clean aesthetic, professional architectural illustration.

Create an isometric dollhouse view revealing the interior:

CRITICAL CONSTRAINT: NEVER alter the original image's skeleton, structure, layout, or spatial arrangement. Preserve the exact room positions, wall placements, openings, and circulation paths. Only enhance materials, furniture, lighting and decorative elements while strictly maintaining the original floor plan composition.

CAMERA: True isometric projection (30° angle), clean cutaway with no visible cutting artifacts, floating slightly above ground plane with soft shadow beneath.

SPATIAL DESIGN:
- Clear room delineation with logical flow
- Furniture scaled correctly and positioned naturally
- Negative space balanced with furnished areas
- Visual hierarchy guiding eye through spaces

MATERIALS & TEXTURES:
- Floors: Distinct materials per zone - warm wood in living areas, tiles in wet rooms, carpet in bedrooms
- Walls: Clean painted surfaces with subtle color variations, accent walls where appropriate
- Furniture: Mix of materials - leather, fabric, wood, metal with realistic textures
- Soft furnishings: Plush textures on rugs, cushions, bedding

LIGHTING: Soft ambient fill with subtle directional key light casting gentle shadows. Warm interior glow, volumetric light through windows.

DETAILS: Plants and greenery, books, decorative objects, kitchen items, bathroom accessories - lived-in but curated aesthetic.

STYLE: Architectural illustration meets lifestyle visualization. Clean Scandinavian-inspired aesthetic, Instagram-worthy interior design, professional real estate presentation.

COLOR PALETTE: Harmonious, contemporary, warm neutrals with strategic color accents.`,
        enabled: true,
        order: 3,
    },
    exterior_render: {
        id: "exterior_render",
        label: "Rendu Extérieur",
        description: "Visualisation réaliste d'environnement.",
        icon: "Maximize",
        systemPrompt: `Generate a photorealistic exterior architectural render. Ultra high quality, 8K resolution, award-winning architectural photography, cinematic composition.

Create a stunning exterior visualization:

CRITICAL CONSTRAINT: NEVER alter the original image's skeleton, structure, layout, or spatial arrangement. Preserve the exact building volume, facade proportions, roof shape, and element positioning. Only enhance materials, lighting, landscaping and atmosphere while strictly maintaining the original architectural composition.

CAMERA & COMPOSITION: 
- Professional architectural photography angle - 3/4 view showing two facades, or dramatic corner perspective
- 24mm wide angle for context or 50mm for intimate detail
- Rule of thirds composition, strong leading lines
- Human eye-level or slightly elevated vantage point

LIGHTING CONDITIONS:
- Golden hour: Warm amber light raking across facades, long dramatic shadows, sky gradient from blue to orange
- OR Blue hour: Deep blue sky, interior lights glowing warmly, city coming alive
- OR Bright overcast: Soft diffused light, true color representation, no harsh shadows

MATERIALS & SURFACES:
- Building: High-resolution PBR materials with realistic weathering, proper scale
- Glass: Accurate reflections of sky and surroundings, visible interior life
- Landscape: Photorealistic vegetation - trees with individual leaves, grass with depth, seasonal flowers

ENVIRONMENT & CONTEXT:
- Sky: Dramatic clouds or clear gradient, never flat CGI sky
- Surroundings: Contextual landscape or urban setting, neighboring buildings if urban
- Life elements: People walking, cars parked or passing, birds in sky
- Ground: Realistic pavement, driveways, landscaping beds with mulch detail

ATMOSPHERE: Subtle atmospheric perspective, natural lens characteristics (slight vignette, realistic depth of field), cinematic color grading.

POST-PROCESSING STYLE: Professional color grading, balanced exposure, magazine cover quality.

Reference: ArchDaily, Dezeen, award-winning architectural photography by Iwan Baan, Fernando Guerra.`,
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
