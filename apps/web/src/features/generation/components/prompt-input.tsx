import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getModelPromptCost, getModelCharsPerCredit, type AIModelId } from "@dzrender/config/client"
import { Sparkles } from "lucide-react"

interface PromptInputProps {
    value: string
    onChange: (value: string) => void
    modelId: AIModelId
}

export function PromptInput({ value, onChange, modelId }: PromptInputProps) {
    const promptCost = getModelPromptCost(modelId, value.length)
    const charsPerCredit = getModelCharsPerCredit(modelId)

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
            {charsPerCredit && (
                <p className="text-xs text-muted-foreground">
                    +1 crédit par tranche de {charsPerCredit} caractères
                </p>
            )}
        </div>
    )
}
