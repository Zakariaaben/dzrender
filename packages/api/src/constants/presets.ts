import { z } from "zod";

// --- Preset Categories ---
export const PRESET_CATEGORIES = {
    STYLE: "style",
    LIGHTING: "lighting",
    SEASON: "season",
    WEATHER: "weather",
    MATERIAL: "material",
} as const;

export type PresetCategory = (typeof PRESET_CATEGORIES)[keyof typeof PRESET_CATEGORIES];

// --- Preset Definitions ---

// Style presets
export const STYLE_PRESETS = {
    MODERNE: "moderne",
    TRADITIONNEL: "traditionnel",
    MINIMALISTE: "minimaliste",
    INDUSTRIEL: "industriel",
    MEDITERRANEEN: "mediterraneen",
    SCANDINAVE: "scandinave",
    ART_DECO: "art_deco",
    CONTEMPORAIN: "contemporain",
} as const;

export type StylePreset = (typeof STYLE_PRESETS)[keyof typeof STYLE_PRESETS];

export const STYLE_PRESET_LABELS: Record<StylePreset, string> = {
    [STYLE_PRESETS.MODERNE]: "Moderne",
    [STYLE_PRESETS.TRADITIONNEL]: "Traditionnel",
    [STYLE_PRESETS.MINIMALISTE]: "Minimaliste",
    [STYLE_PRESETS.INDUSTRIEL]: "Industriel",
    [STYLE_PRESETS.MEDITERRANEEN]: "Méditerranéen",
    [STYLE_PRESETS.SCANDINAVE]: "Scandinave",
    [STYLE_PRESETS.ART_DECO]: "Art Déco",
    [STYLE_PRESETS.CONTEMPORAIN]: "Contemporain",
};

// Lighting presets
export const LIGHTING_PRESETS = {
    JOUR: "jour",
    CREPUSCULE: "crepuscule",
    NUIT: "nuit",
    AUBE: "aube",
    GOLDEN_HOUR: "golden_hour",
} as const;

export type LightingPreset = (typeof LIGHTING_PRESETS)[keyof typeof LIGHTING_PRESETS];

export const LIGHTING_PRESET_LABELS: Record<LightingPreset, string> = {
    [LIGHTING_PRESETS.JOUR]: "Jour",
    [LIGHTING_PRESETS.CREPUSCULE]: "Crépuscule",
    [LIGHTING_PRESETS.NUIT]: "Nuit",
    [LIGHTING_PRESETS.AUBE]: "Aube",
    [LIGHTING_PRESETS.GOLDEN_HOUR]: "Golden Hour",
};

// Season presets
export const SEASON_PRESETS = {
    ETE: "ete",
    AUTOMNE: "automne",
    HIVER: "hiver",
    PRINTEMPS: "printemps",
} as const;

export type SeasonPreset = (typeof SEASON_PRESETS)[keyof typeof SEASON_PRESETS];

export const SEASON_PRESET_LABELS: Record<SeasonPreset, string> = {
    [SEASON_PRESETS.ETE]: "Été",
    [SEASON_PRESETS.AUTOMNE]: "Automne",
    [SEASON_PRESETS.HIVER]: "Hiver",
    [SEASON_PRESETS.PRINTEMPS]: "Printemps",
};

// Weather presets
export const WEATHER_PRESETS = {
    ENSOLEILLE: "ensoleille",
    NUAGEUX: "nuageux",
    PLUVIEUX: "pluvieux",
    NEIGEUX: "neigeux",
    BRUMEUX: "brumeux",
} as const;

export type WeatherPreset = (typeof WEATHER_PRESETS)[keyof typeof WEATHER_PRESETS];

export const WEATHER_PRESET_LABELS: Record<WeatherPreset, string> = {
    [WEATHER_PRESETS.ENSOLEILLE]: "Ensoleillé",
    [WEATHER_PRESETS.NUAGEUX]: "Nuageux",
    [WEATHER_PRESETS.PLUVIEUX]: "Pluvieux",
    [WEATHER_PRESETS.NEIGEUX]: "Neigeux",
    [WEATHER_PRESETS.BRUMEUX]: "Brumeux",
};

// Material presets
export const MATERIAL_PRESETS = {
    BOIS: "bois",
    BETON: "beton",
    VERRE: "verre",
    PIERRE: "pierre",
    BRIQUE: "brique",
    METAL: "metal",
} as const;

export type MaterialPreset = (typeof MATERIAL_PRESETS)[keyof typeof MATERIAL_PRESETS];

