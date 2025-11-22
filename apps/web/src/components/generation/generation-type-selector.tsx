import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { CheckCircle2, Layers, Home, Box, Maximize, Sparkles } from "lucide-react"
import {
    GENERATION_TYPES,
    GENERATION_TYPE_LABELS,
    GENERATION_TYPE_DESCRIPTIONS,
    GENERATION_TYPE_ICONS,
    GENERATION_BASE_PRICES,
    type GenerationType
} from "@dzrender/api/constants/generations"

interface GenerationOption {
    id: GenerationType
    label: string
    description: string
    icon: React.ElementType
}

// Map icon names to actual icon components
const iconMap: Record<string, React.ElementType> = {
    Layers,
    Home,
    Box,
    Maximize,
}

const GENERATION_OPTIONS: GenerationOption[] = [
    {
        id: GENERATION_TYPES.PLAN_2D_TO_3D,
        label: GENERATION_TYPE_LABELS[GENERATION_TYPES.PLAN_2D_TO_3D],
        description: GENERATION_TYPE_DESCRIPTIONS[GENERATION_TYPES.PLAN_2D_TO_3D],
        icon: iconMap[GENERATION_TYPE_ICONS[GENERATION_TYPES.PLAN_2D_TO_3D]]
    },
    {
        id: GENERATION_TYPES.FACADE_RENDER,
        label: GENERATION_TYPE_LABELS[GENERATION_TYPES.FACADE_RENDER],
        description: GENERATION_TYPE_DESCRIPTIONS[GENERATION_TYPES.FACADE_RENDER],
        icon: iconMap[GENERATION_TYPE_ICONS[GENERATION_TYPES.FACADE_RENDER]]
    },
    {
        id: GENERATION_TYPES.INTERIOR_ISO,
        label: GENERATION_TYPE_LABELS[GENERATION_TYPES.INTERIOR_ISO],
        description: GENERATION_TYPE_DESCRIPTIONS[GENERATION_TYPES.INTERIOR_ISO],
        icon: iconMap[GENERATION_TYPE_ICONS[GENERATION_TYPES.INTERIOR_ISO]]
    },
    {
        id: GENERATION_TYPES.EXTERIOR_RENDER,
        label: GENERATION_TYPE_LABELS[GENERATION_TYPES.EXTERIOR_RENDER],
        description: GENERATION_TYPE_DESCRIPTIONS[GENERATION_TYPES.EXTERIOR_RENDER],
        icon: iconMap[GENERATION_TYPE_ICONS[GENERATION_TYPES.EXTERIOR_RENDER]]
    },
]

interface GenerationTypeSelectorProps {
    value: GenerationType
    onChange: (type: GenerationType) => void
}

export function GenerationTypeSelector({ value, onChange }: GenerationTypeSelectorProps) {
    return (
        <div className="space-y-3">
            <Label className="text-sm font-medium">Type de génération</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GENERATION_OPTIONS.map((option) => (
                    <div
                        key={option.id}
                        onClick={() => onChange(option.id)}
                        className={cn(
                            "cursor-pointer relative flex flex-col gap-2 p-4 rounded-xl border transition-all duration-200 hover:bg-accent/50",
                            value === option.id
                                ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                                : "border-border bg-card hover:border-primary/50"
                        )}
                    >
                        <div className={cn(
                            "p-2 w-fit rounded-lg transition-colors",
                            value === option.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        )}>
                            <option.icon size={18} />
                        </div>
                        <div className="flex-1">
                            <div className="font-medium text-sm flex items-center gap-2">
                                {option.label}
                                <span className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                    <Sparkles size={10} />
                                    {GENERATION_BASE_PRICES[option.id]}
                                </span>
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
                ))}
            </div>
        </div>
    )
}
