import { createFileRoute } from '@tanstack/react-router'
import { ReactFlowProvider } from '@xyflow/react'
import { Sandbox } from '@/features/sandbox'
import { useTRPC } from '@/utils/trpc'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuery } from '@tanstack/react-query'
import { usePendingGenerationsPolling } from '@/hooks/use-pending-generations-polling'

export const Route = createFileRoute('/dashboard/_navbar/project/$projectId')({
    component: ProjectSandboxPage,
})

function ProjectSandboxPage() {
    const { projectId } = Route.useParams()
    const trpc = useTRPC()
    const { data: project, isLoading } = useQuery({ ...trpc.projects.getById.queryOptions({ id: projectId }) })

    usePendingGenerationsPolling({
        generations: project?.generations ?? [],
        projectId,
        enabled: !!project,
    })

    if (isLoading) {
        return (
            <div className="h-full w-full p-4">
                <Skeleton className="h-full w-full rounded-lg" />
            </div>
        )
    }

    if (!project) {
        return <div>Projet non trouvé</div>
    }

    return (
        <div className="h-[calc(100vh-4rem)] w-full">
            <ReactFlowProvider>
                <Sandbox project={project} />
            </ReactFlowProvider>
        </div>
    )
}