export const MATERIAL_PRESET_LABELS: Record<MaterialPreset, string> = {
    [MATERIAL_PRESETS.BOIS]: "Bois",
    [MATERIAL_PRESETS.BETON]: "Béton",
    [MATERIAL_PRESETS.VERRE]: "Verre",
    [MATERIAL_PRESETS.PIERRE]: "Pierre",
    [MATERIAL_PRESETS.BRIQUE]: "Brique",
    [MATERIAL_PRESETS.METAL]: "Métal",
};

// --- Aggregated Preset Options by Category ---
export const PRESET_OPTIONS: Record<PresetCategory, { value: string; label: string }[]> = {
    [PRESET_CATEGORIES.STYLE]: Object.entries(STYLE_PRESET_LABELS).map(([value, label]) => ({ value, label })),
    [PRESET_CATEGORIES.LIGHTING]: Object.entries(LIGHTING_PRESET_LABELS).map(([value, label]) => ({ value, label })),
    [PRESET_CATEGORIES.SEASON]: Object.entries(SEASON_PRESET_LABELS).map(([value, label]) => ({ value, label })),
    [PRESET_CATEGORIES.WEATHER]: Object.entries(WEATHER_PRESET_LABELS).map(([value, label]) => ({ value, label })),
    [PRESET_CATEGORIES.MATERIAL]: Object.entries(MATERIAL_PRESET_LABELS).map(([value, label]) => ({ value, label })),
};

// Category labels for UI
export const PRESET_CATEGORY_LABELS: Record<PresetCategory, string> = {
    [PRESET_CATEGORIES.STYLE]: "Style architectural",
    [PRESET_CATEGORIES.LIGHTING]: "Éclairage",
    [PRESET_CATEGORIES.SEASON]: "Saison",
    [PRESET_CATEGORIES.WEATHER]: "Météo",
    [PRESET_CATEGORIES.MATERIAL]: "Matériau dominant",
};

// Category icons (lucide-react)
export const PRESET_CATEGORY_ICONS: Record<PresetCategory, string> = {
    [PRESET_CATEGORIES.STYLE]: "Palette",
    [PRESET_CATEGORIES.LIGHTING]: "Sun",
    [PRESET_CATEGORIES.SEASON]: "Leaf",
    [PRESET_CATEGORIES.WEATHER]: "Cloud",
    [PRESET_CATEGORIES.MATERIAL]: "Layers",
};

// --- Zod Schemas ---
export const presetCategorySchema = z.enum([
    PRESET_CATEGORIES.STYLE,
    PRESET_CATEGORIES.LIGHTING,
    PRESET_CATEGORIES.SEASON,
    PRESET_CATEGORIES.WEATHER,
    PRESET_CATEGORIES.MATERIAL,
]);

export const stylePresetSchema = z.enum([
    STYLE_PRESETS.MODERNE,
    STYLE_PRESETS.TRADITIONNEL,
    STYLE_PRESETS.MINIMALISTE,
    STYLE_PRESETS.INDUSTRIEL,
    STYLE_PRESETS.MEDITERRANEEN,
    STYLE_PRESETS.SCANDINAVE,
    STYLE_PRESETS.ART_DECO,
    STYLE_PRESETS.CONTEMPORAIN,
]);

export const lightingPresetSchema = z.enum([
    LIGHTING_PRESETS.JOUR,
    LIGHTING_PRESETS.CREPUSCULE,
    LIGHTING_PRESETS.NUIT,
    LIGHTING_PRESETS.AUBE,
    LIGHTING_PRESETS.GOLDEN_HOUR,
]);

export const seasonPresetSchema = z.enum([
    SEASON_PRESETS.ETE,
    SEASON_PRESETS.AUTOMNE,
    SEASON_PRESETS.HIVER,
    SEASON_PRESETS.PRINTEMPS,
]);

export const weatherPresetSchema = z.enum([
    WEATHER_PRESETS.ENSOLEILLE,
    WEATHER_PRESETS.NUAGEUX,
    WEATHER_PRESETS.PLUVIEUX,
    WEATHER_PRESETS.NEIGEUX,
    WEATHER_PRESETS.BRUMEUX,
]);

export const materialPresetSchema = z.enum([
    MATERIAL_PRESETS.BOIS,
    MATERIAL_PRESETS.BETON,
    MATERIAL_PRESETS.VERRE,
    MATERIAL_PRESETS.PIERRE,
    MATERIAL_PRESETS.BRIQUE,
    MATERIAL_PRESETS.METAL,
]);
