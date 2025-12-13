import { useCallback,  useState, useEffect } from 'react'
import {
    ReactFlow,
    useNodesState,
    useEdgesState,
    addEdge,
    type Connection,
    Controls,
    Background,
    BackgroundVariant,
    Panel,
    useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import dagre from 'dagre'
import { Button } from '@/components/ui/button'
import {  Upload, Layout } from 'lucide-react'
import { SourceNode } from './nodes/source-node'
import { GenerationNode } from './nodes/generation-node'
import { AddSourceDialog } from './add-source-dialog'
import { DiffViewer } from './diff-viewer'

const nodeTypes = {
    source: SourceNode,
    generation: GenerationNode,
}

const dagreGraph = new dagre.graphlib.Graph()
dagreGraph.setDefaultEdgeLabel(() => ({}))

const nodeWidth = 320
const nodeHeight = 400

const getLayoutedElements = (nodes: any[], edges: any[]) => {
    dagreGraph.setGraph({ rankdir: 'TB' }) // Changed to Top-Bottom for architectural flow

    nodes.forEach((node) => {
        dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight })
    })

    edges.forEach((edge) => {
        dagreGraph.setEdge(edge.source, edge.target)
    })

    dagre.layout(dagreGraph)

    const layoutedNodes = nodes.map((node) => {
        const nodeWithPosition = dagreGraph.node(node.id)
        node.targetPosition = 'top'
        node.sourcePosition = 'bottom'

        // We are shifting the dagre node position (anchor=center center) to the top left
        // so it matches the React Flow node anchor point (top left).
        node.position = {
            x: nodeWithPosition.x - nodeWidth / 2,
            y: nodeWithPosition.y - nodeHeight / 2,
        }

        return node
    })

    return { nodes: layoutedNodes, edges }
}

interface SandboxProps {
    project: any
}

export function Sandbox({ project }: SandboxProps) {
    const [nodes, setNodes, onNodesChange] = useNodesState<any>([])
    const [edges, setEdges, onEdgesChange] = useEdgesState<any>([])
    const [isAddSourceOpen, setIsAddSourceOpen] = useState(false)
    const [selectedNodes, setSelectedNodes] = useState<string[]>([])
    const { fitView } = useReactFlow()

    const onLayout = useCallback(() => {
        // Force a re-layout by creating new object references
        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            nodes.map(n => ({ ...n })),
            edges.map(e => ({ ...e }))
        )
        setNodes(layoutedNodes)
        setEdges(layoutedEdges)
        setTimeout(() => fitView({ duration: 800 }), 10)
    }, [nodes, edges, setNodes, setEdges, fitView])

    // Initialize graph from project generations
    useEffect(() => {
        if (!project.generations) return

        const initialNodes = project.generations.map((gen: any) => {
            // Get result image first, fallback to source image
            const resultImage = gen.images?.find((img: any) => img.role === 'result')
            const sourceImage = gen.images?.find((img: any) => img.role === 'source')
            const imageUrl = resultImage?.imageUrl || sourceImage?.imageUrl || null
            const promptContent = gen.prompt?.content || null

            return {
                id: gen.id,
                type: gen.type === 'source_image' ? 'source' : 'generation',
                data: {
                    ...gen,
                    imageUrl,
                    prompt: promptContent,
                },
                position: { x: 0, y: 0 }, // Layout will fix this
            }
        })

        const initialEdges = project.generations
            .filter((gen: any) => gen.parentId)
            .map((gen: any) => ({
                id: `${gen.parentId}-${gen.id}`,
                source: gen.parentId,
                target: gen.id,
                animated: true,
                style: { stroke: '#525252' },
            }))

        const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
            initialNodes,
            initialEdges
        )

        setNodes(layoutedNodes)
        setEdges(layoutedEdges)

        // Fit view after a short delay to ensure nodes are rendered
        setTimeout(() => fitView(), 100)
    }, [project.generations, setNodes, setEdges, fitView])

    const onConnect = useCallback(
        (params: Connection) => setEdges((eds) => addEdge(params, eds)),
        [setEdges]
    )

    const onSelectionChange = useCallback(({ nodes }: { nodes: any[] }) => {
        setSelectedNodes(nodes.map((n) => n.id))
    }, [])

    return (
        <div className="h-full w-full">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onSelectionChange={onSelectionChange}
                nodeTypes={nodeTypes}
                fitView
                className="bg-neutral-950"
                minZoom={0.1}
            >
                <Background variant={BackgroundVariant.Dots} gap={12} size={1} color="#333" />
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
                    <div className="bg-background/80 backdrop-blur px-3 py-2 rounded-md border text-sm font-medium">
                        {project.name}
                    </div>
                </Panel>

                <Panel position="bottom-center">
                    <DiffViewer selectedNodeIds={selectedNodes} nodes={nodes} />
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
