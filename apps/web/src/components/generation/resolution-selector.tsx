import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Monitor, Tv, Sparkles } from "lucide-react"
import { RESOLUTIONS, RESOLUTION_LABELS, RESOLUTION_PRICES, type Resolution } from "@dzrender/api/constants/generations"

interface ResolutionOption {
    id: Resolution
    label: string
    description: string
    icon: React.ElementType
    additionalCost: number
}

const RESOLUTION_OPTIONS: ResolutionOption[] = [
    {
        id: RESOLUTIONS["2K"],
        label: RESOLUTION_LABELS[RESOLUTIONS["2K"]],
        description: 'Qualité standard, incluse',
        icon: Monitor,
        additionalCost: RESOLUTION_PRICES[RESOLUTIONS["2K"]]
    },
    {
        id: RESOLUTIONS["4K"],
        label: RESOLUTION_LABELS[RESOLUTIONS["4K"]],
        description: '+1 crédit',
        icon: Tv,
        additionalCost: RESOLUTION_PRICES[RESOLUTIONS["4K"]]
    },
]

interface ResolutionSelectorProps {
    value: Resolution
    onChange: (resolution: Resolution) => void
}

export function ResolutionSelector({ value, onChange }: ResolutionSelectorProps) {
    return (
        <div className="space-y-3">
            <Label className="text-sm font-medium">Résolution</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {RESOLUTION_OPTIONS.map((option) => (
                    <div
                        key={option.id}
                        onClick={() => onChange(option.id)}
                        className={cn(
                            "cursor-pointer relative flex items-center gap-3 p-4 rounded-xl border transition-all duration-200 hover:bg-accent/50",
                            value === option.id
                                ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                : "border-border bg-card hover:border-primary/50"
                        )}
                    >
                        <div className={cn(
                            "p-2 rounded-lg transition-colors",
                            value === option.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                            <option.icon size={18} />
                        </div>
                        <div className="flex-1">
                            <div className="font-medium text-sm flex items-center gap-2">
                                {option.label}
                                {option.additionalCost > 0 && (
                                    <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                        <Sparkles size={10} />
                                        +{option.additionalCost}
                                    </span>
                                )}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                                {option.description}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
