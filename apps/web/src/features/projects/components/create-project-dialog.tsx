import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Route } from "@/routes/__root"

const MAX_PROJECTS = 20;

interface CreateProjectDialogProps {
    onSuccess?: () => void;
}

export function CreateProjectDialog({ onSuccess }: CreateProjectDialogProps) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [globalPrompt, setGlobalPrompt] = useState("");
    
    const trpc = useTRPC();
    const queryClient = Route.useRouteContext().queryClient;
    const { data: projects } = useQuery(trpc.projects.getAll.queryOptions());
    
    const createProject = useMutation(
        {
            ...trpc.projects.create.mutationOptions(),
            onSuccess: () => {
                toast.success("Projet créé avec succès");
                setOpen(false);
                setName("");
                setDescription("");
                setGlobalPrompt("");
                queryClient.invalidateQueries({ queryKey: trpc.projects.getAll.queryKey() });
                onSuccess?.();
            },
            onError: (error) => {
                toast.error(error.message);
            },
        });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createProject.mutate({
            name,
            description: description || undefined,
            globalPrompt: globalPrompt || undefined,
        });
    };

    const isLimitReached = (projects?.length ?? 0) >= MAX_PROJECTS;

    const handleOpenChange = (open: boolean) => {
        if (!open || !isLimitReached) {
            setOpen(open);
        } else {
            toast.error(`Vous avez atteint la limite de ${MAX_PROJECTS} projets. Supprimez un projet existant pour en créer un nouveau.`);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button className="gap-2" disabled={isLimitReached}>
                    <Plus className="h-4 w-4" />
                    Nouveau Projet
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Créer un projet</DialogTitle>
                        <DialogDescription>
                            Organisez vos générations dans des projets.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nom</Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Mon super projet"
                                required
                                maxLength={100}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Description optionnelle..."
                                maxLength={1000}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="globalPrompt">Prompt par défaut</Label>
                            <Textarea
                                id="globalPrompt"
                                value={globalPrompt}
                                onChange={(e) => setGlobalPrompt(e.target.value)}
                                placeholder="Ce prompt sera pré-rempli pour les générations de ce projet..."
                                className="min-h-[100px]"
                                maxLength={2000}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="submit" disabled={createProject.isPending}>
                            {createProject.isPending ? "Création..." : "Créer le projet"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
