import type {
    GenerationTypeId,
    ResolutionId,
    AspectRatioId,
    PresetCategoryId,
} from "@dzrender/config/client";
import type { PresetState } from "../types";
import { TypeSelector, ResolutionSelector, AspectRatioSelector } from "../selectors";
import { PresetsSection } from "../presets-section";

export interface StyleTabContentProps {
    type: GenerationTypeId;
    resolution: ResolutionId;
    aspectRatio: AspectRatioId;
    presets: PresetState;
    onTypeChange: (value: GenerationTypeId) => void;
    onResolutionChange: (value: ResolutionId) => void;
    onAspectRatioChange: (value: AspectRatioId) => void;
    onPresetToggle: (category: PresetCategoryId, enabled: boolean) => void;
    onPresetValueChange: (category: PresetCategoryId, value: string) => void;
}

export function StyleTabContent({
    type,
    resolution,
    aspectRatio,
    presets,
    onTypeChange,
    onResolutionChange,
    onAspectRatioChange,
    onPresetToggle,
    onPresetValueChange,
}: StyleTabContentProps) {
    return (
        <div className="space-y-6">
            <TypeSelector value={type} onChange={onTypeChange} />
            <ResolutionSelector value={resolution} onChange={onResolutionChange} />
            <AspectRatioSelector value={aspectRatio} onChange={onAspectRatioChange} />
            <PresetsSection
                presets={presets}
                onToggle={onPresetToggle}
                onValueChange={onPresetValueChange}
            />
        </div>
    );
}
