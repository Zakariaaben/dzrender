import type { GenerationTypeId } from "./generation-types"
import type { PresetCategoryId, PresetOptionId } from "./presets"

export interface UseCase {
    id: string
    title: string
    description: string
    generationType: GenerationTypeId
    prompt: string
    presets: Partial<Record<PresetCategoryId, PresetOptionId>>
    beforeImage: string
    afterImage: string
}

// TODO: Replace placeholder images with real generated examples (upload to UploadThing)
export const USE_CASES: UseCase[] = [
    {
        id: "villa-moderne",
        title: "Villa Moderne",
        description: "Transformation d'un plan 2D en rendu 3D photoréaliste",
        generationType: "plan_2d_to_3d",
        prompt: "Villa contemporaine avec piscine à débordement, grandes baies vitrées et jardin paysager",
        presets: {
            style: "moderne",
            lighting: "golden_hour",
            season: "ete",
            material: "beton",
        },
        beforeImage: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2831&auto=format&fit=crop",
        afterImage: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop",
    },
    {
        id: "facade-haussmann",
        title: "Rénovation Haussmannienne",
        description: "Modernisation d'une façade parisienne classique",
        generationType: "facade_render",
        prompt: "Façade haussmannienne rénovée avec balcons en fer forgé restaurés et pierre de taille nettoyée",
        presets: {
            style: "traditionnel",
            lighting: "jour",
            weather: "ensoleille",
            material: "pierre",
        },
        beforeImage: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=2070&auto=format&fit=crop",
        afterImage: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?q=80&w=1920&auto=format&fit=crop",
    },
    {
        id: "loft-industriel",
        title: "Loft Industriel",
        description: "Vue isométrique d'un espace de vie ouvert",
        generationType: "interior_iso",
        prompt: "Loft industriel avec mezzanine, poutres apparentes et grandes fenêtres d'atelier",
        presets: {
            style: "industriel",
            lighting: "jour",
            material: "metal",
        },
        beforeImage: "https://images.unsplash.com/photo-1574359411659-15573a27fd0c?q=80&w=2070&auto=format&fit=crop",
        afterImage: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=2158&auto=format&fit=crop",
    },
    {
        id: "residence-scandinave",
        title: "Résidence Scandinave",
        description: "Rendu extérieur dans un environnement nordique",
        generationType: "exterior_render",
        prompt: "Maison scandinave en bois sombre avec grandes fenêtres, intégrée dans un paysage de forêt",
        presets: {
            style: "scandinave",
            lighting: "crepuscule",
            season: "automne",
            weather: "nuageux",
            material: "bois",
        },
        beforeImage: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070&auto=format&fit=crop",
        afterImage: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?q=80&w=2065&auto=format&fit=crop",
    },
    {
        id: "bureau-minimaliste",
        title: "Bureau Minimaliste",
        description: "Espace de travail épuré et fonctionnel",
        generationType: "interior_iso",
        prompt: "Bureau minimaliste open-space avec mobilier blanc, plantes vertes et éclairage naturel zénithal",
        presets: {
            style: "minimaliste",
            lighting: "jour",
            season: "printemps",
            material: "verre",
        },
        beforeImage: "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop",
        afterImage: "https://images.unsplash.com/photo-1497366811353-6870744d04b2?q=80&w=2069&auto=format&fit=crop",
    },
]

export const getUseCaseById = (id: string): UseCase | undefined => {
    return USE_CASES.find(uc => uc.id === id)
}

export const getUseCasesByType = (type: GenerationTypeId): UseCase[] => {
    return USE_CASES.filter(uc => uc.generationType === type)
}
