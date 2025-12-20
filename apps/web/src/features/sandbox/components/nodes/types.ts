export type SandboxGenerationStatus = "pending" | "completed" | "failed";

interface BaseNodeData extends Record<string, unknown> {
    id: string;
    projectId: string;
    prompt: string | null;
    imageUrl: string | null;
    type: string;
}

export interface SourceNodeData extends BaseNodeData {
    type: "source_image";
}

export interface GenerationNodeData extends BaseNodeData {
    status: SandboxGenerationStatus | null;
    resolution: string | null;
    aspectRatio: string | null;
    sourceImageUrl: string | null;
}
