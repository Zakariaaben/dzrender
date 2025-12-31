import type {
    GenerationTypeId,
    ResolutionId,
    AspectRatioId,
    PresetCategoryId,
    AIModelId,
} from "@dzrender/config/client";
import type { PresetState } from "../types";
import { TypeSelector, ResolutionSelector, AspectRatioSelector } from "../selectors";
import { PresetsSection } from "../presets-section";
import { ModelSelector } from "@/features/generation";

export interface StyleTabContentProps {
    type: GenerationTypeId;
    modelId: AIModelId;
    resolution: ResolutionId;
    aspectRatio: AspectRatioId;
    presets: PresetState;
    optimalAspectRatio?: AspectRatioId | null;
    onTypeChange: (value: GenerationTypeId) => void;
    onModelChange: (value: AIModelId) => void;
    onResolutionChange: (value: ResolutionId) => void;
    onAspectRatioChange: (value: AspectRatioId) => void;
    onPresetToggle: (category: PresetCategoryId, enabled: boolean) => void;
    onPresetValueChange: (category: PresetCategoryId, value: string) => void;
}

export function StyleTabContent({
    type,
    modelId,
    resolution,
    aspectRatio,
    presets,
    optimalAspectRatio,
    onTypeChange,
    onModelChange,
    onResolutionChange,
    onAspectRatioChange,
    onPresetToggle,
    onPresetValueChange,
}: StyleTabContentProps) {
    return (
        <div className="space-y-6">
            <ModelSelector
                value={modelId}
                onChange={onModelChange}
                currentResolution={resolution}
                onResolutionChange={onResolutionChange}
            />
            <TypeSelector value={type} onChange={onTypeChange} />
            <ResolutionSelector value={resolution} onChange={onResolutionChange} modelId={modelId} />
            <AspectRatioSelector value={aspectRatio} onChange={onAspectRatioChange} optimalRatio={optimalAspectRatio} />
            <PresetsSection
                presets={presets}
                onToggle={onPresetToggle}
                onValueChange={onPresetValueChange}
            />
        </div>
    );
}
