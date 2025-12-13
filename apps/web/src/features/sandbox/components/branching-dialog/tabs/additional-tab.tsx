import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Loader2 } from "lucide-react";
import { UploadDropzone } from "@/utils/uploadthing";
import { toast } from "sonner";

export interface AdditionalTabContentProps {
    imageUrl: string | null;
    onImageChange: (url: string | null) => void;
}

export function AdditionalTabContent({ imageUrl, onImageChange }: AdditionalTabContentProps) {
    const [isUploading, setIsUploading] = useState(false);

    const handleRemoveImage = () => {
        onImageChange(null);
    };

    return (
        <div className="flex flex-col items-center gap-4">
            {imageUrl ? (
                <div className="relative w-full flex justify-center">
                    <img
                        src={imageUrl}
                        alt="Image complémentaire"
                        className="max-h-[300px] w-auto rounded-lg object-contain"
                    />
                    <Button
                        size="sm"
                        variant="secondary"
                        className="absolute top-2 right-2"
                        onClick={handleRemoveImage}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            ) : isUploading ? (
                <div className="flex h-[200px] w-full flex-col items-center justify-center gap-4 rounded-lg border-2 border-dashed border-primary/50 bg-primary/5">
                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                    <p className="text-muted-foreground">Upload en cours...</p>
                </div>
            ) : (
                <UploadDropzone
                    endpoint="uploadImage"
                    onUploadBegin={() => {
                        setIsUploading(true);
                    }}
                    onClientUploadComplete={(res) => {
                        setIsUploading(false);
                        if (res && res[0]) {
                            onImageChange(res[0].ufsUrl);
                            toast.success("Image uploadée avec succès");
                        }
                    }}
                    onUploadError={(error: Error) => {
                        setIsUploading(false);
                        toast.error(`Erreur: ${error.message}`);
                    }}
                    className="w-full border-2 border-dashed rounded-lg ut-button:bg-primary ut-button:text-primary-foreground ut-allowed-content:text-muted-foreground ut-label:text-foreground ut-uploading:cursor-not-allowed"
                    content={{
                        label: "Glissez une image ou cliquez pour uploader",
                        allowedContent: "Images jusqu'à 2MB",
                        button: "Choisir un fichier",
                    }}
                />
            )}
            <p className="text-xs text-muted-foreground text-center">
                Cette image sera envoyée à l'IA comme référence supplémentaire.
                <br />
                Décrivez son utilisation dans le prompt.
            </p>
        </div>
    );
}
