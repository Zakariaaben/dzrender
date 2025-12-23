import * as React from "react"
import { useQueries } from "@tanstack/react-query"
import { useTRPC } from "@/utils/trpc"
import { Route } from "@/routes/__root"

const POLLING_INTERVAL_MS = 2000
const MAX_POLLING_DURATION_MS = 5 * 60 * 1000

interface Generation {
    id: string
    status: string | null
}

interface UsePendingGenerationsPollingOptions {
    generations: Generation[]
    projectId: string
    enabled?: boolean
}

export function usePendingGenerationsPolling({
    generations,
    projectId,
    enabled = true,
}: UsePendingGenerationsPollingOptions) {
    const trpc = useTRPC()
    const queryClient = Route.useRouteContext().queryClient;
    const startTimeRef = React.useRef<number>(Date.now())

    const pendingGenerationIds = React.useMemo(() => {
        return generations
            .filter((g) => g.status === "pending" || g.status === "processing")
            .map((g) => g.id)
    }, [generations])

    const shouldPoll = enabled && pendingGenerationIds.length > 0

    React.useEffect(() => {
        if (shouldPoll) {
            startTimeRef.current = Date.now()
        }
    }, [shouldPoll, pendingGenerationIds.length])

    const statusQueries = useQueries({
        queries: pendingGenerationIds.map((id) => ({
            ...trpc.generations.getStatus.queryOptions({ id }),
            enabled: shouldPoll,
            refetchInterval: () => {
                const elapsed = Date.now() - startTimeRef.current
                if (elapsed > MAX_POLLING_DURATION_MS) {
                    return false
                }
                return POLLING_INTERVAL_MS
            },
            refetchIntervalInBackground: false,
        })),
    })

    React.useEffect(() => {
        const hasCompletedOrFailed = statusQueries.some((query) => {
            const status = query.data?.status
            return status === "completed" || status === "failed"
        })

        if (hasCompletedOrFailed) {
            queryClient.invalidateQueries({
                queryKey: trpc.projects.getById.queryKey({ id: projectId }),
            })
        }
    }, [statusQueries, queryClient, trpc.projects.getById, projectId])

    const pollingCount = pendingGenerationIds.length
    const isPolling = shouldPoll && pollingCount > 0

    return {
        isPolling,
        pollingCount,
        pendingGenerationIds,
    }
}
