// Re-export all schemas
export * from "./schemas"

// Re-export all data with full config (including systemPrompts)
export * from "./data"

// Re-export environment validation
export * from "./env"

// ============================================================================
// Business Logic Helpers
// ============================================================================

import { getResolutionCostMultiplier, type ResolutionId } from "./data/resolutions"

/**
 * Base cost for any generation
 */
export const BASE_GENERATION_COST = 1

/**
 * Cost per 100 characters of prompt
 */
export const PROMPT_COST_PER_100_CHARS = 1

/**
 * Calculate the cost of a prompt based on its length
 */
export function calculatePromptCost(promptLength: number): number {
    return Math.floor(promptLength / 100) * PROMPT_COST_PER_100_CHARS
}

/**
 * Calculate the total cost of a generation
 */
export function calculateGenerationCost(resolution: ResolutionId, promptLength: number): number {
    const resolutionCost = getResolutionCostMultiplier(resolution)
    const promptCost = calculatePromptCost(promptLength)
    return BASE_GENERATION_COST + resolutionCost + promptCost
}
