import type { GenerationType, Resolution, AspectRatio } from "@dzrender/api/constants/generations";
import type { PresetCategory } from "@dzrender/api/constants/presets";
import type { PresetState } from "../types";
import { TypeSelector, ResolutionSelector, AspectRatioSelector } from "../selectors";
import { PresetsSection } from "../presets-section";

export interface StyleTabContentProps {
    type: GenerationType;
    resolution: Resolution;
    aspectRatio: AspectRatio;
    presets: PresetState;
    onTypeChange: (value: GenerationType) => void;
    onResolutionChange: (value: Resolution) => void;
    onAspectRatioChange: (value: AspectRatio) => void;
    onPresetToggle: (category: PresetCategory, enabled: boolean) => void;
    onPresetValueChange: (category: PresetCategory, value: string) => void;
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
