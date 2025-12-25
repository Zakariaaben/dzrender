import { useState, useMemo } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
    useReactTable,
    getCoreRowModel,
    type PaginationState,
    type SortingState,
    type RowSelectionState,
} from "@tanstack/react-table"
import { DataTable } from "@/components/data-table/data-table"
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { Search, RefreshCw, Users } from "lucide-react"
import { createUsersTableColumns, type UserTableRow } from "./users-table-columns"
import { UserStatsSheet } from "./user-stats-sheet"
import { UserCreditsDialog } from "./user-credits-dialog"
import { UserBanDialog } from "./user-ban-dialog"
import { useNavigate } from "@tanstack/react-router"
import { useRouter } from "@tanstack/react-router"

export function UsersDataTable() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const { refetch: refetchSession } = authClient.useSession()


    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    })
    const [sorting, setSorting] = useState<SortingState>([
        { id: "createdAt", desc: true },
    ])
    const [search, setSearch] = useState("")
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

    const [statsUser, setStatsUser] = useState<UserTableRow | null>(null)
    const [creditsUser, setCreditsUser] = useState<UserTableRow | null>(null)
    const [banUser, setBanUser] = useState<UserTableRow | null>(null)

    const queryKey = ["admin-users", pagination, sorting, search]

    const { data, isLoading, isRefetching, refetch } = useQuery({
        queryKey,
        queryFn: async () => {
            const result = await authClient.admin.listUsers(
                {
                    query: {
                        limit: pagination.pageSize,
                        offset: pagination.pageIndex * pagination.pageSize,
                        sortBy: sorting[0]?.id || "createdAt",
                        sortDirection: sorting[0]?.desc ? "desc" : "asc",
                        searchValue: search || undefined,
                        searchField: "email",
                        searchOperator: "contains",
                    },
                },
                { throw: true }
            )
            return result
        },
    })

    const users = useMemo(() => (data?.users as UserTableRow[]) ?? [], [data])
    const total = data?.total ?? 0
    const pageCount = Math.ceil(total / pagination.pageSize)

    const handleViewStats = (user: UserTableRow) => {
        setStatsUser(user)
    }

    const handleEditCredits = (user: UserTableRow) => {
        setCreditsUser(user)
    }

    const handleBan = (user: UserTableRow) => {
        setBanUser(user)
    }

    const handleUnban = async (user: UserTableRow) => {
        try {
            await authClient.admin.unbanUser({ userId: user.id })
            toast.success(`${user.name || user.email} a été débanni`)
            refetch()
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Impossible de débannir l'utilisateur"
            toast.error(message)
        }
    }

    const handleImpersonate = async (user: UserTableRow) => {
        try {
            await authClient.admin.impersonateUser({ userId: user.id }, {
                onSuccess: async () => {
                    navigate({ to: "/dashboard/create" })
                    await queryClient.invalidateQueries()
                    refetchSession()
                }
            })
            toast.success(`Vous impersonnez maintenant ${user.name || user.email}`)
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Impossible d'impersonner l'utilisateur"
            toast.error(message)
        }
    }

    const columns = useMemo(
        () =>
            createUsersTableColumns({
                onViewStats: handleViewStats,
                onEditCredits: handleEditCredits,
                onBan: handleBan,
                onUnban: handleUnban,
                onImpersonate: handleImpersonate,
            }),
        []
    )

    const table = useReactTable({
        data: users,
        columns,
        pageCount,
        state: {
            pagination,
            sorting,
            rowSelection,
        },
        onPaginationChange: setPagination,
        onSortingChange: setSorting,
        onRowSelectionChange: setRowSelection,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualSorting: true,
        enableRowSelection: true,
    })

    const handleRefresh = () => {
        refetch()
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
        setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }

    if (isLoading) {
        return (
            <DataTableSkeleton
                columnCount={7}
                rowCount={10}
                filterCount={1}
                withPagination
            />
        )
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher par email..."
                        value={search}
                        onChange={handleSearchChange}
                        className="pl-9"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        {total} utilisateur{total !== 1 ? "s" : ""}
                    </div>
                    <Button
                        variant="outline"
                        size="icon"
                        onClick={handleRefresh}
                        disabled={isRefetching}
                    >
                        <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
                    </Button>
                </div>
            </div>

            <DataTable table={table} />

            <UserStatsSheet
                user={statsUser}
                open={!!statsUser}
                onOpenChange={(open) => !open && setStatsUser(null)}
            />

            <UserCreditsDialog
                user={creditsUser}
                open={!!creditsUser}
                onOpenChange={(open) => !open && setCreditsUser(null)}
                onSuccess={() => refetch()}
            />

            <UserBanDialog
                user={banUser}
                open={!!banUser}
                onOpenChange={(open) => !open && setBanUser(null)}
                onSuccess={() => refetch()}
            />
        </div>
    )
}
