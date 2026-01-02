import { useState, useEffect, useCallback } from "react"
import { 
    canRegenerateFree, 
    formatRemainingTime,
    type AIModelId,
} from "@dzrender/config/client"

interface UseRegenerationTimerProps {
    modelId: AIModelId
    completedAt: Date | string | null
    regenerationCount: number
    enabled?: boolean
}

interface UseRegenerationTimerReturn {
    canRegenerate: boolean
    remainingSeconds: number
    formattedTime: string
    reason: string | undefined
}

export function useRegenerationTimer({
    modelId,
    completedAt,
    regenerationCount,
    enabled = true,
}: UseRegenerationTimerProps): UseRegenerationTimerReturn {
    const [remainingSeconds, setRemainingSeconds] = useState(0)
    const [canRegenerate, setCanRegenerate] = useState(false)
    const [reason, setReason] = useState<string | undefined>(undefined)

    const checkEligibility = useCallback(() => {
        if (!completedAt || !enabled) {
            setCanRegenerate(false)
            setRemainingSeconds(0)
            setReason("Génération non terminée")
            return
        }

        const result = canRegenerateFree(modelId, completedAt, regenerationCount)
        setCanRegenerate(result.canRegenerate)
        setRemainingSeconds(result.remainingSeconds)
        setReason(result.reason)
    }, [modelId, completedAt, regenerationCount, enabled])

    useEffect(() => {
        checkEligibility()

        if (!enabled || !completedAt) return

        const interval = setInterval(() => {
            checkEligibility()
        }, 1000)

        return () => clearInterval(interval)
    }, [checkEligibility, enabled, completedAt])

    return {
        canRegenerate,
        remainingSeconds,
        formattedTime: formatRemainingTime(remainingSeconds),
        reason,
    }
}
