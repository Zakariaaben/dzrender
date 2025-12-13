import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { calculatePromptCost } from "@dzrender/config/client"
import { Sparkles } from "lucide-react"

interface PromptInputProps {
    value: string
    onChange: (value: string) => void
}

export function PromptInput({ value, onChange }: PromptInputProps) {
    const promptCost = calculatePromptCost(value.length)

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <Label>Instructions (Prompt)</Label>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                    {value.length} caractères
                    {promptCost > 0 && (
                        <>
                            <span className="mx-1">•</span>
                            <Sparkles className="h-3 w-3" />
                            <span>+{promptCost} {promptCost === 1 ? 'crédit' : 'crédits'}</span>
                        </>
                    )}
                </span>
            </div>
            <Textarea
                placeholder="Décrivez le style, les matériaux, l'ambiance souhaitée... (ex: Style minimaliste, bois clair, grandes baies vitrées, lumière du matin)"
                className="min-h-[120px] resize-none text-base"
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
                +1 crédit par tranche de 100 caractères
            </p>
        </div>
    )
}
