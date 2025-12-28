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
        systemPrompt: "ARCHITECTURAL STYLE: {value}",
        options: {
            moderne: {
                id: "moderne",
                label: "Moderne",
                promptValue: "Modern contemporary architecture - sharp clean geometric lines, floor-to-ceiling glazing, flat roofs with clean parapets, cantilevered volumes, seamless indoor-outdoor transitions, white rendered walls contrasting with dark window frames, floating staircases visible through glass, infinity edge details, Le Corbusier and Mies van der Rohe influence",
            },
            traditionnel: {
                id: "traditionnel",
                label: "Traditionnel",
                promptValue: "Traditional classical architecture - symmetrical facade composition, pitched clay tile or slate roofs with dormers, decorative cornices and moldings, multi-pane sash windows with shutters, brick or stone masonry with visible coursing, columned porticos, wrought iron balconies, formal landscaped gardens, Georgian or Colonial revival influence",
            },
            minimaliste: {
                id: "minimaliste",
                label: "Minimaliste",
                promptValue: "Minimalist architecture - extreme reduction to essential forms, monolithic volumes, hidden doors and seamless surfaces, recessed shadow gaps instead of visible frames, monochromatic material palette (white, concrete grey, or charcoal), absence of ornamentation, Tadao Ando and John Pawson influence, zen-like spatial purity",
            },
            industriel: {
                id: "industriel",
                label: "Industriel",
                promptValue: "Industrial architecture - exposed steel I-beams and trusses, raw concrete with formwork marks, Cor-ten weathered steel cladding, oversized factory-style black metal windows, visible ductwork and services as design features, polished concrete floors, brick warehouse aesthetic, loft conversion style",
            },
            mediterraneen: {
                id: "mediterraneen",
                label: "Méditerranéen",
                promptValue: "Mediterranean architecture - terracotta barrel tile roofs, thick white lime-washed stucco walls, deep-set windows with wooden shutters, arched doorways and colonnades, interior courtyards with fountains, bougainvillea climbing walls, blue accents on doors and trim, Santorini and Andalusian influence",
            },
            scandinave: {
                id: "scandinave",
                label: "Scandinave",
                promptValue: "Scandinavian Nordic architecture - warm natural timber cladding (cedar, larch), large windows maximizing daylight, gabled roofs with clean lines, black painted wood details, integration with natural landscape, hygge interior warmth visible through windows, Alvar Aalto influence, sustainable and cozy aesthetic",
            },
            art_deco: {
                id: "art_deco",
                label: "Art Déco",
                promptValue: "Art Deco architecture - bold geometric patterns and sunburst motifs, stepped ziggurat silhouettes, chrome and brass metalwork, fluted pilasters, luxurious materials (marble, lacquer, exotic woods), dramatic vertical emphasis, ornate entry portals, Chrysler Building influence, glamorous 1920s-30s aesthetic",
            },
            contemporain: {
                id: "contemporain",
                label: "Contemporain",
                promptValue: "Contemporary architecture - bold mixed materials (timber, glass, metal, concrete), dynamic asymmetric compositions, sustainable green features visible (solar panels, green walls), large sliding glass walls, rooftop terraces, dramatic cantilevers, current architectural trends from ArchDaily and Dezeen, Instagram-worthy design details",
            },
        },
        enabled: true,
        order: 1,
    },
    lighting: {
        id: "lighting",
        label: "Éclairage",
        icon: "Sun",
        systemPrompt: "LIGHTING ENVIRONMENT: {value}",
        options: {
            jour: {
                id: "jour",
                label: "Jour",
                promptValue: "Bright midday sunlight - high sun angle at 60-70 degrees, crisp defined shadows with sharp edges, deep blue clear sky, high color temperature (5500K daylight white), bright exposure showing material colors accurately, minimal atmospheric haze, strong contrast between lit and shadow areas",
            },
            crepuscule: {
                id: "crepuscule",
                label: "Crépuscule",
                promptValue: "Twilight blue hour - sun below horizon, deep saturated blue sky gradient fading to warm horizon glow, city lights beginning to twinkle, interior lights warmly glowing through windows creating inviting contrast, long exposure feel, romantic cinematic mood, 15-30 minutes after sunset ambiance",
            },
            nuit: {
                id: "nuit",
                label: "Nuit",
                promptValue: "Nighttime architectural photography - dark sky with visible stars or city glow, dramatic artificial lighting design, warm interior lights flooding out, architectural accent lighting highlighting facade features, pool lights creating underwater glow, landscape uplighting on trees, high contrast noir aesthetic",
            },
            aube: {
                id: "aube",
                label: "Aube",
                promptValue: "Dawn early morning light - soft pink and pale blue sky gradient, low sun angle creating long gentle shadows, misty atmospheric perspective, dew on surfaces catching light, birds in flight, world awakening mood, fresh clean air feeling, delicate pastel color palette",
            },
            golden_hour: {
                id: "golden_hour",
                label: "Golden Hour",
                promptValue: "Golden hour magic light - warm amber sunlight at 15-20 degree angle, long dramatic shadows, rich orange and gold sky, sun flare and lens effects, surfaces glowing with warm light, highest quality architectural photography lighting, cinematic blockbuster feeling, most flattering natural light",
            },
        },
        enabled: true,
        order: 2,
    },
    season: {
        id: "season",
        label: "Saison",
        icon: "Leaf",
        systemPrompt: "SEASONAL SETTING: {value}",
        options: {
            ete: {
                id: "ete",
                label: "Été",
                promptValue: "Summer peak season - lush deep green mature foliage, vibrant flowering plants (lavender, roses, hydrangeas), intense blue skies with white cumulus clouds, people enjoying outdoor spaces, pool with swimmers, BBQ smoke rising, long warm evenings, vacation lifestyle mood",
            },
            automne: {
                id: "automne",
                label: "Automne",
                promptValue: "Autumn fall season - spectacular orange, red, and golden foliage on deciduous trees, fallen leaves scattered on ground and lawns, warm amber afternoon light, harvest decorations (pumpkins, mums), cozy smoke from chimney, wool blankets on outdoor furniture, melancholic beautiful mood",
            },
            hiver: {
                id: "hiver",
                label: "Hiver",
                promptValue: "Winter season - bare tree branches creating graphic silhouettes, fresh white snow covering roofs and ground, frost on windows, icicles hanging from eaves, warm golden light glowing from interior, footprints in snow, evergreen trees with snow, cozy cabin feeling, holiday mood",
            },
            printemps: {
                id: "printemps",
                label: "Printemps",
                promptValue: "Spring season - cherry blossoms and magnolia in bloom, fresh bright green new leaves emerging, tulips and daffodils in gardens, April showers leaving wet surfaces with reflections, birds nesting, renewal and rebirth mood, optimistic fresh feeling, pastel color accents",
            },
        },
        enabled: true,
        order: 3,
    },
    weather: {
        id: "weather",
        label: "Météo",
        icon: "Cloud",
        systemPrompt: "WEATHER CONDITIONS: {value}",
        options: {
            ensoleille: {
                id: "ensoleille",
                label: "Ensoleillé",
                promptValue: "Clear sunny weather - cloudless deep blue sky, bright direct sunlight, crisp sharp shadows, high visibility to distant horizon, dry surfaces, vibrant saturated colors, optimistic cheerful mood, perfect weather feeling",
            },
            nuageux: {
                id: "nuageux",
                label: "Nuageux",
                promptValue: "Overcast diffused lighting - thick cloud layer acting as giant softbox, no harsh shadows, even illumination ideal for showing materials and colors accurately, moody grey sky with cloud texture, soft romantic light, architectural photography preferred conditions",
            },
            pluvieux: {
                id: "pluvieux",
                label: "Pluvieux",
                promptValue: "Rainy wet weather - glistening wet surfaces with mirror reflections, raindrops visible in air, puddles reflecting building and sky, dark dramatic storm clouds, umbrellas and rain gear, moody atmospheric noir feeling, fresh clean air, dramatic cinematic weather",
            },
            neigeux: {
                id: "neigeux",
                label: "Neigeux",
                promptValue: "Snowy winter weather - active snowfall with visible flakes, snow accumulating on horizontal surfaces, footprints in fresh powder, muffled quiet atmosphere, warm interior lights contrasting cold exterior, Christmas card aesthetic, magical winter wonderland mood",
            },
            brumeux: {
                id: "brumeux",
                label: "Brumeux",
                promptValue: "Foggy misty atmosphere - mysterious reduced visibility, building emerging from mist, atmospheric depth layering, soft diffused light, no visible horizon, ethereal dreamlike quality, horror movie or romantic mood depending on lighting, volumetric fog effects",
            },
        },
        enabled: true,
        order: 4,
    },
    material: {
        id: "material",
        label: "Matériau dominant",
        icon: "Layers",
        systemPrompt: "DOMINANT MATERIAL: {value}",
        options: {
            bois: {
                id: "bois",
                label: "Bois",
                promptValue: "Natural timber construction - warm honey-toned cedar or oak cladding with visible wood grain texture, timber frame post-and-beam structure, wooden deck terraces, aged patina showing natural weathering, sustainable forestry aesthetic, Japanese or Scandinavian wood architecture influence, cozy organic warmth",
            },
            beton: {
                id: "beton",
                label: "Béton",
                promptValue: "Exposed concrete brutalism - board-formed concrete showing wood plank texture imprints, béton brut raw concrete aesthetic, massive sculptural volumes, precise geometric formwork, Tadao Ando smooth concrete or Le Corbusier rough texture, dramatic shadow play on concrete surfaces, honest material expression",
            },
            verre: {
                id: "verre",
                label: "Verre",
                promptValue: "Glass curtain wall architecture - floor-to-ceiling structural glazing, frameless glass corners, reflections of sky and surroundings on facade, transparency showing interior life, minimal mullions, spider glass fittings, Philip Johnson Glass House influence, dematerialized architecture",
            },
            pierre: {
                id: "pierre",
                label: "Pierre",
                promptValue: "Natural stone masonry - solid limestone or granite blocks with visible joints, rusticated base courses, dry-stack or mortar joints, massive fortress-like presence, quarry-cut texture, local vernacular stone, Peter Zumthor material honesty, timeless monumental quality",
            },
            brique: {
                id: "brique",
                label: "Brique",
                promptValue: "Brick masonry architecture - rich terracotta red or cream brick with decorative bond patterns (Flemish, herringbone), visible mortar joints, corbelled details, brick arches, contemporary brick parametric patterns, Eladio Dieste structural brick, warm earthy material palette",
            },
            metal: {
                id: "metal",
                label: "Métal",
                promptValue: "Metal clad architecture - standing seam zinc or copper cladding with weathered verdigris patina, Cor-ten rust-orange weathering steel, perforated aluminum screens, reflective stainless steel accents, industrial high-tech aesthetic, Renzo Piano or Gehry metalwork influence",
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
