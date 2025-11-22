import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { CheckCircle2, Layers, Home, Box, Maximize } from "lucide-react"

export type GenerationType = 'plan_floor' | 'plan_facade' | 'interior_iso' | 'exterior'

interface GenerationOption {
    id: GenerationType
    label: string
    description: string
    icon: React.ElementType
}

const GENERATION_OPTIONS: GenerationOption[] = [
    { id: 'plan_floor', label: 'Plan 2D → 3D', description: 'Transformez un plan de masse en élévation 3D.', icon: Layers },
    { id: 'plan_facade', label: 'Réhabilitation Façade', description: 'Modernisez ou changez le style d\'une façade.', icon: Home },
    { id: 'interior_iso', label: 'Intérieur Isométrique', description: 'Vue écorchée pour l\'agencement.', icon: Box },
    { id: 'exterior', label: 'Rendu Extérieur', description: 'Visualisation réaliste d\'environnement.', icon: Maximize },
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
                        <div>
                            <div className="font-medium text-sm">{option.label}</div>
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
