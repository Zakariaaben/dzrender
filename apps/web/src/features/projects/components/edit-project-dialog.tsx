import { useState, useEffect } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { useMutation } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@dzrender/api/routers/index";
import { Route } from "@/routes/__root"



interface EditProjectDialogProps {
    project: inferRouterOutputs<AppRouter>['projects']['getAll'][number];
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function EditProjectDialog({
    project,
    open,
    onOpenChange,
}: EditProjectDialogProps) {
    const [name, setName] = useState(project.name);
    const [description, setDescription] = useState(project.description || "");
    const [globalPrompt, setGlobalPrompt] = useState(project.globalPrompt || "");

    const queryClient = Route.useRouteContext().queryClient;
    // Reset form when project changes or dialog opens
    useEffect(() => {
        if (open) {
            setName(project.name);
            setDescription(project.description || "");
            setGlobalPrompt(project.globalPrompt || "");
        }
    }, [project, open]);

    const trpc = useTRPC();
    const updateProject = useMutation({
        ...trpc.projects.update.mutationOptions(),
        onSuccess: () => {
            toast.success("Projet mis à jour");
            queryClient.invalidateQueries({ queryKey: trpc.projects.getAll.queryKey() });
            onOpenChange(false);
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        updateProject.mutate({
            id: project.id,
            name,
            description: description || undefined,
            globalPrompt: globalPrompt || undefined,
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Modifier le projet</DialogTitle>
                        <DialogDescription>
                            Modifiez les informations de votre projet.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-name">Nom</Label>
                            <Input
                                id="edit-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Mon super projet"
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="edit-description">Description</Label>
                            <Textarea
                                id="edit-description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Description optionnelle..."
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="edit-globalPrompt">Prompt par défaut</Label>
                            <Textarea
                                id="edit-globalPrompt"
                                value={globalPrompt}
                                onChange={(e) => setGlobalPrompt(e.target.value)}
                                placeholder="Ce prompt sera pré-rempli pour les générations de ce projet..."
                                className="min-h-[100px]"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={updateProject.isPending}>
                            {updateProject.isPending ? "Enregistrement..." : "Enregistrer"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
