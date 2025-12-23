import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploader } from "@/features/generation";
import { useMutation } from "@tanstack/react-query";
import { Route } from "@/routes/__root"


interface AddSourceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
}

export function AddSourceDialog({ open, onOpenChange, projectId }: AddSourceDialogProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [name, setName] = useState("");
    const [isUploading, setIsUploading] = useState(false);

    const trpc = useTRPC();
    const queryClient = Route.useRouteContext().queryClient;
    const createSource = useMutation({
        ...trpc.generations.createSource.mutationOptions(),

        onSuccess: () => {
            toast.success("Source ajoutée avec succès");
            onOpenChange(false);
            setImageUrl(null);
            setName("");
            queryClient.invalidateQueries({ queryKey: trpc.projects.getById.queryKey({ id: projectId }) });
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleSubmit = () => {
        if (!imageUrl) return;
        createSource.mutate({
            projectId,
            imageUrl,
            name: name || "Image Source",
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Ajouter une image source</DialogTitle>
                    <DialogDescription>
                        Importez une image (plan, croquis, photo) pour commencer une nouvelle branche.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <ImageUploader
                        previewUrl={imageUrl}
                        onPreviewChange={() => { }}
                        onUploadStart={() => setIsUploading(true)}
                        onUploadSuccess={(url) => {
                            setImageUrl(url);
                            setIsUploading(false);
                            toast.success("Image téléchargée");
                        }}
                        onUploadError={(error) => {
                            setIsUploading(false);
                            toast.error(`Erreur: ${error}`);
                        }}
                    />

                    <div className="grid gap-2">
                        <Label htmlFor="source-name">Nom (Optionnel)</Label>
                        <Input
                            id="source-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ex: Plan RDC, Façade Sud..."
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button onClick={handleSubmit} disabled={!imageUrl || createSource.isPending || isUploading}>
                        {createSource.isPending ? "Ajout..." : "Ajouter au projet"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
