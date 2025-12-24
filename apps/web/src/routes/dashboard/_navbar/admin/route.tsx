import { Outlet, redirect } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/_navbar/admin')({
    component: RouteComponent,
    beforeLoad: async (routeContext) => {
        const session = routeContext.context.session
        if (session?.user.role !== 'admin') {
            throw redirect({
                to: "/dashboard/create"
            })
        }
    },
})


function RouteComponent() {
    return <Outlet />
}
