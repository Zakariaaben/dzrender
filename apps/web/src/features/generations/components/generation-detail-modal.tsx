import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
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
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    Image as ImageIcon,
    Layers,
    Home,
    Box,
    Maximize,
    Sparkles,
    Clock,
    CheckCircle2,
    XCircle,
    FolderOpen,
    ExternalLink,
    Calendar,
    Coins,
    Download,
    Trash2,
    Loader2,
} from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useTRPC } from '@/utils/trpc'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { downloadImage } from '@/lib/utils'
import {
    getGenerationTypeById,
    getPresetCategoryById,
    type GenerationTypeId,
    type PresetCategoryId,
} from '@dzrender/config/client'
import type { inferRouterOutputs } from '@trpc/server'
import type { AppRouter } from '@dzrender/api/routers/index'
import { Route } from '@/routes/__root'
import { ComparisonSlider } from '@/features/landing/components/comparison-slider'

type Generation = inferRouterOutputs<AppRouter>['generations']['getAll'][number]

interface GenerationDetailModalProps {
    generation: Generation | null
    open: boolean
    onOpenChange: (open: boolean) => void
}

const TYPE_ICONS: Record<string, React.ReactNode> = {
    source_image: <ImageIcon className="h-4 w-4" />,
    plan_2d_to_3d: <Layers className="h-4 w-4" />,
    facade_render: <Home className="h-4 w-4" />,
    interior_iso: <Box className="h-4 w-4" />,
    exterior_render: <Maximize className="h-4 w-4" />,
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive'; icon: React.ReactNode }> = {
    pending: { label: 'En cours', variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
    completed: { label: 'Terminé', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
    failed: { label: 'Échoué', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
}

export function GenerationDetailModal({ generation, open, onOpenChange }: GenerationDetailModalProps) {
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const trpc = useTRPC()
    const queryClient = Route.useRouteContext().queryClient;

    const deleteGeneration = useMutation({
        ...trpc.generations.delete.mutationOptions(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: trpc.generations.getAll.queryKey() })
            toast.success('Génération supprimée')
            setDeleteDialogOpen(false)
            onOpenChange(false)
        },
        onError: (error) => {
            toast.error(error.message)
        },
    })

    if (!generation) return null

    const resultImage = generation.images?.find(img => img.role === 'result')
    const sourceImage = generation.images?.find(img => img.role === 'source')
    const additionalImages = generation.images?.filter(img => img.role === 'additional') || []
    const displayImage = resultImage?.imageUrl || sourceImage?.imageUrl
    const statusConfig = STATUS_CONFIG[generation.status] || STATUS_CONFIG.pending

    // Get type info from config
    const typeConfig = getGenerationTypeById(generation.type as GenerationTypeId)

    // Parse presets from JSONB (now Record<PresetCategoryId, string>)
    const presetsEntries = generation.presets
        ? Object.entries(generation.presets as Record<string, string>)
        : []

    const handleDownload = async () => {
        if (!displayImage) return
        const success = await downloadImage(displayImage, `dzrender-${generation.type}-${Date.now()}.png`)
        if (success) {
            toast.success('Image téléchargée')
        } else {
            toast.error('Échec du téléchargement')
        }
    }

    const handleDelete = () => {
        deleteGeneration.mutate({ id: generation.id })
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange} >
            <DialogContent className="max-h-[90vh] w-[90vw] max-w-3xl sm:max-w-3xl p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2">
                        {TYPE_ICONS[generation.type] || <Sparkles className="h-4 w-4" />}
                        {typeConfig?.label || generation.type}
                    </DialogTitle>
                </DialogHeader>

                <ScrollArea className="max-h-[calc(90vh-80px)]">
                    <div className="space-y-6 p-6 pt-4">
                        <div className="rounded-lg overflow-hidden bg-muted relative group">
                            {sourceImage && resultImage ? (
                                <>
                                    <ComparisonSlider
                                        beforeImage={sourceImage.imageUrl}
                                        afterImage={resultImage.imageUrl}
                                        beforeLabel="Source"
                                        afterLabel="Résultat"
                                        aspectRatio="16/10"
                                        className="rounded-none"
                                    />
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                                        <Button size="sm" variant="secondary" onClick={handleDownload} className="gap-1.5">
                                            <Download className="h-3.5 w-3.5" />
                                            Télécharger
                                        </Button>
                                    </div>
                                </>
                            ) : displayImage ? (
                                <>
                                    <img
                                        src={displayImage}
                                        alt="Generation result"
                                        className="max-h-72 w-full object-contain"
                                    />
                                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Button size="sm" variant="secondary" onClick={handleDownload} className="gap-1.5">
                                            <Download className="h-3.5 w-3.5" />
                                            Télécharger
                                        </Button>
                                    </div>
                                </>
                            ) : (
                                <div className="h-40 w-full flex items-center justify-center">
                                    <ImageIcon className="h-12 w-12 text-muted-foreground" />
                                </div>
                            )}
                        </div>

                        {/* Status et métadonnées */}
                        <div className="flex flex-wrap gap-2">
                            <Badge variant={statusConfig.variant} className="gap-1">
                                {statusConfig.icon}
                                {statusConfig.label}
                            </Badge>
                            <Badge variant="outline">{generation.resolution}</Badge>
                            {generation.aspectRatio && (
                                <Badge variant="outline">{generation.aspectRatio}</Badge>
                            )}
                            <Badge variant="outline" className="gap-1">
                                <Coins className="h-3 w-3" />
                                {generation.cost} crédit{generation.cost > 1 ? 's' : ''}
                            </Badge>
                            <Badge variant="outline" className="gap-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(generation.createdAt).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </Badge>
                        </div>

                        <Separator />

                        {/* Prompt - now a direct column on generation */}
                        {generation.prompt && (
                            <div className="min-w-0">
                                <h4 className="text-sm font-medium mb-2">Prompt</h4>
                                <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md break-all">
                                    {generation.prompt}
                                </p>
                            </div>
                        )}

                        {/* Presets - now JSONB Record<PresetCategoryId, string> */}
                        {presetsEntries.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Presets</h4>
                                <div className="flex flex-wrap gap-2">
                                    {presetsEntries.map(([category, value]) => {
                                        const categoryConfig = getPresetCategoryById(category as PresetCategoryId)
                                        return (
                                            <Badge key={category} variant="secondary">
                                                {categoryConfig?.label || category}: {value}
                                            </Badge>
                                        )
                                    })}
                                </div>
                            </div>
                        )}

                        {additionalImages.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Images additionnelles</h4>
                                <div className="flex gap-2 flex-wrap">
                                    {additionalImages.map((img, idx) => (
                                        <div key={idx} className="w-20 h-20 rounded-md overflow-hidden bg-muted">
                                            <img
                                                src={img.imageUrl}
                                                alt={img.description || 'Additional'}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Bouton vers le projet */}
                        {generation.project && (
                            <>
                                <Separator />
                                <Button asChild variant="outline" className="w-full gap-2">
                                    <Link to="/dashboard/project/$projectId" params={{ projectId: generation.project.id }}>
                                        <FolderOpen className="h-4 w-4" />
                                        Aller vers le projet "{generation.project.name}"
                                        <ExternalLink className="h-4 w-4 ml-auto" />
                                    </Link>
                                </Button>
                            </>
                        )}

                        {/* Delete button */}
                        <Separator />
                        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" className="w-full gap-2">
                                    <Trash2 className="h-4 w-4" />
                                    Supprimer cette génération
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Supprimer la génération ?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Cette action est irréversible. La génération et tous les fichiers associés seront définitivement supprimés.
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
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
