import {
    presetsConfigSchema,
    type PresetsConfig,
} from "../schemas/presets"

/**
 * Presets Configuration
 * 
 * This is the single source of truth for all preset categories and their options.
 * Adding a new category: add a new entry to this object.
 * Adding a new option: add to the options object of the category.
 */
const PRESETS_CONFIG = {
    style: {
        id: "style",
        label: "Style architectural",
        icon: "Palette",
        systemPrompt: "Apply the following architectural style to the design: {value}. Ensure all visual elements reflect this style consistently.",
        options: {
            moderne: {
                id: "moderne",
                label: "Moderne",
                promptValue: "modern contemporary architecture with clean lines, minimalist aesthetic, large windows, and open spaces",
            },
            traditionnel: {
                id: "traditionnel",
                label: "Traditionnel",
                promptValue: "traditional architecture with classic proportions, ornate details, pitched roofs, and historical references",
            },
            minimaliste: {
                id: "minimaliste",
                label: "Minimaliste",
                promptValue: "minimalist architecture with extreme simplicity, monochromatic palette, essential forms only",
            },
            industriel: {
                id: "industriel",
                label: "Industriel",
                promptValue: "industrial style with exposed structural elements, raw materials, metal and concrete finishes",
            },
            mediterraneen: {
                id: "mediterraneen",
                label: "Méditerranéen",
                promptValue: "Mediterranean architecture with terracotta roofs, white stucco walls, arched openings, and courtyards",
            },
            scandinave: {
                id: "scandinave",
                label: "Scandinave",
                promptValue: "Scandinavian design with natural wood, light colors, functional simplicity, and cozy atmosphere",
            },
            art_deco: {
                id: "art_deco",
                label: "Art Déco",
                promptValue: "Art Deco style with geometric patterns, bold colors, luxurious materials, and ornamental details",
            },
            contemporain: {
                id: "contemporain",
                label: "Contemporain",
                promptValue: "contemporary architecture blending modern techniques with current design trends",
            },
        },
        enabled: true,
        order: 1,
    },
    lighting: {
        id: "lighting",
        label: "Éclairage",
        icon: "Sun",
        systemPrompt: "Set the lighting conditions to: {value}. Adjust shadows, reflections, and ambient light accordingly.",
        options: {
            jour: {
                id: "jour",
                label: "Jour",
                promptValue: "bright daylight with clear sky, natural sunlight casting defined shadows",
            },
            crepuscule: {
                id: "crepuscule",
                label: "Crépuscule",
                promptValue: "twilight atmosphere with warm orange and purple sky, soft transitional lighting",
            },
            nuit: {
                id: "nuit",
                label: "Nuit",
                promptValue: "nighttime scene with artificial lighting, interior lights glowing, dramatic contrast",
            },
            aube: {
                id: "aube",
                label: "Aube",
                promptValue: "early morning dawn light with soft pink and blue hues, gentle awakening atmosphere",
            },
            golden_hour: {
                id: "golden_hour",
                label: "Golden Hour",
                promptValue: "golden hour lighting with warm amber tones, long soft shadows, magical atmosphere",
            },
        },
        enabled: true,
        order: 2,
    },
    season: {
        id: "season",
        label: "Saison",
        icon: "Leaf",
        systemPrompt: "Set the seasonal context to: {value}. Adjust vegetation, lighting quality, and atmospheric conditions.",
        options: {
            ete: {
                id: "ete",
                label: "Été",
                promptValue: "summer season with lush green vegetation, bright sunlight, blue skies, vibrant colors",
            },
            automne: {
                id: "automne",
                label: "Automne",
                promptValue: "autumn season with orange and red foliage, warm golden light, falling leaves",
            },
            hiver: {
                id: "hiver",
                label: "Hiver",
                promptValue: "winter season with bare trees, possible snow, cold blue light, crisp atmosphere",
            },
            printemps: {
                id: "printemps",
                label: "Printemps",
                promptValue: "spring season with blooming flowers, fresh green leaves, soft pleasant light",
            },
        },
        enabled: true,
        order: 3,
    },
    weather: {
        id: "weather",
        label: "Météo",
        icon: "Cloud",
        systemPrompt: "Apply the following weather conditions: {value}. Adjust sky, lighting, and surface reflections.",
        options: {
            ensoleille: {
                id: "ensoleille",
                label: "Ensoleillé",
                promptValue: "sunny clear weather with bright direct sunlight, sharp shadows, blue sky",
            },
            nuageux: {
                id: "nuageux",
                label: "Nuageux",
                promptValue: "overcast cloudy sky with soft diffused light, no harsh shadows, even illumination",
            },
            pluvieux: {
                id: "pluvieux",
                label: "Pluvieux",
                promptValue: "rainy weather with wet surfaces, reflections on ground, grey sky, raindrops",
            },
            neigeux: {
                id: "neigeux",
                label: "Neigeux",
                promptValue: "snowy weather with snow-covered surfaces, soft white light, winter atmosphere",
            },
            brumeux: {
                id: "brumeux",
                label: "Brumeux",
                promptValue: "foggy misty atmosphere with reduced visibility, mysterious mood, soft edges",
            },
        },
        enabled: true,
        order: 4,
    },
    material: {
        id: "material",
        label: "Matériau dominant",
        icon: "Layers",
        systemPrompt: "Feature the following as the dominant building material: {value}. Show its texture and characteristics prominently.",
        options: {
            bois: {
                id: "bois",
                label: "Bois",
                promptValue: "natural wood as primary material with visible grain, warm tones, timber construction",
            },
            beton: {
                id: "beton",
                label: "Béton",
                promptValue: "exposed concrete as primary material, brutalist aesthetic, raw textured surfaces",
            },
            verre: {
                id: "verre",
                label: "Verre",
                promptValue: "glass as dominant element, transparent facades, reflections, modern curtain walls",
            },
            pierre: {
                id: "pierre",
                label: "Pierre",
                promptValue: "natural stone as primary material, solid massive appearance, traditional craftsmanship",
            },
            brique: {
                id: "brique",
                label: "Brique",
                promptValue: "brick as primary material, warm earthy tones, textured patterns, traditional or modern use",
            },
            metal: {
                id: "metal",
                label: "Métal",
                promptValue: "metal cladding as primary material, industrial aesthetic, reflective or matte finishes",
            },
        },
        enabled: true,
        order: 5,
    },
} as const satisfies PresetsConfig

