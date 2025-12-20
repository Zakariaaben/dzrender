import { Zap, Sparkles } from "lucide-react"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
    type AIModelId,
    type ResolutionId,
    getAllModels,
    modelSupportsResolution,
} from "@dzrender/config/client"
import { toast } from "sonner"

interface ModelSelectorProps {
    value: AIModelId
    onChange: (modelId: AIModelId) => void
    currentResolution: ResolutionId
    onResolutionChange: (resolution: ResolutionId) => void
}

const ICON_MAP: Record<string, React.ElementType> = {
    "⚡": Zap,
    "✨": Sparkles,
}

const models = getAllModels()

export function ModelSelector({
    value,
    onChange,
    currentResolution,
    onResolutionChange,
}: ModelSelectorProps) {
    const selectedModel = models.find((m) => m.id === value)

    const handleValueChange = (newModelId: string) => {
        const model = models.find((m) => m.id === newModelId)
        if (!model) return

        onChange(model.id)

        if (!modelSupportsResolution(model.id, currentResolution)) {
            onResolutionChange("2K")
            toast.info(`Résolution ajustée à 2K pour le modèle ${model.name}`)
        }
    }

    return (
        <div className="space-y-2">
            <Label className="text-sm font-medium">Modèle IA</Label>
            <Select value={value} onValueChange={handleValueChange}>
                <SelectTrigger className="w-full">
                    <SelectValue placeholder="Sélectionner un modèle">
                        {selectedModel && (
                            <span className="flex items-center gap-2">
                                {(() => {
                                    const Icon = ICON_MAP[selectedModel.icon] ?? Zap
                                    return <Icon className="h-4 w-4" />
                                })()}
                                <span>{selectedModel.name}</span>
                                <span className="text-muted-foreground">
                                    — {selectedModel.credits.base} crédit{selectedModel.credits.base > 1 ? "s" : ""}
                                </span>
                            </span>
                        )}
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {models.map((model) => {
                        const Icon = ICON_MAP[model.icon] ?? Zap
                        return (
                            <SelectItem key={model.id} value={model.id}>
                                <div className="flex items-center gap-2">
                                    <Icon className="h-4 w-4 shrink-0" />
                                    <span className="font-medium">{model.name}</span>
                                    {model.badge && (
                                        <Badge
                                            variant={model.badge === "premium" ? "default" : "secondary"}
                                            className="text-[10px] px-1.5 py-0"
                                        >
                                            {model.badge}
                                        </Badge>
                                    )}
                                    <span className="opacity-80 ml-auto">
                                        {model.credits.base} crédit{model.credits.base > 1 ? "s" : ""}
                                    </span>
                                </div>
                                <p className="text-xs opacity-90 mt-0.5">
                                    {model.description}
                                </p>
                            </SelectItem>
                        )
                    })}
                </SelectContent>
            </Select>
        </div>
    )
}
