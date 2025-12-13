import { memo, useMemo } from 'react'
import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { Image as ImageIcon } from 'lucide-react'
import { Card, Chip } from '@heroui/react'
import { cn } from '@/lib/utils'
import { BranchingDialog } from '@/components/sandbox/branching-dialog'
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
            <Card.Header className="flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-md bg-primary/10 text-primary" aria-hidden>
                        <ImageIcon className="h-4 w-4" />
                    </div>
                    <Card.Title className="text-sm">Source</Card.Title>
                </div>
                <Chip size="sm" variant="secondary">
                    Original
                </Chip>
            </Card.Header>

            <Card.Content className="p-0">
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
            </Card.Content>

            <Card.Footer>
                <p className="text-xs text-muted-foreground line-clamp-2 font-medium" title={promptPreview}>
                    {promptPreview}
                </p>
            </Card.Footer>

            <Handle
                type="source"
                position={Position.Bottom}
                className="bg-primary! w-3! h-3! border-4! border-background!"
            />
        </Card>
    )
})

SourceNode.displayName = 'SourceNode'
