import { z } from "zod"

export const TRANSACTION_TYPES = ["PURCHASE", "GENERATION_COST", "REFUND"] as const
export const transactionTypeSchema = z.enum(TRANSACTION_TYPES)
export type TransactionType = z.infer<typeof transactionTypeSchema>

export const TRANSACTION_STATUSES = ["SUCCESS", "FAILED", "PENDING", "EXPIRED", "CANCELED"] as const
export const transactionStatusSchema = z.enum(TRANSACTION_STATUSES)
export type TransactionStatus = z.infer<typeof transactionStatusSchema>

export const createTransactionInputSchema = z.object({
    userId: z.string(),
    amount: z.number().int(),
    type: transactionTypeSchema,
    status: transactionStatusSchema.default("SUCCESS"),
    referenceId: z.string().optional(),
})
export type CreateTransactionInput = z.infer<typeof createTransactionInputSchema>
