import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Square, RectangleHorizontal, RectangleVertical } from "lucide-react"
import { ASPECT_RATIOS, type AspectRatio } from "@dzrender/api/constants/generations"

interface AspectRatioOption {
    id: AspectRatio
    label: string
    icon: React.ElementType
    ratio: number
}

const ASPECT_RATIO_OPTIONS: AspectRatioOption[] = [
    { id: ASPECT_RATIOS.SQUARE, label: 'Carré', icon: Square, ratio: 1 },
    { id: ASPECT_RATIOS.LANDSCAPE, label: 'Paysage', icon: RectangleHorizontal, ratio: 16 / 9 },
    { id: ASPECT_RATIOS.PORTRAIT, label: 'Portrait', icon: RectangleVertical, ratio: 9 / 16 },
    { id: ASPECT_RATIOS.STANDARD, label: 'Standard', icon: RectangleHorizontal, ratio: 4 / 3 },
]

interface AspectRatioSelectorProps {
    value: AspectRatio
    onChange: (ratio: AspectRatio) => void
}

export function AspectRatioSelector({ value, onChange }: AspectRatioSelectorProps) {
    return (
        <div className="space-y-3">
            <Label>Format</Label>
            <div className="flex gap-2">
                {ASPECT_RATIO_OPTIONS.map((option) => (
                    <button
                        key={option.id}
                        type="button"
                        onClick={() => onChange(option.id)}
                        className={cn(
                            "flex flex-col items-center justify-center gap-2 p-3 rounded-lg border transition-all flex-1",
                            value === option.id
                                ? "border-primary bg-primary/5 text-primary ring-1 ring-primary/20"
                                : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                        )}
                    >
                        <option.icon size={20} />
                        <span className="text-xs font-medium">{option.label}</span>
                        <span className="text-[10px] opacity-50">{option.id}</span>
                    </button>
                ))}
            </div>
        </div>
    )
}
