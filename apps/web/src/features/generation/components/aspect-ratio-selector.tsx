import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Square, RectangleHorizontal, RectangleVertical } from "lucide-react"
import {
    getEnabledAspectRatios,
    type AspectRatioId,
} from "@dzrender/config/client"

const iconMap: Record<string, React.ElementType> = {
    square: Square,
    landscape: RectangleHorizontal,
    portrait: RectangleVertical,
    standard: RectangleHorizontal,
}

interface AspectRatioSelectorProps {
    value: AspectRatioId
    onChange: (ratio: AspectRatioId) => void
    optimalRatio?: AspectRatioId | null
}

export function AspectRatioSelector({ value, onChange, optimalRatio }: AspectRatioSelectorProps) {
    const aspectRatios = React.useMemo(() => getEnabledAspectRatios(), [])

    return (
        <div className="space-y-3">
            <Label>Format</Label>
            <div className="flex gap-2">
                {aspectRatios.map((option) => {
                    const Icon = iconMap[option.id] ?? Square
                    const isOptimal = optimalRatio === option.id
                    return (
                        <button
                            key={option.id}
                            type="button"
                            onClick={() => onChange(option.id as AspectRatioId)}
                            className={cn(
                                "relative flex flex-col items-center justify-center gap-2 p-3 rounded-lg border transition-all flex-1",
                                value === option.id
                                    ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                                    : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            <Icon size={20} />
                            <span className="text-xs font-medium">{option.label}</span>
                            <span className="text-[10px] opacity-50">{option.ratio}</span>
                            {isOptimal && (
                                <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 text-[9px] font-medium bg-emerald-500 text-white rounded-full whitespace-nowrap">
                                    Optimal
                                </span>
                            )}
                        </button>
                    )
                })}
            </div>
            <p className="text-xs text-muted-foreground">
                Choisissez le format du rendu final souhaité. La suggestion "Optimal" est basée sur l'image importée, à titre indicatif.
            </p>
        </div>
    )
}
