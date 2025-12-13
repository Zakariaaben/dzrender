import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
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
} from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { useTRPC } from '@/utils/trpc'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useState, useEffect } from 'react'
import type { inferRouterOutputs } from '@trpc/server'
import type { AppRouter } from '@dzrender/api/routers/index'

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
    custom: <Sparkles className="h-4 w-4" />,
}

const TYPE_LABELS: Record<string, string> = {
    source_image: 'Image Source',
    plan_2d_to_3d: 'Plan 2D → 3D',
    facade_render: 'Rendu Facade',
    interior_iso: 'Intérieur Isométrique',
    exterior_render: 'Rendu Extérieur',
    custom: 'Personnalisé',
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive'; icon: React.ReactNode }> = {
    pending: { label: 'En cours', variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
    completed: { label: 'Terminé', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
    failed: { label: 'Échoué', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
}

const PRESET_CATEGORY_LABELS: Record<string, string> = {
    style: 'Style',
    lighting: 'Éclairage',
    season: 'Saison',
    weather: 'Météo',
    material: 'Matériau',
}

export function GenerationDetailModal({ generation, open, onOpenChange }: GenerationDetailModalProps) {
    const trpc = useTRPC()
    const queryClient = useQueryClient()
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

    const { data: projects } = useQuery(trpc.projects.getAll.queryOptions())

    const assignToProject = useMutation({
        ...trpc.generations.assignToProject.mutationOptions(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: trpc.generations.getAll.queryKey() })
            toast.success(selectedProjectId ? 'Génération assignée au projet' : 'Génération retirée du projet')
            onOpenChange(false)
        },
        onError: (error) => {
            toast.error(error.message)
        },
    })

    // Reset selected project when modal opens with new generation
    useEffect(() => {
        if (generation) {
            setSelectedProjectId(generation.project?.id || null)
        }
    }, [generation?.id])

    if (!generation) return null

    const resultImage = generation.images?.find(img => img.role === 'result')
    const sourceImage = generation.images?.find(img => img.role === 'source')
    const additionalImages = generation.images?.filter(img => img.role === 'additional') || []
    const displayImage = resultImage?.imageUrl || sourceImage?.imageUrl
    const statusConfig = STATUS_CONFIG[generation.status] || STATUS_CONFIG.pending

    const handleAssign = () => {
        assignToProject.mutate({
            generationId: generation.id,
            projectId: selectedProjectId,
        })
    }

    const hasProjectChanged = selectedProjectId !== (generation.project?.id || null)

    return (
        <Dialog open={open} onOpenChange={onOpenChange} >
            <DialogContent className="max-h-[90vh] w-[90vw] max-w-3xl sm:max-w-3xl p-0">
                <DialogHeader className="p-6 pb-0">
                    <DialogTitle className="flex items-center gap-2">
                        {TYPE_ICONS[generation.type]}
                        {TYPE_LABELS[generation.type] || generation.type}
                    </DialogTitle>
                </DialogHeader>

                <ScrollArea className="max-h-[calc(90vh-80px)]">
                    <div className="space-y-6 p-6 pt-4">
                        {/* Image principale */}
                        <div className="rounded-lg overflow-hidden bg-muted flex items-center justify-center">
                            {displayImage ? (
                                <img
                                    src={displayImage}
                                    alt="Generation result"
                                    className="max-h-72 w-full object-contain"
                                />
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

                        {/* Prompt */}
                        {generation.prompt?.content && (
                            <div className="min-w-0">
                                <h4 className="text-sm font-medium mb-2">Prompt</h4>
                                <p className="text-sm text-muted-foreground bg-muted p-3 rounded-md break-all">
                                    {generation.prompt.content}
                                </p>
                            </div>
                        )}

                        {/* Presets */}
                        {generation.presets && generation.presets.length > 0 && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Presets</h4>
                                <div className="flex flex-wrap gap-2">
                                    {generation.presets.map((preset, idx) => (
                                        <Badge key={idx} variant="secondary">
                                            {PRESET_CATEGORY_LABELS[preset.category] || preset.category}: {preset.value}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Images source et additionnelles */}
                        {(sourceImage || additionalImages.length > 0) && (
                            <div>
                                <h4 className="text-sm font-medium mb-2">Images de référence</h4>
                                <div className="flex gap-2 flex-wrap">
                                    {sourceImage && (
                                        <div className="w-20 h-20 rounded-md overflow-hidden bg-muted">
                                            <img
                                                src={sourceImage.imageUrl}
                                                alt="Source"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}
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

                        <Separator />

                        {/* Assignation projet */}
                        <div>
                            <h4 className="text-sm font-medium mb-2">Projet</h4>
                            <div className="flex items-center gap-3">
                                <Select
                                    value={selectedProjectId || 'none'}
                                    onValueChange={(value) => setSelectedProjectId(value === 'none' ? null : value)}
                                >
                                    <SelectTrigger className="flex-1">
                                        <SelectValue placeholder="Sélectionner un projet" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            <span className="text-muted-foreground">Sans projet</span>
                                        </SelectItem>
                                        {projects?.map((project) => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {hasProjectChanged && (
                                    <Button
                                        onClick={handleAssign}
                                        disabled={assignToProject.isPending}
                                        size="sm"
                                    >
                                        {assignToProject.isPending ? 'Enregistrement...' : 'Enregistrer'}
                                    </Button>
                                )}
                            </div>
                        </div>

                        {/* Bouton vers le projet */}
                        {generation.project && (
                            <Button asChild variant="outline" className="w-full gap-2">
                                <Link to="/dashboard/project/$projectId" params={{ projectId: generation.project.id }}>
                                    <FolderOpen className="h-4 w-4" />
                                    Aller vers le projet "{generation.project.name}"
                                    <ExternalLink className="h-4 w-4 ml-auto" />
                                </Link>
                            </Button>
                        )}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
