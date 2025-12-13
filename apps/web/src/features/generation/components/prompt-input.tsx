import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface PromptInputProps {
    value: string
    onChange: (value: string) => void
    maxLength?: number
}

export function PromptInput({ value, onChange, maxLength = 300 }: PromptInputProps) {
    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <Label>Instructions (Prompt)</Label>
                <span className={cn(
                    "text-xs",
                    value.length > maxLength ? "text-destructive" : "text-muted-foreground"
                )}>
                    {value.length}/{maxLength}
                </span>
            </div>
            <Textarea
                placeholder="Décrivez le style, les matériaux, l'ambiance souhaitée... (ex: Style minimaliste, bois clair, grandes baies vitrées, lumière du matin)"
                className="min-h-[120px] resize-none text-base"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                maxLength={maxLength}
            />
        </div>
    )
}
