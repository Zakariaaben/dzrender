import { createFileRoute } from "@tanstack/react-router"
import { UsersDataTable } from "@/features/users"

export const Route = createFileRoute("/dashboard/_navbar/admin/users")({
    component: UsersPage,
})

function UsersPage() {
    return (
        <div className="flex flex-col gap-6 p-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Gestion des utilisateurs
                </h1>
                <p className="text-muted-foreground">
                    Gérer les utilisateurs, leurs crédits et leurs permissions.
                </p>
            </div>

            <UsersDataTable />
        </div>
    )
}
