import { z } from "zod"

export const uuidSchema = z.uuid()

export type ProjectId = string
export type GenerationId = string
export type UserId = string
export type TransactionId = string
export type GenerationImageId = string
