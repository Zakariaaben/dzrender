import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";

import { Sparkles, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import {
    getEnabledGenerationTypes,
    getEnabledResolutions,
    getEnabledAspectRatios,
    type AspectRatioId,
    type GenerationTypeId,
    type ResolutionId,
} from "@dzrender/config/client";
import { Route } from "@/routes/__root"


interface GenerationDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    parentId: string;
    projectId: string;
}

export function GenerationDialog({
    open,
    onOpenChange,
    parentId,
    projectId,
}: GenerationDialogProps) {
    const [prompt, setPrompt] = useState("");
    const [type, setType] = useState<GenerationTypeId>("facade_render");
    const [resolution, setResolution] = useState<ResolutionId>("2K");
    const [aspectRatio, setAspectRatio] = useState<AspectRatioId>("landscape");

    const generationTypes = getEnabledGenerationTypes();
    const resolutions = getEnabledResolutions();
    const aspectRatios = getEnabledAspectRatios();

    const trpc = useTRPC();
    const queryClient = Route.useRouteContext().queryClient;
    const createGeneration = useMutation({
        ...trpc.generations.create.mutationOptions(),
        onSuccess: () => {
            toast.success("Génération lancée");
            onOpenChange(false);
            setPrompt("");
            queryClient.invalidateQueries({ queryKey: trpc.projects.getById.queryKey({ id: projectId }) });
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleSubmit = () => {
        createGeneration.mutate({
            projectId,
            parentId,
            type,
            resolution,
            aspectRatio,
            prompt,
            presets: undefined,
            images: [{ imageUrl: "https://placehold.co/600x400", role: "source" as const }],
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Nouvelle Génération</DialogTitle>
                    <DialogDescription>
                        Créez une variation à partir du nœud sélectionné.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">

                    <div className="grid gap-2">
                        <Label>Type de génération</Label>
                        <Select
                            value={type}
                            onValueChange={(v) => setType(v as GenerationTypeId)}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {generationTypes.map((t) => (
                                    <SelectItem key={t.id} value={t.id}>
                                        {t.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Résolution</Label>
                            <Select
                                value={resolution}
                                onValueChange={(v) => setResolution(v as ResolutionId)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {resolutions.map((r) => (
                                        <SelectItem key={r.id} value={r.id}>
                                            {r.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Format</Label>
                            <Select
                                value={aspectRatio}
                                onValueChange={(v) => setAspectRatio(v as AspectRatioId)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {aspectRatios.map((ar) => (
                                        <SelectItem key={ar.id} value={ar.id}>
                                            {ar.label} ({ar.ratio})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label>Prompt</Label>
                        <Textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Décrivez les changements souhaités (ex: façade en brique rouge, style moderne...)"
                            className="min-h-[100px]"
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button
                        onClick={handleSubmit}
                        disabled={createGeneration.isPending || !prompt}
                        className="gap-2"
                    >
                        {createGeneration.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Sparkles className="h-4 w-4" />
                        )}
                        {createGeneration.isPending ? "Lancement..." : "Générer"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
