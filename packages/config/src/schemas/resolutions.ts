import { z } from "zod"

/**
 * Schema for a single resolution configuration
 */
export const resolutionConfigSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    description: z.string(),
    costMultiplier: z.number().min(0), // 0 = no extra cost, 1 = +1 credit, etc.
    enabled: z.boolean(),
    order: z.number().int().positive(),
})

export type ResolutionConfig = z.infer<typeof resolutionConfigSchema>

/**
 * Schema for the full resolutions configuration object
 */
export const resolutionsConfigSchema = z
    .record(z.string(), resolutionConfigSchema)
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
                message: "Order values must be unique across all resolutions",
            })
        }
    })

export type ResolutionsConfig = z.infer<typeof resolutionsConfigSchema>

// Note: Concrete ResolutionId type is defined in data/resolutions.ts based on the actual config keys
