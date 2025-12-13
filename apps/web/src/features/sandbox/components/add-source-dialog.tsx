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
import { UploadDropzone } from "@/utils/uploadthing";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface AddSourceDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId: string;
}

export function AddSourceDialog({ open, onOpenChange, projectId }: AddSourceDialogProps) {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [name, setName] = useState("");

    const trpc = useTRPC();
    const queryClient = useQueryClient()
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
                    {!imageUrl ? (
                        <div className="border-2 border-dashed rounded-lg p-4 hover:bg-muted/50 transition-colors">
                            <UploadDropzone
                                endpoint="uploadImage"
                                onClientUploadComplete={(res) => {
                                    if (res?.[0]) {
                                        setImageUrl(res[0].url);
                                        toast.success("Image téléchargée");
                                    }
                                }}
                                onUploadError={(error: Error) => {
                                    toast.error(`Erreur: ${error.message}`);
                                }}
                                appearance={{
                                    button: "bg-primary text-primary-foreground hover:bg-primary/90",
                                    container: "w-full h-48",
                                }}
                            />
                        </div>
                    ) : (
                        <div className="relative rounded-lg overflow-hidden border aspect-video bg-muted">
                            <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                            <Button
                                variant="destructive"
                                size="sm"
                                className="absolute top-2 right-2"
                                onClick={() => setImageUrl(null)}
                            >
                                Changer
                            </Button>
                        </div>
                    )}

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
                    <Button onClick={handleSubmit} disabled={!imageUrl || createSource.isPending}>
                        {createSource.isPending ? "Ajout..." : "Ajouter au projet"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
