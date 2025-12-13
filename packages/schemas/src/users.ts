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
