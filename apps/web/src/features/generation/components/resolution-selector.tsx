import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Monitor, Tv, Sparkles } from "lucide-react"
import {
    getEnabledResolutions,
    type ResolutionId,
} from "@dzrender/config/client"

interface ResolutionSelectorProps {
    value: ResolutionId
    onChange: (resolution: ResolutionId) => void
}

export function ResolutionSelector({ value, onChange }: ResolutionSelectorProps) {
    const resolutions = React.useMemo(() => getEnabledResolutions(), [])

    const iconMap: Record<string, React.ElementType> = {
        "2K": Monitor,
        "4K": Tv,
    }

    return (
        <div className="space-y-3">
            <Label className="text-sm font-medium">Résolution</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {resolutions.map((option) => {
                    const Icon = iconMap[option.id] ?? Monitor
                    return (
                        <div
                            key={option.id}
                            onClick={() => onChange(option.id as ResolutionId)}
                            className={cn(
                                "cursor-pointer relative flex items-center gap-3 p-4 rounded-lg border transition-all duration-200 hover:bg-muted",
                                value === option.id
                                    ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                    : "border-border bg-card hover:border-primary/50"
                            )}
                        >
                            <div className={cn(
                                "p-2 rounded-lg transition-colors",
                                value === option.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            )}>
                                <Icon size={18} />
                            </div>
                            <div className="flex-1">
                                <div className="font-medium text-sm flex items-center gap-2">
                                    {option.label}
                                    {option.costMultiplier > 0 && (
                                        <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                            <Sparkles size={10} />
                                            +{option.costMultiplier}
                                        </span>
                                    )}
                                </div>
                                <div className="text-xs text-muted-foreground mt-0.5">
                                    {option.description}
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
