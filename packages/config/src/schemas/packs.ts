import { z } from "zod"

/**
 * Schema for a single pack configuration
 */
export const packConfigSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    credits: z.number().int().positive(),
    price: z.number().int().positive(), // Price in DZD (internal)
    displayPrice: z.string().min(1), // Formatted price for display
    originalPrice: z.number().int().positive().nullable(), // For showing discounts
    discount: z.number().min(0).max(1).nullable(), // Discount as decimal (0.1 = 10%)
    features: z.array(z.string()),
    tag: z.string().nullable(), // e.g., "Meilleur rapport", "Populaire"
    highlighted: z.boolean(),
    enabled: z.boolean(),
    order: z.number().int().positive(),
})

export type PackConfig = z.infer<typeof packConfigSchema>

/**
 * Schema for the full packs configuration object
 * Validates unique IDs and price consistency using superRefine
 */
export const packsConfigSchema = z
    .record(z.string(), packConfigSchema)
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

            // Check price consistency: if originalPrice exists, it should be > price
            if (value.originalPrice !== null && value.originalPrice <= value.price) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: `Original price (${value.originalPrice}) must be greater than price (${value.price})`,
                    path: [key, "originalPrice"],
                })
            }

            // Check discount consistency: if discount exists, originalPrice should too
            if (value.discount !== null && value.originalPrice === null) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "Discount requires originalPrice to be set",
                    path: [key, "discount"],
                })
            }
        }

        // Check for unique order values
        const orders = entries.map(([, v]) => v.order)
        const uniqueOrders = new Set(orders)
        if (orders.length !== uniqueOrders.size) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Order values must be unique across all packs",
            })
        }
    })

export type PacksConfig = z.infer<typeof packsConfigSchema>

// Note: Concrete PackId type is defined in data/packs.ts based on the actual config keys
