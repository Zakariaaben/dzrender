import { useState } from "react";
import { useTRPC } from "@/utils/trpc";
import { toast } from "sonner";
import { MoreVertical, Pencil, Trash2, Folder } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditProjectDialog } from "./edit-project-dialog";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useMutation } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@dzrender/api/routers/index";
import { ExpirationWarning } from "./expiration-warning";
import { Route } from "@/routes/__root"



interface ProjectCardProps {
    project: inferRouterOutputs<AppRouter>['projects']['getAll'][number];
}

export function ProjectCard({ project }: ProjectCardProps) {
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const trpc = useTRPC()
    const queryClient = Route.useRouteContext().queryClient;

    const deleteProject = useMutation({
        ...trpc.projects.delete.mutationOptions(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: trpc.projects.getAll.queryKey() });
            toast.success("Projet supprimé");
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    return (
        <>
            <Card className="group relative overflow-hidden transition-all hover:shadow-md">
                <Link
                    to="/dashboard/project/$projectId"
                    params={{ projectId: project.id }}
                    className="absolute inset-0 z-0"
                >
                    <span className="sr-only">Voir le projet {project.name}</span>
                </Link>
                <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-primary">
                                <Folder className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-base font-medium leading-none">
                                    {project.name}
                                </CardTitle>
                                <CardDescription className="mt-1.5 line-clamp-1 text-xs">
                                    Cree le {new Date(project.createdAt).toLocaleDateString()}
                                </CardDescription>
                            </div>
                        </div>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="relative z-10 h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
                                >
                                    <MoreVertical className="h-4 w-4" />
                                    <span className="sr-only">Menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onSelect={() => setIsEditOpen(true)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Modifier
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                    variant="destructive"
                                    onSelect={() => setIsDeleteOpen(true)}
                                >
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Supprimer
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>
                <CardContent>
                    <p className="line-clamp-2 text-sm text-muted-foreground">
                        {project.description || "Aucune description"}
                    </p>
                    <div className="mt-3">
                        <ExpirationWarning expiresAt={project.expiresAt} />
                    </div>
                </CardContent>
            </Card>

            <EditProjectDialog
                project={project}
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
            />

            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Supprimer le projet ?</DialogTitle>
                        <DialogDescription>
                            Cette action est irréversible. Toutes les générations associées à ce projet seront également supprimées.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setIsDeleteOpen(false)}
                        >
                            Annuler
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                deleteProject.mutate({ id: project.id });
                                setIsDeleteOpen(false);
                            }}
                            disabled={deleteProject.isPending}
                        >
                            {deleteProject.isPending ? "Suppression..." : "Supprimer"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
