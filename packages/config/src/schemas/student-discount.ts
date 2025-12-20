import { z } from "zod"

export const studentDiscountConfigSchema = z.object({
    enabled: z.boolean(),
    discountPercent: z.number().min(0).max(100),
    validityDays: z.number().min(1),
    label: z.string(),
    linkText: z.string(),
    badgeText: z.string(),
})

export type StudentDiscountConfig = z.infer<typeof studentDiscountConfigSchema>
