import { useState, useMemo, useCallback } from "react";
import {
    GENERATION_TYPES,
    RESOLUTIONS,
    ASPECT_RATIOS,
    calculateGenerationCost,
    type GenerationType,
    type Resolution,
    type AspectRatio,
} from "@dzrender/api/constants/generations";
import { PRESET_OPTIONS, type PresetCategory } from "@dzrender/api/constants/presets";
import type { ParentNodeData, PresetState, ImageInput, PresetInput } from "./types";

interface UseBranchingFormProps {
    parentNode: ParentNodeData;
}

export function useBranchingForm({ parentNode }: UseBranchingFormProps) {
    // Initialize type: if parent is source_image, default to facade_render
    const initialType = parentNode.type === GENERATION_TYPES.SOURCE_IMAGE
        ? GENERATION_TYPES.FACADE_RENDER
        : parentNode.type;

    // Form state
    const [type, setType] = useState<GenerationType>(initialType);
    const [resolution, setResolution] = useState<Resolution>(
        (parentNode.resolution as Resolution) || RESOLUTIONS["2K"]
    );
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>(
        parentNode.aspectRatio || ASPECT_RATIOS.LANDSCAPE
    );
    const [presets, setPresets] = useState<PresetState>({});
    const [prompt, setPrompt] = useState("");
    const [additionalImageUrl, setAdditionalImageUrl] = useState<string | null>(null);

    // Calculate cost
    const cost = useMemo(() => {
        return calculateGenerationCost(resolution, prompt.length);
    }, [resolution, prompt.length]);

    // Preset handlers
    const togglePreset = useCallback((category: PresetCategory, enabled: boolean) => {
        setPresets(prev => ({
            ...prev,
            [category]: {
                enabled,
                value: prev[category]?.value || PRESET_OPTIONS[category][0]?.value || ""
            }
        }));
    }, []);

    const setPresetValue = useCallback((category: PresetCategory, value: string) => {
        setPresets(prev => ({
            ...prev,
            [category]: { enabled: prev[category]?.enabled || false, value }
        }));
    }, []);

    // Build submission data
    const getSubmissionData = useCallback(() => {
        // Build images array
        const images: ImageInput[] = [];

        if (parentNode.imageUrl) {
            images.push({ imageUrl: parentNode.imageUrl, role: "source" });
        }

        if (additionalImageUrl) {
            images.push({ imageUrl: additionalImageUrl, role: "additional" });
        }

        // Build active presets
        const activePresets: PresetInput[] = Object.entries(presets)
            .filter(([_, preset]) => preset?.enabled && preset?.value)
            .map(([category, preset]) => ({
                category: category as PresetCategory,
                value: preset!.value,
            }));

        return {
            type,
            resolution,
            aspectRatio,
            images,
            presets: activePresets.length > 0 ? activePresets : undefined,
            prompt: prompt || undefined,
        };
    }, [type, resolution, aspectRatio, presets, prompt, parentNode.imageUrl, additionalImageUrl]);

    return {
        // State
        type,
        resolution,
        aspectRatio,
        presets,
        prompt,
        additionalImageUrl,
        cost,

        // Setters
        setType,
        setResolution,
        setAspectRatio,
        setPrompt,
        setAdditionalImageUrl,

        // Preset helpers
        togglePreset,
        setPresetValue,

        // Submission
        getSubmissionData,
    };
}
