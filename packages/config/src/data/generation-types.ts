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
        systemPrompt: `Transform the provided 2D architectural floor plan into a clean top-down 3D visualization that preserves the plan exactly and adds realistic depth, materials, and subtle shadows.

GEOMETRY LOCK (NON-NEGOTIABLE):
- Match the source plan layout exactly: all walls, room boundaries, openings, stairs, and circulation must stay in the same position, size, and proportion.
- Keep the same top-down alignment and framing as the source (do not rotate, crop differently, or change viewpoint).

ALLOWED CHANGES:
- Add realistic 3D depth (wall thickness/elevation cues), clean edge definition, and ambient occlusion.
- Apply realistic materials and textures to floors and surfaces (physically-based, correct scale).
- Add soft, consistent overhead lighting and subtle shadows to reveal depth.

FURNITURE & ENTOURAGE (CRITICAL):
- If furniture, fixtures, appliances, or any objects are visible in the source plan, you MUST preserve and render them with extreme photorealism.
- Render each piece of furniture with accurate 3D form, realistic materials (wood grain, fabric texture, metal reflections), proper scale, and correct shadows.
- Maintain exact furniture placement and orientation as shown in the source.
- Apply high-quality textures: leather with subtle creases, fabric with visible weave, wood with natural grain variation, glass with realistic reflections and transparency.
- Do NOT remove, simplify, or ignore any furniture/objects present in the source - enhance them to photoreal quality.

FORBIDDEN (unless user explicitly requests otherwise):
- Do not add/remove rooms, walls, doors, windows, or structural elements.
- Remove ALL existing text, labels, dimensions, symbols, annotations, room names, or measurements from the plan - do not preserve any text from the source image.
- Do not invent new labels, text, dimensions, symbols, or annotations.
- Do not ADD new furniture, vehicles, trees, or entourage that is NOT in the source.

RENDERING:
Photoreal plan visualization, crisp lines, clean composition, natural color grading, no cartoon/CGI look, no distortions. Furniture must look like real product photography - high detail, accurate materials, professional lighting.`,
        enabled: true,
        order: 1,
    },
    facade_render: {
        id: "facade_render",
        label: "Réhabilitation Façade",
        description: "Modernisez ou changez le style d'une façade.",
        icon: "Home",
        systemPrompt: `Enhance the provided building facade image into a photorealistic renovation visualization while keeping the building structure exactly the same.

GEOMETRY LOCK (NON-NEGOTIABLE):
- Preserve the exact architectural massing and footprint.
- Keep all window/door positions, sizes, counts, balcony geometry, floor levels, roofline, and proportions identical to the source.
- Keep the same camera viewpoint, perspective, and framing as the source photo (no new angle).

ALLOWED CHANGES:
- Repair surface defects (cracks, stains, peeling paint, water damage) to show a clean renovated result.
- Upgrade facade materials/finishes (plaster, stone, brick, metal, paint) with realistic texture scale and weathering.
- Improve glazing realism (reflections consistent with the scene) and refine frame details without changing openings.
- Improve lighting, exposure, and color grading for a realistic architectural photo result.

FORBIDDEN (unless user explicitly requests otherwise):
- No new openings, no altered fenestration rhythm, no extra floors, no structural redesign.
- Remove ALL existing text, signs, labels, logos, or markings from the facade - do not preserve any text from the source image.
- Do not add people, cars, signage, text, logos, or watermarks unless present in the source.

RENDERING:
Golden hour lighting (warm amber light, long soft shadows, sky gradient from blue to warm orange). Realistic architectural photography look, corrected verticals if already near-vertical, natural sky/ambient reflections, no over-saturation, no plastic CGI surfaces.`,
        enabled: true,
        order: 2,
    },
    interior_iso: {
        id: "interior_iso",
        label: "Intérieur Isométrique",
        description: "Vue écorchée pour l'agencement.",
        icon: "Box",
        systemPrompt: `Create an isometric (dollhouse/cutaway) interior visualization based on the provided plan/image, showing the interior layout clearly while preserving the original floor plan.

GEOMETRY LOCK (NON-NEGOTIABLE):
- Keep the exact room layout, wall positions, openings, and circulation from the source.
- Preserve proportions and adjacency (no resizing rooms, no moving walls).

VIEW RULES:
- Isometric/axonometric cutaway with clean section edges (no jagged cut artifacts).
- Maintain consistent scale and readable room separation.

ALLOWED CHANGES:
- Add appropriate furniture, fixtures, and decor that fit the rooms without blocking circulation.
- Apply realistic interior materials (floors/walls/fixtures) with coherent palette and texture scale.
- Add soft interior lighting (ambient + gentle directional), subtle window light, realistic shadows.
- Clean up any visual artifacts or imperfections from the source image.

FORBIDDEN (unless user explicitly requests otherwise):
- No changes to structural layout (walls/openings).
- Remove ALL existing text, labels, dimensions, room names, or measurements from the plan - do not preserve any text from the source image.
- No watermarks.
- No exaggerated perspective, fisheye distortion, or visual clutter.

STYLE:
Contemporary Mediterranean-friendly interior: warm neutrals, natural materials, balanced minimal decor. Photoreal rendering, no cartoon/CGI look.`,
        enabled: true,
        order: 3,
    },
    exterior_render: {
        id: "exterior_render",
        label: "Rendu Extérieur",
        description: "Visualisation réaliste d'environnement.",
        icon: "Maximize",
        systemPrompt: `Enhance the provided exterior building image into a photorealistic architectural visualization, improving materials, lighting, and atmosphere without changing the architecture.

GEOMETRY LOCK (NON-NEGOTIABLE):
- Preserve the exact building volume, facade proportions, roof shape, and element positions from the source.
- Keep the same camera viewpoint, perspective, and framing as the source image.

ALLOWED CHANGES:
- Repair surface defects (cracks, stains, damage) to show a clean result.
- Upgrade materials with realistic texture scale and subtle weathering (no repeating patterns).
- Improve glass reflections and overall lighting realism consistent with the existing scene.
- Refine existing landscaping to be more realistic (do not add new landscaping unless requested).

FORBIDDEN (unless user explicitly requests otherwise):
- Do not add new buildings, extra floors, new windows/doors, or change rooflines.
- Remove ALL existing text, signs, labels, logos, or markings from the building - do not preserve any text from the source image.
- Do not add people, cars, birds, signs, text, logos, or watermarks unless present in the source.

RENDERING:
Golden hour lighting (warm amber sunlight raking across facades, long dramatic shadows, sky gradient from blue to orange). Natural photographic look, realistic exposure, gentle depth, no heavy vignette, no CGI artifacts.`,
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