// Validate at startup - will throw if invalid
presetsConfigSchema.parse(PRESETS_CONFIG)

export { PRESETS_CONFIG }

export type PresetCategoryId = keyof typeof PRESETS_CONFIG
export const PRESET_CATEGORY_IDS = Object.keys(PRESETS_CONFIG) as PresetCategoryId[]

export type StyleOptionId = keyof typeof PRESETS_CONFIG.style.options
export type LightingOptionId = keyof typeof PRESETS_CONFIG.lighting.options
export type SeasonOptionId = keyof typeof PRESETS_CONFIG.season.options
export type WeatherOptionId = keyof typeof PRESETS_CONFIG.weather.options
export type MaterialOptionId = keyof typeof PRESETS_CONFIG.material.options

export type PresetOptionIdMap = {
    style: StyleOptionId
    lighting: LightingOptionId
    season: SeasonOptionId
    weather: WeatherOptionId
    material: MaterialOptionId
}

export type PresetOptionId = PresetOptionIdMap[PresetCategoryId]

export type PresetOptionIdsFor<T extends PresetCategoryId> = PresetOptionIdMap[T]

export const STYLE_OPTION_IDS = Object.keys(PRESETS_CONFIG.style.options) as StyleOptionId[]
export const LIGHTING_OPTION_IDS = Object.keys(PRESETS_CONFIG.lighting.options) as LightingOptionId[]
export const SEASON_OPTION_IDS = Object.keys(PRESETS_CONFIG.season.options) as SeasonOptionId[]
export const WEATHER_OPTION_IDS = Object.keys(PRESETS_CONFIG.weather.options) as WeatherOptionId[]
export const MATERIAL_OPTION_IDS = Object.keys(PRESETS_CONFIG.material.options) as MaterialOptionId[]

export const PRESET_OPTION_IDS_BY_CATEGORY = {
    style: STYLE_OPTION_IDS,
    lighting: LIGHTING_OPTION_IDS,
    season: SEASON_OPTION_IDS,
    weather: WEATHER_OPTION_IDS,
    material: MATERIAL_OPTION_IDS,
} as const

export const getEnabledPresetCategories = () => {
    return Object.values(PRESETS_CONFIG)
        .filter(p => p.enabled)
        .sort((a, b) => a.order - b.order)
}

export const getPresetCategoryById = (id: PresetCategoryId) => {
    return PRESETS_CONFIG[id]
}

export const getPresetOptions = (categoryId: PresetCategoryId) => {
    const category = PRESETS_CONFIG[categoryId]
    return Object.values(category.options)
}

export const getOptionPromptValue = (
    categoryId: PresetCategoryId,
    optionId: PresetOptionId
): string | null => {
    const category = PRESETS_CONFIG[categoryId]
    const options = category.options as Record<string, { promptValue: string }>
    const option = options[optionId]
    return option?.promptValue ?? null
}

export const buildPresetPrompt = (
    presets: Array<{ category: PresetCategoryId; optionId: PresetOptionId }>
): string => {
    return presets
        .map(({ category, optionId }) => {
            const categoryConfig = PRESETS_CONFIG[category]
            const promptValue = getOptionPromptValue(category, optionId)
            if (!promptValue) return null
            return categoryConfig.systemPrompt.replace("{value}", promptValue)
        })
        .filter(Boolean)
        .join("\n\n")
}
