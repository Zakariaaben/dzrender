import { ImageUploader } from "@/features/generation";
import { toast } from "sonner";

export interface AdditionalTabContentProps {
    imageUrl: string | null;
    onImageChange: (url: string | null) => void;
}

export function AdditionalTabContent({ imageUrl, onImageChange }: AdditionalTabContentProps) {
    return (
        <div className="flex flex-col items-center gap-4">
            <div className="w-full">
                <ImageUploader
                    previewUrl={imageUrl}
                    onPreviewChange={() => {}}
                    onUploadSuccess={(url) => {
                        onImageChange(url);
                        toast.success("Image uploadée avec succès");
                    }}
                    onUploadError={(error) => {
                        toast.error(`Erreur: ${error}`);
                    }}
                />
            </div>
            <p className="text-xs text-muted-foreground text-center">
                Cette image sera envoyée à l'IA comme référence supplémentaire.
                <br />
                Décrivez son utilisation dans le prompt.
            </p>
        </div>
    );
}
