import { z } from "zod"
import {
    PACK_IDS,
    type PackId,
} from "@dzrender/config"

// ============================================================================
// Pack IDs - Re-export from config for convenience
// ============================================================================

export { type PackId } from "@dzrender/config"

export const packIdSchema = z.enum(PACK_IDS as [PackId, ...PackId[]])

// ============================================================================
// Input Schemas
// ============================================================================

export const checkoutMetadataSchema = z.object({
    userId: z.string(),
    packId: packIdSchema,
    credits: z.number().int().positive(),
    priceDzd: z.number().int().positive(),
})
export type CheckoutMetadata = z.infer<typeof checkoutMetadataSchema>
