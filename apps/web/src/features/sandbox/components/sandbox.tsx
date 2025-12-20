import { useCallback, useState, useEffect } from 'react'
import {
    ReactFlow,
    useNodesState,
    useEdgesState,
    addEdge,
    type Connection,
    type Node,
    type Edge,
    Controls,
    Panel,
    useReactFlow,
    Position,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { stratify, tree } from 'd3-hierarchy'
import { Button } from '@/components/ui/button'
import { Upload, Layout, Download } from 'lucide-react'
import { toast } from 'sonner'
import { useZipExport } from '@/hooks/use-zip-export'
import { SourceNode } from './nodes/source-node'
import { GenerationNode } from './nodes/generation-node'
import { AddSourceDialog } from './add-source-dialog'
import { ExpirationWarning } from '@/features/projects'
import type { SourceNodeData, GenerationNodeData } from './nodes/types'

// Constants
const NODE_WIDTH = 240
const NODE_HEIGHT = 300
const NODE_SPACING_X = 60
const NODE_SPACING_Y = 80
const FIT_VIEW_DELAY = 100
const FIT_VIEW_DURATION = 800

// Default edge options - defined outside component to avoid re-renders
const defaultEdgeOptions = {
    type: 'smoothstep' as const,
    style: {
        strokeWidth: 2,
    },
}

// Node types registration
const nodeTypes = {
    source: SourceNode,
    generation: GenerationNode,
}

// Types
type SandboxNode = Node<SourceNodeData | GenerationNodeData>
type SandboxEdge = Edge

interface Generation {
    id: string
    type: string
    status: string | null
    resolution: string | null
    aspectRatio: string | null
    parentId: string | null
    images?: { role: string; imageUrl: string }[]
    prompt?: string | null
}

interface Project {
    id: string
    name: string
    generations?: Generation[]
    expiresAt?: Date | string | null
}

interface SandboxProps {
    project: Project
}

// D3 tree layout helper
function getLayoutedElements(nodes: SandboxNode[], edges: SandboxEdge[]) {
    if (nodes.length === 0) return { nodes: [], edges: [] }

    // Find root nodes (nodes without incoming edges)
    const targetIds = new Set(edges.map(e => e.target))
    const sourceIds = new Set(edges.map(e => e.source))
    const rootNodes = nodes.filter(n => !targetIds.has(n.id))
    
    // If we have multiple roots or disconnected nodes, create a virtual root
    const hasMultipleRoots = rootNodes.length > 1 || nodes.some(n => !targetIds.has(n.id) && !sourceIds.has(n.id))
    
    // Build hierarchy data
    const hierarchyData = nodes.map(node => {
        const edge = edges.find(e => e.target === node.id)
        return {
            id: node.id,
            parentId: edge?.source ?? (hasMultipleRoots ? '__virtual_root__' : null),
            node,
        }
    })

    // Add virtual root if needed
    if (hasMultipleRoots) {
        hierarchyData.push({
            id: '__virtual_root__',
            parentId: null,
            node: null as any,
        })
    }

    try {
        // Create hierarchy
        const root = stratify<typeof hierarchyData[0]>()
            .id(d => d.id)
            .parentId(d => d.parentId)(hierarchyData)

        // Create tree layout
        const treeLayout = tree<typeof hierarchyData[0]>()
            .nodeSize([NODE_WIDTH + NODE_SPACING_X, NODE_HEIGHT + NODE_SPACING_Y])
            .separation(() => 1)

        const layoutRoot = treeLayout(root)

        // Extract positioned nodes (exclude virtual root)
        const layoutedNodes = layoutRoot.descendants()
            .filter(d => d.data.id !== '__virtual_root__')
            .map(d => ({
                ...d.data.node,
                targetPosition: Position.Top,
                sourcePosition: Position.Bottom,
                position: {
                    x: d.x - NODE_WIDTH / 2,
                    y: d.y,
                },
            }))

        return { nodes: layoutedNodes, edges }
    } catch {
        // Fallback: simple grid layout if hierarchy fails
        const layoutedNodes = nodes.map((node, index) => ({
            ...node,
            targetPosition: Position.Top,
            sourcePosition: Position.Bottom,
            position: {
                x: (index % 4) * (NODE_WIDTH + NODE_SPACING_X),
                y: Math.floor(index / 4) * (NODE_HEIGHT + NODE_SPACING_Y),
            },
        }))
        return { nodes: layoutedNodes, edges }
    }
}

// Helper to build nodes from generations
function buildNodesFromGenerations(generations: Generation[], projectId: string): SandboxNode[] {
    return generations.map((gen) => {
        const resultImage = gen.images?.find((img) => img.role === 'result')
        const sourceImage = gen.images?.find((img) => img.role === 'source')
        const imageUrl = resultImage?.imageUrl || sourceImage?.imageUrl || null
        const sourceImageUrl = sourceImage?.imageUrl || null
        const promptContent = gen.prompt || null

        const isSource = gen.type === 'source_image'

        return {
            id: gen.id,
            type: isSource ? 'source' : 'generation',
            data: {
                id: gen.id,
                projectId,
                imageUrl,
                prompt: promptContent,
                type: gen.type,
                ...(isSource ? {} : {
                    status: gen.status as 'pending' | 'completed' | 'failed' | null,
                    resolution: gen.resolution,
                    aspectRatio: gen.aspectRatio,
                    sourceImageUrl,
                }),
            },
            position: { x: 0, y: 0 },
        } as SandboxNode
    })
}

// Helper to build edges from generations
function buildEdgesFromGenerations(generations: Generation[]): SandboxEdge[] {
    return generations
        .filter((gen) => gen.parentId)
        .map((gen) => ({
            id: `${gen.parentId}-${gen.id}`,
            source: gen.parentId!,
            target: gen.id,
        }))
}

export function Sandbox({ project }: SandboxProps) {
    const [nodes, setNodes, onNodesChange] = useNodesState<SandboxNode>([])
    const [edges, setEdges, onEdgesChange] = useEdgesState<SandboxEdge>([])
    const [isAddSourceOpen, setIsAddSourceOpen] = useState(false)
    const { fitView } = useReactFlow()

    const { exportToZip, isExporting, progress } = useZipExport({
        zipFilename: `${project.name.replace(/[^a-zA-Z0-9]/g, '_')}.zip`,
        onSuccess: () => toast.success('Images exportées avec succès'),
        onError: (error) => toast.error(error.message),
    })

    const handleExportImages = useCallback(() => {
        const images = (project.generations ?? [])
            .flatMap((gen, genIndex) =>
                (gen.images ?? [])
                    .filter((img) => img.role === 'result' && img.imageUrl)
                    .map((img, imgIndex) => ({
                        url: img.imageUrl,
                        filename: `${genIndex + 1}_${gen.type || 'image'}_${imgIndex + 1}.png`,
                    })),
            )

        if (images.length === 0) {
            toast.error('Aucune image à exporter')
            return
        }

        exportToZip(images)
    }, [project.generations, exportToZip])

    const onLayout = useCallback(() => {
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            nodes.map(n => ({ ...n })),
            edges.map(e => ({ ...e }))
        )
        setNodes(layoutedNodes)
        setEdges(layoutedEdges)
        setTimeout(() => fitView({ duration: FIT_VIEW_DURATION }), FIT_VIEW_DELAY)
    }, [nodes, edges, setNodes, setEdges, fitView])

    // Initialize graph from project generations
    useEffect(() => {
        if (!project.generations?.length) return

        const initialNodes = buildNodesFromGenerations(project.generations, project.id)
        const initialEdges = buildEdgesFromGenerations(project.generations)

        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            initialNodes,
            initialEdges
        )

        setNodes(layoutedNodes)
        setEdges(layoutedEdges)

        setTimeout(() => fitView(), FIT_VIEW_DELAY)
    }, [project.generations, project.id, setNodes, setEdges, fitView])

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges]
    )

    return (
        <div className="h-full w-full">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                nodeTypes={nodeTypes}
                defaultEdgeOptions={defaultEdgeOptions}
                deleteKeyCode={null}
                fitView
                className="bg-neutral-950 [&_.react-flow__edge-path]:stroke-primary"
                minZoom={0.1}
            >
                <Controls className="bg-neutral-900 border-neutral-800 fill-neutral-400" />

                <Panel position="top-left" className="flex gap-2">
                    <Button onClick={() => setIsAddSourceOpen(true)} className="gap-2 shadow-lg">
                        <Upload className="h-4 w-4" />
                        Ajouter une source
                    </Button>
                    <Button onClick={onLayout} variant="outline" className="gap-2 shadow-lg bg-background/50 backdrop-blur">
                        <Layout className="h-4 w-4" />
                        Réorganiser
                    </Button>
                    <Button
                        onClick={handleExportImages}
                        variant="outline"
                        className="gap-2 shadow-lg bg-background/50 backdrop-blur"
                        disabled={isExporting || !project.generations?.length}
                    >
                        <Download className="h-4 w-4" />
                        {isExporting ? `Export... ${progress}%` : 'Exporter tout'}
                    </Button>
                    <div className="bg-background/80 backdrop-blur px-3 py-2 rounded-md border text-sm font-medium flex items-center gap-3">
                        {project.name}
                        <ExpirationWarning expiresAt={project.expiresAt ?? null} />
                    </div>
                </Panel>
            </ReactFlow>

            <AddSourceDialog
                open={isAddSourceOpen}
                onOpenChange={setIsAddSourceOpen}
                projectId={project.id}
            />
        </div>
    )
}
