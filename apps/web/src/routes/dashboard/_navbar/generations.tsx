import { createFileRoute } from '@tanstack/react-router'
import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command'
import { Button } from '@/components/ui/button'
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
    Filter,
    X,
    Check,
    ChevronsUpDown
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'
import { GenerationDetailModal } from '@/features/generations'
import { ExpirationWarning } from '@/features/projects'
import type { inferRouterOutputs } from '@trpc/server'
import type { AppRouter } from '@dzrender/api/routers/index'

export const Route = createFileRoute('/dashboard/_navbar/generations')({
    component: GenerationsPage,
})

type Generation = inferRouterOutputs<AppRouter>['generations']['getAll'][number]

// Project Filter Combobox Component
interface ProjectFilterComboboxProps {
    projects: { id: string; name: string }[]
    value: string
    onChange: (value: string) => void
}

function ProjectFilterCombobox({ projects, value, onChange }: ProjectFilterComboboxProps) {
    const [open, setOpen] = useState(false)

    const getDisplayLabel = () => {
        if (value === 'all') return 'Tous les projets'
        if (value === 'none') return 'Sans projet'
        const project = projects.find((p) => p.id === value)
        return project?.name ?? 'Tous les projets'
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className={cn(
                        "inline-flex items-center gap-1.5 text-sm transition-colors hover:text-foreground",
                        value !== 'all' ? "text-foreground" : "text-muted-foreground"
                    )}
                >
                    <FolderOpen className="h-3.5 w-3.5" />
                    <span className="underline underline-offset-4 decoration-dashed">
                        {getDisplayLabel()}
                    </span>
                    <ChevronsUpDown className="h-3 w-3 opacity-50" />
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0" align="start">
                <Command>
                    <CommandInput placeholder="Rechercher un projet..." />
                    <CommandList>
                        <CommandEmpty>Aucun projet trouvé.</CommandEmpty>
                        <CommandGroup>
                            <CommandItem
                                value="all"
                                onSelect={() => {
                                    onChange('all')
                                    setOpen(false)
                                }}
                            >
                                <Check
                                    className={cn(
                                        "mr-2 h-4 w-4",
                                        value === 'all' ? "opacity-100" : "opacity-0"
                                    )}
                                />
                                Tous les projets
                            </CommandItem>
                            <CommandItem
                                value="none"
                                onSelect={() => {
                                    onChange('none')
                                    setOpen(false)
                                }}
                            >
                                <Check
                                    className={cn(
                                        "mr-2 h-4 w-4",
                                        value === 'none' ? "opacity-100" : "opacity-0"
                                    )}
                                />
                                Sans projet
                            </CommandItem>
                            {projects.map((project) => (
                                <CommandItem
                                    key={project.id}
                                    value={project.name}
                                    onSelect={() => {
                                        onChange(project.id)
                                        setOpen(false)
                                    }}
                                >
                                    <Check
                                        className={cn(
                                            "mr-2 h-4 w-4",
                                            value === project.id ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                    {project.name}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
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
    plan_2d_to_3d: 'Plan 2D -> 3D',
    facade_render: 'Facade',
    interior_iso: 'Interieur Iso',
    exterior_render: 'Exterieur',
    custom: 'Personnalise',
}

const STATUS_CONFIG: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive'; icon: React.ReactNode }> = {
    pending: { label: 'En cours', variant: 'secondary', icon: <Clock className="h-3 w-3" /> },
    completed: { label: 'Termine', variant: 'default', icon: <CheckCircle2 className="h-3 w-3" /> },
    failed: { label: 'Echoue', variant: 'destructive', icon: <XCircle className="h-3 w-3" /> },
}

function GenerationsPage() {
    const trpc = useTRPC()
    const { data: generations, isLoading } = useQuery(trpc.generations.getAll.queryOptions())
    const { data: projects } = useQuery(trpc.projects.getAll.queryOptions())
    const [selectedGeneration, setSelectedGeneration] = useState<Generation | null>(null)

    // Filters
    const [typeFilter, setTypeFilter] = useState<string>('all')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [projectFilter, setProjectFilter] = useState<string>('all')

    const filteredGenerations = useMemo(() => {
        if (!generations) return []

        return generations.filter((gen) => {
            if (typeFilter !== 'all' && gen.type !== typeFilter) return false
            if (statusFilter !== 'all' && gen.status !== statusFilter) return false
            if (projectFilter === 'none' && gen.project !== null) return false
            if (projectFilter !== 'all' && projectFilter !== 'none' && gen.project?.id !== projectFilter) return false
            return true
        })
    }, [generations, typeFilter, statusFilter, projectFilter])

    const hasActiveFilters = typeFilter !== 'all' || statusFilter !== 'all' || projectFilter !== 'all'

    const clearFilters = () => {
        setTypeFilter('all')
        setStatusFilter('all')
        setProjectFilter('all')
    }

    if (isLoading) {
        return (
            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div>
                    <Skeleton className="h-8 w-40" />
                    <Skeleton className="mt-2 h-4 w-64" />
                </div>
                <div className="flex gap-3">
                    <Skeleton className="h-9 w-[140px]" />
                    <Skeleton className="h-9 w-[140px]" />
                    <Skeleton className="h-9 w-40" />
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
        <div className="space-y-4 sm:space-y-6 p-4 sm:p-6 lg:p-8">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">Generations</h1>
                <p className="text-sm text-muted-foreground">
                    Toutes vos generations d'images.
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Filter className="h-4 w-4" />
                    <span>Filtres</span>
                </div>

                <div className="flex flex-wrap gap-2 sm:gap-3">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger className="w-full sm:w-[160px] h-9">
                            <SelectValue placeholder="Type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les types</SelectItem>
                            {Object.entries(TYPE_LABELS).map(([value, label]) => (
                                <SelectItem key={value} value={value}>
                                    <span className="flex items-center gap-2">
                                        {TYPE_ICONS[value]}
                                        {label}
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-full sm:w-[160px] h-9">
                            <SelectValue placeholder="Statut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Tous les statuts</SelectItem>
                            {Object.entries(STATUS_CONFIG).map(([value, config]) => (
                                <SelectItem key={value} value={value}>
                                    <span className="flex items-center gap-2">
                                        {config.icon}
                                        {config.label}
                                    </span>
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <ProjectFilterCombobox
                        projects={projects ?? []}
                        value={projectFilter}
                        onChange={setProjectFilter}
                    />

                    {hasActiveFilters && (
                        <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 px-2 text-muted-foreground">
                            <X className="h-4 w-4 mr-1" />
                            Effacer
                        </Button>
                    )}
                </div>

                {generations && (
                    <span className="text-sm text-muted-foreground sm:ml-auto">
                        {filteredGenerations.length} / {generations.length} generation{generations.length > 1 ? 's' : ''}
                    </span>
                )}
            </div>

            {!generations?.length ? (
                <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                        <ImageIcon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">Aucune generation</h3>
                    <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
                        Vous n'avez pas encore genere d'images. Creez un projet et commencez a generer !
                    </p>
                </div>
            ) : filteredGenerations.length === 0 ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                        <Filter className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">Aucun resultat</h3>
                    <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
                        Aucune generation ne correspond a vos filtres.
                    </p>
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                        Effacer les filtres
                    </Button>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredGenerations.map((generation) => {
                        const resultImage = generation.images?.find(img => img.role === 'result')
                        const sourceImage = generation.images?.find(img => img.role === 'source')
                        const displayImage = resultImage?.imageUrl || sourceImage?.imageUrl
                        const statusConfig = STATUS_CONFIG[generation.status] || STATUS_CONFIG.pending

                        return (
                            <div
                                key={generation.id}
                                onClick={() => setSelectedGeneration(generation)}
                                className="group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg border bg-card hover:bg-muted cursor-pointer transition-colors"
                            >
                                <div className="flex items-center gap-3 sm:gap-4">
                                    <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-md bg-muted overflow-hidden shrink-0">
                                        {displayImage ? (
                                            <img
                                                src={displayImage}
                                                alt="Generation"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="h-full w-full flex items-center justify-center">
                                                <ImageIcon className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex-1 min-w-0 sm:hidden">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-muted-foreground">
                                                {TYPE_ICONS[generation.type]}
                                            </span>
                                            <span className="font-medium text-sm truncate">
                                                {TYPE_LABELS[generation.type] || generation.type}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <Badge variant={statusConfig.variant} className="gap-1 text-xs">
                                                {statusConfig.icon}
                                                {statusConfig.label}
                                            </Badge>
                                            {generation.project && (
                                                <>
                                                    <Badge variant="outline" className="gap-1 text-xs max-w-[100px] truncate">
                                                        <FolderOpen className="h-3 w-3 shrink-0" />
                                                        <span className="truncate">{generation.project.name}</span>
                                                    </Badge>
                                                    <ExpirationWarning expiresAt={generation.project.expiresAt} className="text-xs" />
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 min-w-0 hidden sm:block">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-muted-foreground group-hover:text-foreground transition-colors">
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
                                    <p className="text-sm text-muted-foreground group-hover:text-foreground/80 transition-colors truncate">
                                        {generation.prompt?.slice(0, 100) + ((generation.prompt?.length ?? 0) > 100 ? '...' : '') || 'Pas de prompt'}
                                    </p>
                                    <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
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

                                <div className="hidden sm:flex items-center gap-2 shrink-0">
                                    {generation.project ? (
                                        <>
                                            <Badge variant="outline" className="gap-1">
                                                <FolderOpen className="h-3 w-3" />
                                                {generation.project.name}
                                            </Badge>
                                            <ExpirationWarning expiresAt={generation.project.expiresAt} />
                                        </>
                                    ) : (
                                        <Badge variant="secondary" className="text-muted-foreground">
                                            Sans projet
                                        </Badge>
                                    )}
                                    <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                </div>

                                <div className="sm:hidden flex items-center justify-between text-xs text-muted-foreground border-t pt-2 mt-1">
                                    <span>{new Date(generation.createdAt).toLocaleDateString('fr-FR', {
                                        day: 'numeric',
                                        month: 'short',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    })}</span>
                                    <span className="flex items-center gap-1">
                                        {generation.resolution}
                                        {generation.aspectRatio && ` • ${generation.aspectRatio}`}
                                    </span>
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
