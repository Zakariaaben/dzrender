import { memo, useMemo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Wand2, Loader2, AlertCircle } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { BranchingDialog } from '../branching-dialog'
import type { GenerationNodeData, SandboxGenerationStatus } from './types'
import type { GenerationType, AspectRatio } from '@dzrender/api/constants/generations'

const statusConfig: Record<SandboxGenerationStatus, { variant: "default" | "secondary" | "destructive" | "outline"; label: string }> = {
    pending: { variant: "secondary", label: "En cours" },
    completed: { variant: "default", label: "Terminé" },
    failed: { variant: "destructive", label: "Échec" },
}

type FlowGenerationNode = Node<GenerationNodeData>
type FlowGenerationNodeProps = NodeProps<FlowGenerationNode>

export const GenerationNode = memo(({ data, id, selected }: FlowGenerationNodeProps) => {
    const status: SandboxGenerationStatus = (data.status && statusConfig[data.status])
        ? data.status
        : 'pending'
    const canBranch = status === 'completed' && Boolean(data.imageUrl)
    const promptPreview = data.prompt?.trim() || 'Aucune description'
    const displayType = useMemo(
        () => data.type?.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase()) ?? 'Génération',
        [data.type]
    )

    return (
        <Card
            className={cn(
                "group relative w-80",
                selected && "ring-2 ring-primary/20"
            )}
            aria-selected={Boolean(selected)}
        >
            <Handle
                type="target"
                position={Position.Top}
                className="bg-muted-foreground! w-3! h-3! border-4! border-background!"
            />

            {/* Header */}
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-primary/10 text-primary" aria-hidden>
                        <Wand2 className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-sm truncate max-w-[140px]" title={displayType}>
                        {displayType}
                    </CardTitle>
                </div>
                <Badge variant={statusConfig[status].variant}>
                    {statusConfig[status].label}
                </Badge>
            </CardHeader>

            {/* Image Area */}
            <CardContent className="p-0">
                <div className="relative aspect-square w-full overflow-hidden bg-muted flex items-center justify-center">
                    {status === 'completed' && data.imageUrl ? (
                        <img
                            src={data.imageUrl}
                            alt={displayType}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : status === 'failed' ? (
                        <div className="flex flex-col items-center gap-2 text-destructive">
                            <AlertCircle className="h-8 w-8" />
                            <span className="text-xs font-medium">Échec</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2 text-muted-foreground animate-pulse">
                            <Loader2 className="h-8 w-8 animate-spin" />
                            <span className="text-xs font-medium">Génération...</span>
                        </div>
                    )}

                    {/* Overlay Actions (Only if completed) */}
                    {status === 'completed' && canBranch && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px] z-10">
                            <BranchingDialog
                                parentNode={{
                                    id,
                                    imageUrl: data.imageUrl,
                                    type: data.type as GenerationType,
                                    resolution: data.resolution ?? "2K",
                                    aspectRatio: (data.aspectRatio as AspectRatio) ?? null,
                                }}
                                projectId={data.projectId}
                            />
                        </div>
                    )}
                </div>
            </CardContent>

            {/* Footer */}
            <CardFooter className="flex-col items-start gap-2 pt-3">
                <p className="text-xs text-muted-foreground line-clamp-2 font-medium min-h-[2.5em]" title={promptPreview}>
                    {promptPreview}
                </p>
                <div className="flex gap-1 flex-wrap">
                    <Badge variant="secondary">
                        {data.resolution ?? '—'}
                    </Badge>
                    <Badge variant="secondary">
                        {data.aspectRatio ?? '—'}
                    </Badge>
                </div>
            </CardFooter>

            <Handle
                type="source"
                position={Position.Bottom}
                className="bg-primary! w-3! h-3! border-4! border-background!"
            />
        </Card>
    )
})

GenerationNode.displayName = 'GenerationNode'
