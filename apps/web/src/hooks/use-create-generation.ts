import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useTRPC } from "@/utils/trpc"
import { calculateGenerationCredits, getDefaultModelId } from "@dzrender/config/client"
import type { createGenerationInputSchema } from "@dzrender/schemas"
import type { z } from "zod"

type CreateGenerationInput = z.input<typeof createGenerationInputSchema>

interface UseCreateGenerationOptions {
    onSuccess?: (data: { generationId: string; cost: number; remainingCredits: number }) => void
    onError?: (error: { message: string }) => void
}

/**
 * Hook for creating generations with optimistic credit deduction.
 * 
 * When a generation is created:
 * 1. Optimistically deducts credits from the cache immediately
 * 2. If the mutation fails, rolls back the credits
 * 3. On success, syncs with the actual remaining credits from the server
 */
export function useCreateGeneration(options?: UseCreateGenerationOptions) {
    const trpc = useTRPC()
    const queryClient = useQueryClient()

    return useMutation({
        ...trpc.generations.create.mutationOptions(),

        onMutate: async (input: CreateGenerationInput) => {
            // Calculate the cost for this generation
            const modelId = input.modelId ?? getDefaultModelId()
            const promptLength = input.prompt?.length ?? 0
            const cost = calculateGenerationCredits(modelId, input.resolution, promptLength)

            // Cancel any outgoing refetches to avoid overwriting our optimistic update
            await queryClient.cancelQueries({
                queryKey: trpc.credits.getRemaining.queryKey(),
            })

            // Snapshot the previous credits value
            const previousCredits = queryClient.getQueryData<{ remainingCredits: number }>(
                trpc.credits.getRemaining.queryKey()
            )

            // Optimistically update the credits cache
            if (previousCredits) {
                queryClient.setQueryData(
                    trpc.credits.getRemaining.queryKey(),
                    { remainingCredits: Math.max(0, previousCredits.remainingCredits - cost) }
                )
            }

            // Return context for potential rollback
            return { previousCredits, cost }
        },

        onError: (error, _variables, context) => {
            // Rollback to the previous credits value on error
            if (context?.previousCredits) {
                queryClient.setQueryData(
                    trpc.credits.getRemaining.queryKey(),
                    context.previousCredits
                )
            }

            options?.onError?.(error)
        },

        onSuccess: (data, _variables, _context) => {
            // Sync with the actual remaining credits from the server
            queryClient.setQueryData(
                trpc.credits.getRemaining.queryKey(),
                { remainingCredits: data.remainingCredits }
            )

            options?.onSuccess?.(data)
        },

        onSettled: () => {
            // Always invalidate to ensure we're in sync with the server
            // This is a soft invalidate that will refetch in the background
            queryClient.invalidateQueries({
                queryKey: trpc.credits.getRemaining.queryKey(),
            })
        },
    })
}
