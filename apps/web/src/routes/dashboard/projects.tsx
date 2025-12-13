import { createFileRoute } from '@tanstack/react-router'
import { useTRPC } from '@/utils/trpc'
import { CreateProjectDialog } from '@/components/projects/create-project-dialog'
import { ProjectCard } from '@/components/projects/project-card'
import { Skeleton } from '@/components/ui/skeleton'
import { FolderPlus } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/projects')({
  component: ProjectsPage,
})

function ProjectsPage() {
  const trpc = useTRPC()
  const { data: projects, isLoading } = useQuery(trpc.projects.getAll.queryOptions())

  if (isLoading) {
    return (
      <div className="space-y-6 p-8">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-32" />
            <Skeleton className="mt-2 h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[200px] w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projets</h1>
          <p className="text-sm text-muted-foreground">
            Gérez vos projets et organisez vos générations.
          </p>
        </div>
        <CreateProjectDialog />
      </div>

      {!projects?.length ? (
        <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center animate-in fade-in-50">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <FolderPlus className="h-6 w-6 text-primary" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">Aucun projet</h3>
          <p className="mb-4 mt-2 text-sm text-muted-foreground max-w-sm">
            Vous n'avez pas encore créé de projet. Commencez par en créer un pour organiser vos générations.
          </p>
          <CreateProjectDialog />
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {projects.map((project) => (
            <Link to = "/dashboard/project/$projectId" params={{ projectId: project.id }} key={project.id}>
            <ProjectCard key={project.id} project={project} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
