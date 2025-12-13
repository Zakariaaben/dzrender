import { z } from "zod"

/**
 * Schema for a single aspect ratio configuration
 */
export const aspectRatioConfigSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    description: z.string(),
    ratio: z.string().regex(/^\d+:\d+$/, "Must be in format 'width:height'"),
    enabled: z.boolean(),
    order: z.number().int().positive(),
})

export type AspectRatioConfig = z.infer<typeof aspectRatioConfigSchema>

/**
 * Schema for the full aspect ratios configuration object
 */
export const aspectRatiosConfigSchema = z
    .record(z.string(), aspectRatioConfigSchema)
    .superRefine((config, ctx) => {
        const entries = Object.entries(config)

        // Check that keys match their id field
        for (const [key, value] of entries) {
            if (key !== value.id) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: `Key "${key}" does not match id "${value.id}"`,
                    path: [key, "id"],
                })
            }
        }

        // Check for unique order values
        const orders = entries.map(([, v]) => v.order)
        const uniqueOrders = new Set(orders)
        if (orders.length !== uniqueOrders.size) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Order values must be unique across all aspect ratios",
            })
        }

        // Check for unique ratio values
        const ratios = entries.map(([, v]) => v.ratio)
        const uniqueRatios = new Set(ratios)
        if (ratios.length !== uniqueRatios.size) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Ratio values must be unique across all aspect ratios",
            })
        }
    })

export type AspectRatiosConfig = z.infer<typeof aspectRatiosConfigSchema>

// Note: Concrete AspectRatioId type is defined in data/aspect-ratios.ts based on the actual config keys
