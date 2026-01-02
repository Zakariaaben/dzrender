import { AI_MODEL_IDS, type AIModelId } from "./model-pricing"

export interface ModelRegenerationLimits {
    maxFreeRegenerations: number
    windowSeconds: number
}

export interface RegenerationConfig {
    modelLimits: Record<AIModelId, ModelRegenerationLimits>
}

export const REGENERATION_CONFIG: RegenerationConfig = {
    modelLimits: {
        [AI_MODEL_IDS.GEMINI_2_5_FLASH_IMAGE_PREVIEW]: {
            maxFreeRegenerations: 2,
            windowSeconds: 5 * 60,
        },
        [AI_MODEL_IDS.GEMINI_3_PRO_IMAGE_PREVIEW]: {
            maxFreeRegenerations: 1,
            windowSeconds: 5 * 60,
        },
    },
} as const

export function getModelRegenerationLimits(modelId: AIModelId): ModelRegenerationLimits {
    return REGENERATION_CONFIG.modelLimits[modelId] ?? {
        maxFreeRegenerations: 0,
        windowSeconds: 0,
    }
}

export function canRegenerateFree(
    modelId: AIModelId,
    completedAt: Date | string,
    currentRegenerationCount: number
): { canRegenerate: boolean; remainingSeconds: number; reason?: string } {
    const limits = getModelRegenerationLimits(modelId)

    if (limits.maxFreeRegenerations === 0) {
        return {
            canRegenerate: false,
            remainingSeconds: 0,
            reason: "Ce modèle ne permet pas de régénérations gratuites",
        }
    }

    if (currentRegenerationCount >= limits.maxFreeRegenerations) {
        return {
            canRegenerate: false,
            remainingSeconds: 0,
            reason: `Limite de ${limits.maxFreeRegenerations} régénération(s) gratuite(s) atteinte`,
        }
    }

    const completedDate = typeof completedAt === "string" ? new Date(completedAt) : completedAt
    const now = new Date()
    const elapsedSeconds = Math.floor((now.getTime() - completedDate.getTime()) / 1000)
    const remainingSeconds = Math.max(0, limits.windowSeconds - elapsedSeconds)

    if (remainingSeconds === 0) {
        return {
            canRegenerate: false,
            remainingSeconds: 0,
            reason: "Le délai de régénération gratuite est expiré",
        }
    }

    return {
        canRegenerate: true,
        remainingSeconds,
    }
}

export function formatRemainingTime(seconds: number): string {
    if (seconds <= 0) return "0:00"
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, "0")}`
}

export function getRemainingRegenerations(
    modelId: AIModelId,
    currentRegenerationCount: number
): number {
    const limits = getModelRegenerationLimits(modelId)
    return Math.max(0, limits.maxFreeRegenerations - currentRegenerationCount)
}
