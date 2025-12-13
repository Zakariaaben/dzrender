import { z } from "zod"

/**
 * Schema for a preset option (e.g., "sunny" in weather category)
 */
export const presetOptionConfigSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    promptValue: z.string().min(1), // The value injected into the prompt
})

export type PresetOptionConfig = z.infer<typeof presetOptionConfigSchema>

/**
 * Schema for a preset category (e.g., weather, material, lighting)
 */
export const presetCategoryConfigSchema = z.object({
    id: z.string().min(1),
    label: z.string().min(1),
    icon: z.string().min(1),
    systemPrompt: z.string().min(1), // Template with {value} placeholder
    options: z.record(z.string(), presetOptionConfigSchema),
    enabled: z.boolean(),
    order: z.number().int().positive(),
})

export type PresetCategoryConfig = z.infer<typeof presetCategoryConfigSchema>

/**
 * Schema for the full presets configuration object
 * Validates unique IDs and option IDs using superRefine
 */
export const presetsConfigSchema = z
    .record(z.string(), presetCategoryConfigSchema)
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

            // Check that option keys match their id field
            for (const [optionKey, optionValue] of Object.entries(value.options)) {
                if (optionKey !== optionValue.id) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: `Option key "${optionKey}" does not match id "${optionValue.id}"`,
                        path: [key, "options", optionKey, "id"],
                    })
                }
            }
        }

        // Check for unique order values
        const orders = entries.map(([, v]) => v.order)
        const uniqueOrders = new Set(orders)
        if (orders.length !== uniqueOrders.size) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Order values must be unique across all preset categories",
            })
        }
    })

export type PresetsConfig = z.infer<typeof presetsConfigSchema>

// Note: Concrete PresetCategoryId and PresetOptionId types are defined in data/presets.ts
// based on the actual config keys
