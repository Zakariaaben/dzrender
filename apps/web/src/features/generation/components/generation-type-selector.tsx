import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { CheckCircle2, Layers, Home, Box, Maximize } from "lucide-react"
import {
    getEnabledGenerationTypes,
    type GenerationTypeId,
} from "@dzrender/config/client"

const iconMap: Record<string, React.ElementType> = {
    Layers,
    Home,
    Box,
    Maximize,
}

interface GenerationTypeSelectorProps {
    value: GenerationTypeId
    onChange: (type: GenerationTypeId) => void
    hideLabel?: boolean
}

export function GenerationTypeSelector({ value, onChange, hideLabel = false }: GenerationTypeSelectorProps) {
    const generationTypes = React.useMemo(() => getEnabledGenerationTypes(), [])

    return (
        <div className="space-y-3">
            {!hideLabel && <Label className="text-sm font-medium">Type de generation</Label>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {generationTypes.map((option) => {
                    const Icon = iconMap[option.icon] ?? Layers
                    return (
                        <div
                            key={option.id}
                            onClick={() => onChange(option.id as GenerationTypeId)}
                            className={cn(
                                "cursor-pointer relative flex flex-col gap-2 p-4 rounded-lg border transition-all duration-200",
                                value === option.id
                                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                                    : "border-border bg-card hover:bg-muted hover:border-border"
                            )}
                        >
                            <div className={cn(
                                "p-2 w-fit rounded-md transition-colors",
                                value === option.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                            )}>
                                <Icon size={18} />
                            </div>
                            <div className="flex-1">
                                <div className="font-medium text-sm">
                                    {option.label}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                    {option.description}
                                </div>
                            </div>
                            {value === option.id && (
                                <div className="absolute top-3 right-3 text-primary">
                                    <CheckCircle2 size={16} />
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
