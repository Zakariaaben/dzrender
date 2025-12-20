/**
 * AI Model Configuration & Pricing
 * 
 * Source: https://ai.google.dev/gemini-api/docs/pricing
 * Last updated: December 2025
 * 
 * NOTE: Image generation is priced via OUTPUT TOKENS, not per-image.
 * A 1024x1024 image = ~1,290 output tokens.
 * The "per image" prices on Google's site are just convenience conversions.
 */

// ============================================================================
// Model ID Enum (Single Source of Truth)
// ============================================================================

export const AI_MODEL_IDS = {
    GEMINI_3_PRO_IMAGE_PREVIEW: "gemini-3-pro-image-preview",
    GEMINI_2_5_FLASH_IMAGE_PREVIEW: "gemini-2.5-flash-image-preview",
} as const

export type AIModelId = (typeof AI_MODEL_IDS)[keyof typeof AI_MODEL_IDS]

// ============================================================================
// Pricing Structure
// ============================================================================

export interface ModelPricing {
    /** USD per 1M input tokens */
    inputPer1M: number
    /** USD per 1M output tokens (includes image tokens) */
    outputPer1M: number
    /** Approximate tokens per generated image (for reference) */
    tokensPerImage: number
    /** Additional notes about pricing */
    notes?: string
}

export const MODEL_PRICING: Record<AIModelId, ModelPricing> = {
    [AI_MODEL_IDS.GEMINI_3_PRO_IMAGE_PREVIEW]: {
        inputPer1M: 2.00,
        outputPer1M: 120.00,
        tokensPerImage: 1120,  // 1K/2K resolution
        notes: "No free tier. 4K uses ~2000 tokens/image",
    },
    [AI_MODEL_IDS.GEMINI_2_5_FLASH_IMAGE_PREVIEW]: {
        inputPer1M: 0.50,
        outputPer1M: 30.00,
        tokensPerImage: 1290,  // 1024x1024
        notes: "Free tier available with rate limits",
    },
} as const

// ============================================================================
// Pricing Utilities
// ============================================================================

/**
 * Get pricing for a model ID, returns undefined if model not found
 */
export function getModelPricing(modelId: AIModelId): ModelPricing | undefined {
    return MODEL_PRICING[modelId]
}

/**
 * Convert USD to cents (for integer storage)
 */
export function usdToCents(usd: number): number {
    return Math.round(usd * 100)
}

/**
 * Convert cents to USD
 */
export function centsToUsd(cents: number): number {
    return cents / 100
}

/**
 * Get pricing snapshot in cents for database storage
 */
export function getPricingSnapshotCents(modelId: AIModelId): {
    priceInputPer1MCents: number
    priceOutputPer1MCents: number
} | undefined {
    const pricing = MODEL_PRICING[modelId]
    if (!pricing) return undefined
    
    return {
        priceInputPer1MCents: usdToCents(pricing.inputPer1M),
        priceOutputPer1MCents: usdToCents(pricing.outputPer1M),
    }
}

/**
 * Calculate AI API cost based on token usage
 * Returns cost in USD
 * 
 * Note: outputTokens already includes image tokens (~1290 per image)
 */
export function calculateAICost(
    modelId: AIModelId,
    inputTokens: number,
    outputTokens: number
): number {
    const pricing = MODEL_PRICING[modelId]
    if (!pricing) {
        console.warn(`Unknown model ID: ${modelId}. Cannot calculate cost.`)
        return 0
    }
    
    const inputCost = (inputTokens / 1_000_000) * pricing.inputPer1M
    const outputCost = (outputTokens / 1_000_000) * pricing.outputPer1M
    
    return inputCost + outputCost
}

/**
 * Calculate cost from stored metrics (uses snapshot pricing in cents)
 * Returns cost in USD
 */
export function calculateCostFromMetrics(metrics: {
    inputTokens: number
    outputTokens: number
    priceInputPer1M: number      // In cents
    priceOutputPer1M: number     // In cents
}): number {
    const inputCost = (metrics.inputTokens / 1_000_000) * centsToUsd(metrics.priceInputPer1M)
    const outputCost = (metrics.outputTokens / 1_000_000) * centsToUsd(metrics.priceOutputPer1M)
    
    return inputCost + outputCost
}
