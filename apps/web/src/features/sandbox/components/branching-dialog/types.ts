import type { GenerationType, Resolution, AspectRatio } from "@dzrender/api/constants/generations";
import type { PresetCategory } from "@dzrender/api/constants/presets";

// Parent node data passed to the dialog
export interface ParentNodeData {
    id: string;
    imageUrl: string | null;
    type: GenerationType;
    resolution: string;
    aspectRatio: AspectRatio | null;
}

// Props for the main dialog
export interface BranchingDialogProps {
    parentNode: ParentNodeData;
    projectId: string;
    userCredits?: number;
}

// Preset state for form
export interface PresetValue {
    enabled: boolean;
    value: string;
}

export type PresetState = Partial<Record<PresetCategory, PresetValue>>;

// Form state
export interface BranchingFormState {
    type: GenerationType;
    resolution: Resolution;
    aspectRatio: AspectRatio;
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

// Preset input for API
export interface PresetInput {
    category: PresetCategory;
    value: string;
}
