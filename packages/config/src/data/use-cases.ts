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
        description: "Transformation d'une volumétrie filaire en rendu 3D photoréaliste",
        generationType: "exterior_render",
        prompt: "Villa contemporaine avec piscine à débordement, grandes baies vitrées et jardin paysager",
        presets: {
            style: "moderne",
            lighting: "golden_hour",
            season: "ete",
            material: "beton",
        },
        beforeImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4ZrEoPWajMAQ7pVFcHTb1tU2dAWnlDsGi49PXCq",
        afterImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4Zrs5D2lfUolKp5qCiDZ0GSjmauFHb2Ur1X3nkM",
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
        beforeImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4Zr4yaD5opmbmgYhF2TwiJc7rSExjaUeW13sAyL",
        afterImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4Zr0Y82hyQ1ziRy2fnHUVOL48CeQTIxPoZBaDY7",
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
        beforeImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4ZryjbZcyvMUckzsLxZ2EuB9Aw5p07q1gtH8X3j",
        afterImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4Zr3BY6mjD0YALuhjWKwiExOsb4JglMtDRmdfpN",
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
        beforeImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4ZrkwtWPEXHyX5rUC8g26dBnRDo4AecOEuQWzKM",
        afterImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4ZrpO44rUxDgiNYBV9LAfmXhHnzOIdCs2uJSaF3",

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
        beforeImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4ZrYhZYpJK3FBRLZoXTyAWbaruceM81KpODgksI",
        afterImage: "https://wpw1iltyt0.ufs.sh/f/1HRMYWFVx4ZrJcJhE43bq8dNX9ShpTxWQoRurIkBC2smnyEw",
    },
]

export const getUseCaseById = (id: string): UseCase | undefined => {
    return USE_CASES.find(uc => uc.id === id)
}

export const getUseCasesByType = (type: GenerationTypeId): UseCase[] => {
    return USE_CASES.filter(uc => uc.generationType === type)
}
