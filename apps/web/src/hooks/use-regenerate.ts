import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useTRPC } from "@/utils/trpc"

interface UseRegenerateOptions {
    onSuccess?: (data: { generationId: string; cost: number; remainingSeconds: number }) => void
    onError?: (error: { message: string }) => void
}

export function useRegenerate(options?: UseRegenerateOptions) {
    const trpc = useTRPC()
    const queryClient = useQueryClient()

    return useMutation({
        ...trpc.generations.regenerate.mutationOptions(),

        onSuccess: (data, _variables, _context) => {
            queryClient.invalidateQueries({
                queryKey: trpc.generations.getAll.queryKey(),
            })

            options?.onSuccess?.(data)
        },

        onError: (error, _variables, _context) => {
            options?.onError?.(error)
        },
    })
}
