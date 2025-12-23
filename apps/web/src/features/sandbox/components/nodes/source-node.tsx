import { memo, useState } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Image as ImageIcon, ImageOff, Expand, GitBranch, Download, Trash2, Loader2 } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn, downloadImage } from '@/lib/utils'
import { toast } from 'sonner'
import { useTRPC } from '@/utils/trpc'
import { useMutation } from '@tanstack/react-query'
import { BranchingDialog } from '../branching-dialog'
import type { SourceNodeData } from './types'
import type { ResolutionId } from '@dzrender/config/client'
import { Route } from "@/routes/__root"


// Constants
const PROMPT_TRUNCATE_LENGTH = 60
const PROMPT_SHOW_TOOLTIP_LENGTH = 30

type SourceNode = Node<SourceNodeData>
type SourceNodeProps = NodeProps<SourceNode>

// Helper to truncate prompt
function truncatePrompt(text: string | null, maxLength: number): string {
    if (!text) return 'Image importée'
    const trimmed = text.trim()
    if (trimmed.length <= maxLength) return trimmed
    return trimmed.slice(0, maxLength).trim() + '...'
}

export const SourceNode = memo(({ data, id, selected }: SourceNodeProps) => {
    const [imageError, setImageError] = useState(false)
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

    const trpc = useTRPC()
    const queryClient = Route.useRouteContext().queryClient;

    const deleteGeneration = useMutation({
        ...trpc.generations.delete.mutationOptions(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: trpc.projects.getById.queryKey({ id: data.projectId }) })
            toast.success('Image source supprimée')
            setDeleteDialogOpen(false)
        },
        onError: (error) => {
            toast.error(error.message)
        },
    })

    const hasImage = Boolean(data.imageUrl) && !imageError
    const promptPreview = truncatePrompt(data.prompt, PROMPT_TRUNCATE_LENGTH)
    const hasLongPrompt = (data.prompt?.length ?? 0) > PROMPT_SHOW_TOOLTIP_LENGTH
    const imageAlt = data.prompt?.trim() || 'Image source'

    const handleImageError = () => {
        setImageError(true)
    }

    const handleDownload = async () => {
        if (!data.imageUrl) return
        const success = await downloadImage(data.imageUrl, `dzrender-source-${Date.now()}.png`)
        if (success) {
            toast.success('Image téléchargée')
        } else {
            toast.error('Échec du téléchargement')
        }
    }

    const handleDelete = () => {
        deleteGeneration.mutate({ id: data.id })
    }

    const parentNodeData = {
        id,
        imageUrl: data.imageUrl,
        type: "source_image" as const,
        resolution: "2K" as ResolutionId,
        aspectRatio: null,
    }

    const promptElement = (
        <p className="text-xs text-muted-foreground line-clamp-2 font-medium">
            {promptPreview}
        </p>
    )

    const deleteButton = (
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
            <AlertDialogTrigger asChild>
                <Button size="sm" variant="destructive" className="gap-1.5">
                    <Trash2 className="h-3.5 w-3.5" />
                    Supprimer
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Supprimer l'image source ?</AlertDialogTitle>
                    <AlertDialogDescription>
                        Cette action est irréversible. L'image source et tous les fichiers associés seront définitivement supprimés.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={deleteGeneration.isPending}>
                        Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={deleteGeneration.isPending}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                        {deleteGeneration.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Suppression...
                            </>
                        ) : (
                            'Supprimer'
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )

    return (
        <Card
            className={cn(
                "group relative w-60 shadow-lg",
                selected && "ring-2 ring-primary"
            )}
            aria-selected={Boolean(selected)}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-2">
                <div className="flex items-center gap-1.5">
                    <div className="p-1 rounded bg-primary/10 text-primary" aria-hidden>
                        <ImageIcon className="h-3 w-3" />
                    </div>
                    <CardTitle className="text-xs">Source</CardTitle>
                </div>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    Original
                </Badge>
            </CardHeader>

            <CardContent className="p-0">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    {hasImage ? (
                        <img
                            src={data.imageUrl ?? undefined}
                            alt={imageAlt}
                            loading="lazy"
                            onError={handleImageError}
                            className="h-full w-full object-cover"
                        />
                    ) : imageError ? (
                        <div className="flex h-full flex-col items-center justify-center gap-1.5 text-muted-foreground">
                            <ImageOff className="h-6 w-6" />
                            <span className="text-xs font-medium">Image indisponible</span>
                        </div>
                    ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
                            Aucune image
                        </div>
                    )}

                    {/* Hover overlay with actions */}
                    {hasImage && (
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            {/* View Dialog */}
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button size="sm" variant="secondary" className="h-8 gap-1.5 hover:bg-secondary">
                                        <Expand className="h-3.5 w-3.5" />
                                        Voir
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="!w-auto !max-w-[95vw] max-h-[95vh] p-0 overflow-hidden bg-background border">
                                    <DialogTitle className="sr-only">Image source</DialogTitle>
                                    <div className="relative flex flex-col">
                                        {data.imageUrl && (
                                            <img
                                                src={data.imageUrl}
                                                alt={imageAlt}
                                                className="max-h-[calc(95vh-80px)] w-auto object-contain"
                                            />
                                        )}
                                        <div className="flex items-center justify-between p-4 border-t bg-background">
                                            <Badge variant="secondary">Original</Badge>
                                            <div className="flex gap-2">
                                                <Button size="sm" variant="secondary" onClick={handleDownload} className="gap-1.5">
                                                    <Download className="h-3.5 w-3.5" />
                                                    Télécharger
                                                </Button>
                                                {deleteButton}
                                                <BranchingDialog
                                                    parentNode={parentNodeData}
                                                    projectId={data.projectId}
                                                    trigger={
                                                        <Button size="sm" className="gap-1.5">
                                                            <GitBranch className="h-3.5 w-3.5" />
                                                            Créer une variante
                                                        </Button>
                                                    }
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </DialogContent>
                            </Dialog>

                            {/* Branch Dialog */}
                            <BranchingDialog
                                parentNode={parentNodeData}
                                projectId={data.projectId}
                                trigger={
                                    <Button size="sm" className="h-8 gap-1.5 hover:bg-primary">
                                        <GitBranch className="h-3.5 w-3.5" />
                                        Brancher
                                    </Button>
                                }
                            />
                        </div>
                    )}
                </div>
            </CardContent>

            <CardFooter className="p-3 pt-2">
                {hasLongPrompt && data.prompt ? (
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                {promptElement}
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="max-w-[280px]">
                                <p className="text-xs">{data.prompt}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                ) : (
                    promptElement
                )}
            </CardFooter>

            <Handle
                type="source"
                position={Position.Bottom}
                className="!bg-primary !w-2.5 !h-2.5 !border-2 !border-background"
            />
        </Card>
    )
})

SourceNode.displayName = 'SourceNode'
