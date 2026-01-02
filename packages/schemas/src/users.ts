import { z } from "zod"

export const getUserCreditsInputSchema = z.object({
    userId: z.string(),
})
export type GetUserCreditsInput = z.infer<typeof getUserCreditsInputSchema>

export const updateUserCreditsInputSchema = z.object({
    userId: z.string(),
    credits: z.number().int(),
})
export type UpdateUserCreditsInput = z.infer<typeof updateUserCreditsInputSchema>

export const deductUserCreditsInputSchema = z.object({
    userId: z.string(),
    amount: z.number().int().positive(),
})
export type DeductUserCreditsInput = z.infer<typeof deductUserCreditsInputSchema>

export const adjustUserCreditsInputSchema = z.object({
    userId: z.string(),
    amount: z.number().int(), // positive to add, negative to remove
    reason: z.string().optional(),
})
export type AdjustUserCreditsInput = z.infer<typeof adjustUserCreditsInputSchema>

export const getUserStatsInputSchema = z.object({
    userId: z.string(),
})
export type GetUserStatsInput = z.infer<typeof getUserStatsInputSchema>

export type UserStats = {
    userId: string
    generationsCount: number
    completedGenerationsCount: number
    failedGenerationsCount: number
    projectsCount: number
    totalCreditsSpent: number
    totalCreditsPurchased: number
    lastGenerationAt: Date | null
    lastPurchaseAt: Date | null
}

export const getUsersTableInputSchema = z.object({
    page: z.number().int().min(1).default(1),
    perPage: z.number().int().min(1).max(100).default(10),
    sort: z.array(z.object({
        id: z.string(),
        desc: z.boolean(),
    })).optional(),
    search: z.string().optional(),
    filters: z.array(z.object({
        id: z.string(),
        value: z.union([z.string(), z.array(z.string())]),
    })).optional(),
})
export type GetUsersTableInput = z.infer<typeof getUsersTableInputSchema>
