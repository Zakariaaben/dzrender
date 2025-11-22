import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/generations')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/dashboard/generations"!</div>
}
