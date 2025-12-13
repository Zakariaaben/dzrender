import { z } from "zod"

/**
 * Schema for a single generation type configuration
 */
export const generationTypeConfigSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    description: z.string().min(1),
    icon: z.string().min(1),
    systemPrompt: z.string(), // Can be empty for source_image
    enabled: z.boolean(),
    order: z.number().int().positive(),
})

export type GenerationTypeConfig = z.infer<typeof generationTypeConfigSchema>

/**
 * Schema for the full generation types configuration object
 * Validates that all IDs are unique using superRefine
 */
export const generationTypesConfigSchema = z
    .record(z.string(), generationTypeConfigSchema)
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
                message: "Order values must be unique across all generation types",
            })
        }
    })

export type GenerationTypesConfig = z.infer<typeof generationTypesConfigSchema>

// Note: Concrete GenerationTypeId type is defined in data/generation-types.ts
// based on the actual config keys
