import * as React from "react"
import { useQuery } from "@tanstack/react-query"
import { useTRPC } from "@/utils/trpc"

/**
 * Configuration for polling behavior
 */
const POLLING_CONFIG = {
    /** Interval between polls in ms */
    intervalMs: 2000,
    /** Maximum time to poll before giving up (5 minutes) */
    maxDurationMs: 5 * 60 * 1000,
}

export type GenerationStatusState =
    | { status: "idle" }
    | { status: "polling"; generationId: string }
    | { status: "completed"; generationId: string; resultImageUrl: string }
    | { status: "failed"; generationId: string; error?: string }
    | { status: "timeout"; generationId: string }

interface UseGenerationStatusOptions {
    /** Called when generation completes successfully */
    onComplete?: (resultImageUrl: string) => void
    /** Called when generation fails */
    onFailed?: (error?: string) => void
    /** Called when polling times out */
    onTimeout?: () => void
}

/**
 * Hook for polling generation status after creating a generation
 * 
 * Usage:
 * ```tsx
 * const { state, startPolling, reset } = useGenerationStatus({
 *   onComplete: (imageUrl) => setGeneratedImage(imageUrl),
 *   onFailed: () => toast.error("Generation failed"),
 * })
 * 
 * // Start polling after creating generation
 * const result = await createGeneration.mutateAsync(...)
 * startPolling(result.generationId)
 * 
 * // Check state
 * if (state.status === "polling") { ... }
 * ```
 */
export function useGenerationStatus(options: UseGenerationStatusOptions = {}) {
    const { onComplete, onFailed, onTimeout } = options

    const [state, setState] = React.useState<GenerationStatusState>({ status: "idle" })
    const [generationId, setGenerationId] = React.useState<string | null>(null)
    const startTimeRef = React.useRef<number>(0)

    const trpc = useTRPC()

    // Query for polling generation status
    const statusQuery = useQuery({
        ...trpc.generations.getStatus.queryOptions(
            { id: generationId! },
        ),
        enabled: !!generationId && state.status === "polling",
        refetchInterval: (query) => {
            // Stop polling if completed or failed
            const data = query.state.data
            if (data?.status === "completed" || data?.status === "failed") {
                return false
            }
            return POLLING_CONFIG.intervalMs
        },
        refetchIntervalInBackground: false,
    })

    // Handle status changes
    React.useEffect(() => {
        if (!generationId || state.status !== "polling") return

        // Check for timeout
        const elapsed = Date.now() - startTimeRef.current
        if (elapsed > POLLING_CONFIG.maxDurationMs) {
            setState({ status: "timeout", generationId })
            onTimeout?.()
            return
        }

        // Handle query result
        if (statusQuery.data) {
            const { status, resultImageUrl } = statusQuery.data

            if (status === "completed" && resultImageUrl) {
                setState({ status: "completed", generationId, resultImageUrl })
                onComplete?.(resultImageUrl)
            } else if (status === "failed") {
                setState({ status: "failed", generationId })
                onFailed?.()
            }
        }

        // Handle query error
        if (statusQuery.error) {
            setState({ status: "failed", generationId, error: statusQuery.error.message })
            onFailed?.(statusQuery.error.message)
        }
    }, [
        generationId,
        state.status,
        statusQuery.data,
        statusQuery.error,
        onComplete,
        onFailed,
        onTimeout,
    ])

    /**
     * Start polling for a generation's status
     */
    const startPolling = React.useCallback((id: string) => {
        setGenerationId(id)
        startTimeRef.current = Date.now()
        setState({ status: "polling", generationId: id })
    }, [])

    /**
     * Reset to idle state
     */
    const reset = React.useCallback(() => {
        setGenerationId(null)
        setState({ status: "idle" })
    }, [])

    return {
        state,
        startPolling,
        reset,
        /** True if currently polling */
        isPolling: state.status === "polling",
        /** True if generation completed successfully */
        isComplete: state.status === "completed",
        /** True if generation failed */
        isFailed: state.status === "failed",
        /** True if polling timed out */
        isTimeout: state.status === "timeout",
    }
}
