import { createFileRoute } from '@tanstack/react-router'
import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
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
    ExternalLink
} from 'lucide-react'
import { useState } from 'react'
import { GenerationDetailModal } from '@/features/generations'
import type { inferRouterOutputs } from '@trpc/server'
import type { AppRouter } from '@dzrender/api/routers/index'

export const Route = createFileRoute('/dashboard/generations')({
    component: GenerationsPage,
})

type Generation = inferRouterOutputs<AppRouter>['generations']['getAll'][number]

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
    facade_render: 'Facade',
    interior_iso: 'Intérieur Iso',
    exterior_render: 'Extérieur',
    custom: 'Personnalisé',
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive'; icon: React.ReactNode }> = {
    pending: { label: 'En cours', variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
    completed: { label: 'Terminé', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
    failed: { label: 'Échoué', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
}

function GenerationsPage() {
    const trpc = useTRPC()
    const { data: generations, isLoading } = useQuery(trpc.generations.getAll.queryOptions())
    const [selectedGeneration, setSelectedGeneration] = useState<Generation | null>(null)

    if (isLoading) {
        return (
            <div className="space-y-6 p-8">
                <div>
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="mt-2 h-4 w-64" />
                </div>
                <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-20 w-full rounded-lg" />
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6 p-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Générations</h1>
                <p className="text-sm text-muted-foreground">
                    Toutes vos générations d'images.
                </p>
            </div>

            {!generations?.length ? (
                <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <ImageIcon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">Aucune génération</h3>
                    <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
                        Vous n'avez pas encore généré d'images. Créez un projet et commencez à générer !
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {generations.map((generation) => {
                        const resultImage = generation.images?.find(img => img.role === 'result')
                        const sourceImage = generation.images?.find(img => img.role === 'source')
                        const displayImage = resultImage?.imageUrl || sourceImage?.imageUrl
                        const statusConfig = STATUS_CONFIG[generation.status] || STATUS_CONFIG.pending

                        return (
                            <div
                                key={generation.id}
                                onClick={() => setSelectedGeneration(generation)}
                                className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors"
                            >
                                {/* Image thumbnail */}
                                <div className="h-16 w-16 rounded-md bg-muted overflow-hidden">
                                    {displayImage ? (
                                        <img
                                            src={displayImage}
                                            alt="Generation"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center">
                                            <ImageIcon className="h-6 w-6 text-muted-foreground" />
                                        </div>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-muted-foreground">
                                            {TYPE_ICONS[generation.type]}
                                        </span>
                                        <span className="font-medium text-sm">
                                            {TYPE_LABELS[generation.type] || generation.type}
                                        </span>
                                        <Badge variant={statusConfig.variant} className="gap-1">
                                            {statusConfig.icon}
                                            {statusConfig.label}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground truncate">
                                        {generation.prompt?.content.slice(0, 100) + ((generation.prompt?.content?.length ?? 0) > 100 ? '...' : '') || 'Pas de prompt'}
                                    </p>
                                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                        <span>{new Date(generation.createdAt).toLocaleDateString('fr-FR', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}</span>
                                        <span>•</span>
                                        <span>{generation.resolution}</span>
                                        {generation.aspectRatio && (
                                            <>
                                                <span>•</span>
                                                <span>{generation.aspectRatio}</span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Project badge */}
                                <div className="flex items-center gap-2">
                                    {generation.project ? (
                                        <Badge variant="outline" className="gap-1">
                                            <FolderOpen className="h-3 w-3" />
                                            {generation.project.name}
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary" className="text-muted-foreground">
                                            Sans projet
                                        </Badge>
                                    )}
                                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            <GenerationDetailModal
                generation={selectedGeneration}
                open={!!selectedGeneration}
                onOpenChange={(open) => !open && setSelectedGeneration(null)}
            />
        </div>
    )
}
