import { AI_MODEL_IDS, type AIModelId } from "./model-pricing"

export interface ResolutionCapabilities {
    "2K": boolean
    "4K": boolean
}

export interface CreditPricing {
    base: number
    resolution: {
        "2K": number
        "4K": number
    }
    /** Can be fractional (e.g., 0.5), final cost is floored to integer */
    promptPer100Chars: number
}

export interface ModelConfig {
    id: AIModelId
    name: string
    description: string
    badge?: "popular" | "premium" | "new"
    order: number
    features: string[]
    icon: string
    capabilities: ResolutionCapabilities
    credits: CreditPricing
    estimatedSeconds: number
}

export const MODEL_CONFIGS: Record<AIModelId, ModelConfig> = {

    [AI_MODEL_IDS.GEMINI_2_5_FLASH_IMAGE_PREVIEW]: {
        id: AI_MODEL_IDS.GEMINI_2_5_FLASH_IMAGE_PREVIEW,
        name: "Standard",
        description: "Génération rapide, qualité optimale",
        badge: "popular",
        order: 1,
        icon: "⚡",
        features: [
            "Génération en ~15 secondes",
            "Qualité professionnelle",
            "Le plus économique",
        ],
        capabilities: {
            "2K": true,
            "4K": false,
        },
        credits: {
            base: 1,
            resolution: {
                "2K": 0,
                "4K": 0,
            },
            promptPer100Chars: 0.2,
        },
        estimatedSeconds: 15,
    },

    [AI_MODEL_IDS.GEMINI_3_PRO_IMAGE_PREVIEW]: {
        id: AI_MODEL_IDS.GEMINI_3_PRO_IMAGE_PREVIEW,
        name: "Premium",
        description: "Qualité maximale, résolution 4K",
        badge: "premium",
        order: 2,
        icon: "✨",
        features: [
            "Rendu photoréaliste",
            "Résolution 4K disponible",
            "Meilleurs détails",
            "Prompts longs supportés",
        ],
        capabilities: {
            "2K": true,
            "4K": true,
        },
        credits: {
            base: 3,
            resolution: {
                "2K": 0,
                "4K": 2,
            },
            promptPer100Chars: 0.2,
        },
        estimatedSeconds: 25,
    },

} as const

export type ModelId = AIModelId

export function getAllModels(): ModelConfig[] {
    return Object.values(MODEL_CONFIGS).sort((a, b) => a.order - b.order)
}

export function getModelConfig(modelId: AIModelId): ModelConfig | undefined {
    return MODEL_CONFIGS[modelId]
}

export function getDefaultModel(): ModelConfig {
    const models = getAllModels()
    if (models.length === 0) {
        throw new Error("No models configured")
    }
    return models[0]!
}

export function getDefaultModelId(): AIModelId {
    return getDefaultModel().id
}

export function modelSupportsResolution(
    modelId: AIModelId,
    resolution: "2K" | "4K"
): boolean {
    const model = MODEL_CONFIGS[modelId]
    return model?.capabilities[resolution] ?? false
}

export function getModelSupportedResolutions(modelId: AIModelId): ("2K" | "4K")[] {
    const model = MODEL_CONFIGS[modelId]
    if (!model) return []

    const resolutions: ("2K" | "4K")[] = []
    if (model.capabilities["2K"]) resolutions.push("2K")
    if (model.capabilities["4K"]) resolutions.push("4K")
    return resolutions
}

export function calculateGenerationCredits(
    modelId: AIModelId,
    resolution: "2K" | "4K",
    promptLength: number = 0
): number {
    const model = MODEL_CONFIGS[modelId]
    if (!model) throw new Error(`Unknown model: ${modelId}`)

    if (!model.capabilities[resolution]) {
        throw new Error(`Model ${model.name} does not support ${resolution} resolution`)
    }

    const baseCost = model.credits.base
    const resolutionCost = model.credits.resolution[resolution]
    const rawPromptCost = Math.floor(promptLength / 100) * model.credits.promptPer100Chars
    const promptCost = Math.floor(rawPromptCost)

    return baseCost + resolutionCost + promptCost
}

export function getModelPromptCost(modelId: AIModelId, promptLength: number): number {
    const model = MODEL_CONFIGS[modelId]
    if (!model) return 0
    const rawCost = Math.floor(promptLength / 100) * model.credits.promptPer100Chars
    return Math.floor(rawCost)
}

export function getModelResolutionCost(modelId: AIModelId, resolution: "2K" | "4K"): number {
    const model = MODEL_CONFIGS[modelId]
    if (!model) return 0
    return model.credits.resolution[resolution] ?? 0
}

export function getModelCharsPerCredit(modelId: AIModelId): number | null {
    const model = MODEL_CONFIGS[modelId]
    if (!model || model.credits.promptPer100Chars === 0) return null
    return Math.round(100 / model.credits.promptPer100Chars)
}

export function getCreditsBreakdown(
    modelId: AIModelId,
    resolution: "2K" | "4K",
    promptLength: number = 0
): {
    base: number
    resolution: number
    prompt: number
    total: number
} {
    const model = MODEL_CONFIGS[modelId]
    if (!model) throw new Error(`Unknown model: ${modelId}`)

    const base = model.credits.base
    const resolutionCost = model.capabilities[resolution]
        ? model.credits.resolution[resolution]
        : 0
    const rawPromptCost = Math.floor(promptLength / 100) * model.credits.promptPer100Chars
    const prompt = Math.floor(rawPromptCost)

    return {
        base,
        resolution: resolutionCost,
        prompt,
        total: base + resolutionCost + prompt,
    }
}
