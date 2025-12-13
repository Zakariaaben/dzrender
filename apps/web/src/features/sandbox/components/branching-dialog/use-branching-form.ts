import { useState, useMemo, useCallback } from "react";
import {
    calculateGenerationCost,
    getPresetOptions,
    type GenerationTypeId,
    type ResolutionId,
    type AspectRatioId,
    type PresetCategoryId,
    type PresetsInput,
} from "@dzrender/config/client";
import type { ParentNodeData, PresetState, ImageInput } from "./types";

interface UseBranchingFormProps {
    parentNode: ParentNodeData;
}

export function useBranchingForm({ parentNode }: UseBranchingFormProps) {
    // Initialize type: if parent is source_image, default to facade_render
    const initialType: GenerationTypeId = parentNode.type === "source_image"
        ? "facade_render"
        : parentNode.type;

    // Form state
    const [type, setType] = useState<GenerationTypeId>(initialType);
    const [resolution, setResolution] = useState<ResolutionId>(
        parentNode.resolution || "2K"
    );
    const [aspectRatio, setAspectRatio] = useState<AspectRatioId>(
        parentNode.aspectRatio || "landscape"
    );
    const [presets, setPresets] = useState<PresetState>({});
    const [prompt, setPrompt] = useState("");
    const [additionalImageUrl, setAdditionalImageUrl] = useState<string | null>(null);

    // Calculate cost
    const cost = useMemo(() => {
        return calculateGenerationCost(resolution, prompt.length);
    }, [resolution, prompt.length]);

    // Preset handlers
    const togglePreset = useCallback((category: PresetCategoryId, enabled: boolean) => {
        const options = getPresetOptions(category);
        setPresets(prev => ({
            ...prev,
            [category]: {
                enabled,
                value: prev[category]?.value || options[0]?.id || ""
            }
        }));
    }, []);

    const setPresetValue = useCallback((category: PresetCategoryId, value: string) => {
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

        // Build active presets as Record<PresetCategoryId, string>
        const activePresets: PresetsInput = {};
        for (const [category, preset] of Object.entries(presets)) {
            if (preset?.enabled && preset?.value) {
                activePresets[category as PresetCategoryId] = preset.value;
            }
        }

        return {
            type,
            resolution,
            aspectRatio,
            images,
            presets: Object.keys(activePresets).length > 0 ? activePresets : undefined,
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
