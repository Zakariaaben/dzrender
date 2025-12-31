import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    getEnabledGenerationTypes,
    getEnabledResolutions,
    getEnabledAspectRatios,
    getModelResolutionCost,
    type GenerationTypeId,
    type ResolutionId,
    type AspectRatioId,
    type AIModelId,
    modelSupportsResolution,
} from "@dzrender/config/client";

interface TypeSelectorProps {
    value: GenerationTypeId;
    onChange: (value: GenerationTypeId) => void;
}

export function TypeSelector({ value, onChange }: TypeSelectorProps) {
    const types = getEnabledGenerationTypes();

    return (
        <div className="space-y-2 w-full">
            <Label>Type de génération</Label>
            <Select value={value} onValueChange={(v) => onChange(v as GenerationTypeId)}>
                <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent>
                    {types.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                            {t.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

interface ResolutionSelectorProps {
    value: ResolutionId;
    onChange: (value: ResolutionId) => void;
    modelId?: AIModelId;
}

export function ResolutionSelector({ value, onChange, modelId }: ResolutionSelectorProps) {
    const resolutions = getEnabledResolutions();

    return (
        <div className="space-y-2 w-full">
            <Label>Résolution</Label>
            <Select value={value} onValueChange={(v) => onChange(v as ResolutionId)}>
                <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une résolution" />
                </SelectTrigger>
                <SelectContent>
                    {resolutions.map((r) => {
                        const isSupported = modelId ? modelSupportsResolution(modelId, r.id) : true;
                        const resolutionCost = modelId ? getModelResolutionCost(modelId, r.id) : r.costMultiplier;
                        
                        return (
                            <SelectItem 
                                key={r.id} 
                                value={r.id}
                                disabled={!isSupported}
                            >
                                <span className="flex items-center gap-2">
                                    {r.label}
                                    {resolutionCost > 0 && (
                                        <span className="text-xs opacity-70">+{resolutionCost} crédit{resolutionCost > 1 ? "s" : ""}</span>
                                    )}
                                    {!isSupported && (
                                        <span className="text-xs text-muted-foreground ml-auto">(Non supporté)</span>
                                    )}
                                </span>
                            </SelectItem>
                        );
                    })}
                </SelectContent>
            </Select>
        </div>
    );
}

interface AspectRatioSelectorProps {
    value: AspectRatioId;
    onChange: (value: AspectRatioId) => void;
    optimalRatio?: AspectRatioId | null;
}

export function AspectRatioSelector({ value, onChange, optimalRatio }: AspectRatioSelectorProps) {
    const aspectRatios = getEnabledAspectRatios();

    return (
        <div className="space-y-2 w-full">
            <Label>Format</Label>
            <Select value={value} onValueChange={(v) => onChange(v as AspectRatioId)}>
                <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un format" />
                </SelectTrigger>
                <SelectContent>
                    {aspectRatios.map((ar) => (
                        <SelectItem key={ar.id} value={ar.id}>
                            <span className="flex items-center gap-2">
                                {ar.label} ({ar.ratio})
                                {optimalRatio === ar.id && (
                                    <span className="px-1.5 py-0.5 text-[9px] font-medium bg-emerald-500 text-white rounded-full">
                                        Optimal
                                    </span>
                                )}
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
