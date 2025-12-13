import {
    getGenerationTypeById,
    type GenerationTypeId,
    type AspectRatioId,
} from "@dzrender/config/client";

export interface SourceTabContentProps {
    imageUrl: string | null;
    type: GenerationTypeId;
    resolution: string;
    aspectRatio: AspectRatioId | null;
}

export function SourceTabContent({ imageUrl, type, resolution, aspectRatio }: SourceTabContentProps) {
    const generationType = getGenerationTypeById(type);
    
    return (
        <div className="flex flex-col items-center gap-4">
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt="Image source"
                    className="max-h-[400px] w-auto rounded-lg object-contain"
                />
            ) : (
                <div className="flex h-[300px] w-full items-center justify-center rounded-lg border-2 border-dashed">
                    <p className="text-muted-foreground">Aucune image source</p>
                </div>
            )}
            <div className="flex gap-2 text-sm text-muted-foreground">
                <span className="px-2 py-1 rounded bg-secondary">
                    {generationType.label}
                </span>
                <span className="px-2 py-1 rounded bg-secondary">
                    {resolution}
                </span>
                {aspectRatio && (
                    <span className="px-2 py-1 rounded bg-secondary">
                        {aspectRatio}
                    </span>
                )}
            </div>
        </div>
    );
}
