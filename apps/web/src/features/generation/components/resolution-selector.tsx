import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Monitor, Tv, Sparkles, Lock } from "lucide-react"
import {
    getEnabledResolutions,
    getModelResolutionCost,
    type ResolutionId,
    type AIModelId,
    modelSupportsResolution
} from "@dzrender/config/client"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface ResolutionSelectorProps {
    value: ResolutionId
    onChange: (resolution: ResolutionId) => void
    currentModelId: AIModelId
}

export function ResolutionSelector({ value, onChange, currentModelId }: ResolutionSelectorProps) {
    const resolutions = React.useMemo(() => getEnabledResolutions(), [])

    const iconMap: Record<string, React.ElementType> = {
        "2K": Monitor,
        "4K": Tv,
    }

    return (
        <div className="space-y-3">
            <Label className="text-sm font-medium">Résolution</Label>
            <TooltipProvider>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {resolutions.map((option) => {
                        const Icon = iconMap[option.id] ?? Monitor
                        const isSupported = modelSupportsResolution(currentModelId, option.id as ResolutionId)
                        const isSelected = value === option.id
                        const resolutionCost = getModelResolutionCost(currentModelId, option.id as ResolutionId)

                        const content = (
                            <div
                                key={option.id}
                                onClick={() => isSupported && onChange(option.id as ResolutionId)}
                                className={cn(
                                    "relative flex items-center gap-3 p-4 rounded-lg border transition-all duration-200",
                                    !isSupported && "opacity-60 cursor-not-allowed bg-muted/20 border-border/50",
                                    isSupported && "cursor-pointer hover:bg-muted",
                                    isSupported && isSelected
                                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                        : isSupported ? "border-border bg-card hover:border-primary/50" : ""
                                )}
                            >
                                <div className={cn(
                                    "p-2 rounded-lg transition-colors",
                                    isSelected && isSupported ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                )}>
                                    {isSupported ? <Icon size={18} /> : <Lock size={18} />}
                                </div>
                                <div className="flex-1">
                                    <div className="font-medium text-sm flex items-center gap-2">
                                        {option.label}
                                        {resolutionCost > 0 && isSupported && (
                                            <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                                <Sparkles size={10} />
                                                +{resolutionCost}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-0.5">
                                        {option.description}
                                    </div>
                                </div>
                            </div>
                        )

                        if (!isSupported) {
                            return (
                                <Tooltip key={option.id}>
                                    <TooltipTrigger asChild>
                                        {content}
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Non disponible avec le modèle sélectionné</p>
                                    </TooltipContent>
                                </Tooltip>
                            )
                        }

                        return content
                    })}
                </div>
            </TooltipProvider>
        </div>
    )
}
