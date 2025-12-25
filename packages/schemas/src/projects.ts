import { z } from "zod"

export const createProjectInputSchema = z.object({
    name: z.string().min(1).max(100),
    description: z.string().max(1000).optional(),
    globalPrompt: z.string().max(2000).optional(),
})
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>

export const updateProjectInputSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(100).optional(),
    description: z.string().max(1000).optional(),
    globalPrompt: z.string().max(2000).optional(),
})
export type UpdateProjectInput = z.infer<typeof updateProjectInputSchema>

export const getProjectInputSchema = z.object({
    id: z.string(),
})
export type GetProjectInput = z.infer<typeof getProjectInputSchema>

export const deleteProjectInputSchema = z.object({
    id: z.string(),
})
export type DeleteProjectInput = z.infer<typeof deleteProjectInputSchema>
