import { Outlet, redirect } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute('/dashboard/_navbar/admin')({
    component: RouteComponent,
    beforeLoad: async () => {
        const session = await getUser();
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
