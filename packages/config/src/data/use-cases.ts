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

export const USE_CASES: UseCase[] = [
    {
        id: "villa-moderne",
        title: "Villa Moderne",
        description: "Transformation d'un plane volumétrie filaire en rendu 3D photoréaliste",
        generationType: "exterior_render",
        prompt: "Villa contemporaine avec piscine à débordement, grandes baies vitrées et jardin paysager",
        presets: {
            style: "moderne",
            lighting: "golden_hour",
            season: "ete",
            material: "beton",
        },
        beforeImage: "/examples/villa-avant.webp",
        afterImage: "/examples/villa-apres.webp",
    },
    {
        id: "restauration-monument",
        title: "Réstauration de Monument",
        description: "Réstauration d'une façade d'un monument historique",
        generationType: "facade_render",
        prompt: "Façade historique rénovée avec ouvertures restaurées et enduit en mortier de chaux",
        presets: {
            style: "traditionnel",
            lighting: "jour",
            weather: "ensoleille",
            material: "pierre",
        },
        beforeImage: "/examples/chorfa-avant.webp",
        afterImage: "/examples/chorfa-apres.webp",
    },
    {
        id: "facade-moderne",
        title: "Façade Moderne",
        description: "Visualisation d'une façade contemporaine avec matériaux modernes",
        generationType: "facade_render",
        prompt: "Transformation d'une façade 2D en rendu 3D réaliste.",
        presets: {
            style: "moderne",
            lighting: "jour",
            material: "beton",
        },
        beforeImage: "/examples/facade-avant.webp",
        afterImage: "/examples/facade-apres.webp",
    },
    {
        id: "residence-scandinave",
        title: "Rendu réaliste éxtérieur",
        description: "Rendu extérieur d'une gare routière moderne",
        generationType: "exterior_render",
        prompt: "",
        presets: {
            style: "moderne",
            lighting: "crepuscule",
            season: "automne",
            weather: "nuageux",
            material: "verre",
        },
        beforeImage: "/examples/gare-avant.webp",
        afterImage: "/examples/gare-apres.webp",
    },
    {
        id: "vue-isometrique-bureau",
        title: "Vue isométrique de séjour",
        description: "Rendu isométrique d'un séjour open-space ",
        generationType: "interior_iso",
        prompt: "Séjour open-space avec mobilier en bois, plantes vertes et éclairage naturel zénithal",
        presets: {
            style: "minimaliste",
            lighting: "jour",
            season: "printemps",
            material: "verre",
        },
        beforeImage: "/examples/iso-avant.webp",
        afterImage: "/examples/iso-apres.webp",
    },
]

export const getUseCaseById = (id: string): UseCase | undefined => {
    return USE_CASES.find(uc => uc.id === id)
}

export const getUseCasesByType = (type: GenerationTypeId): UseCase[] => {
    return USE_CASES.filter(uc => uc.generationType === type)
}
