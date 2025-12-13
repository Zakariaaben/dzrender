import type {
    GenerationTypeId,
    ResolutionId,
    AspectRatioId,
    PresetCategoryId,
} from "@dzrender/config/client";

// Parent node data passed to the dialog
export interface ParentNodeData {
    id: string;
    imageUrl: string | null;
    type: GenerationTypeId;
    resolution: ResolutionId;
    aspectRatio: AspectRatioId | null;
}

// Props for the main dialog
export interface BranchingDialogProps {
    parentNode: ParentNodeData;
    projectId: string;
    userCredits?: number;
    trigger?: React.ReactNode;
}

// Preset state for form
export interface PresetValue {
    enabled: boolean;
    value: string;
}

export type PresetState = Partial<Record<PresetCategoryId, PresetValue>>;

// Form state
export interface BranchingFormState {
    type: GenerationTypeId;
    resolution: ResolutionId;
    aspectRatio: AspectRatioId;
    presets: PresetState;
    prompt: string;
    additionalImageUrl: string | null;
}

// Image input for API
export interface ImageInput {
    imageUrl: string;
    role: "source" | "additional";
    description?: string;
}
