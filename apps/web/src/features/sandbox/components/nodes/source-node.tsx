import { memo, useMemo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Image as ImageIcon } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { BranchingDialog } from '../branching-dialog'
import type { SourceNodeData } from './types'

type SourceNode = Node<SourceNodeData>
type SourceNodeProps = NodeProps<SourceNode>

export const SourceNode = memo(({ data, id, selected }: SourceNodeProps) => {
    const hasImage = Boolean(data.imageUrl)
    const promptPreview = data.prompt?.trim() || "Image importée"
    const imageAlt = useMemo(() => promptPreview || 'Image source', [promptPreview])

    return (
        <Card
            className={cn(
                "group relative w-80",
                selected && "ring-2 ring-primary/20"
            )}
            aria-selected={Boolean(selected)}
        >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-primary/10 text-primary" aria-hidden>
                        <ImageIcon className="h-4 w-4" />
                    </div>
                    <CardTitle className="text-sm">Source</CardTitle>
                </div>
                <Badge variant="secondary">
                    Original
                </Badge>
            </CardHeader>

            <CardContent className="p-0">
                <div className="relative aspect-square w-full overflow-hidden bg-muted">
                    {hasImage ? (
                        <img
                            src={data.imageUrl ?? undefined}
                            alt={imageAlt}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                            Aucune image
                        </div>
                    )}

                    {hasImage && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-sm">
                            <BranchingDialog
                                parentNode={{
                                    id,
                                    imageUrl: data.imageUrl,
                                    type: "source_image",
                                    resolution: "2K",
                                    aspectRatio: null,
                                }}
                                projectId={data.projectId}
                            />
                        </div>
                    )}
                </div>
            </CardContent>

            <CardFooter className="pt-3">
                <p className="text-xs text-muted-foreground line-clamp-2 font-medium" title={promptPreview}>
                    {promptPreview}
                </p>
            </CardFooter>

            <Handle
                type="source"
                position={Position.Bottom}
                className="bg-primary! w-3! h-3! border-4! border-background!"
            />
        </Card>
    )
})

SourceNode.displayName = 'SourceNode'
