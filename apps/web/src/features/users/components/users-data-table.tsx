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
import { useTRPC } from "@/utils/trpc"
import { useDebouncedCallback } from "@/hooks/use-debounced-callback"
import { toast } from "sonner"
import { Search, RefreshCw, Users, Loader2 } from "lucide-react"
import { createUsersTableColumns, type UserTableRow } from "./users-table-columns"
import { UserStatsSheet } from "./user-stats-sheet"
import { UserCreditsDialog } from "./user-credits-dialog"
import { UserBanDialog } from "./user-ban-dialog"
import { useNavigate } from "@tanstack/react-router"

export function UsersDataTable() {
    const trpc = useTRPC()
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
    const [inputValue, setInputValue] = useState("")
    const [debouncedSearch, setDebouncedSearch] = useState("")
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

    const [statsUser, setStatsUser] = useState<UserTableRow | null>(null)
    const [creditsUser, setCreditsUser] = useState<UserTableRow | null>(null)
    const [banUser, setBanUser] = useState<UserTableRow | null>(null)

    const debouncedSetSearch = useDebouncedCallback((value: string) => {
        setDebouncedSearch(value)
        setPagination((prev) => ({ ...prev, pageIndex: 0 }))
    }, 300)

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value
        setInputValue(value)
        debouncedSetSearch(value)
    }

    const queryOptions = trpc.users.getAll.queryOptions({
        page: pagination.pageIndex + 1,
        perPage: pagination.pageSize,
        sort: sorting.length > 0 ? sorting : undefined,
        search: debouncedSearch || undefined,
    })

    const { data, isLoading, isFetching, refetch } = useQuery(queryOptions)

    const users = useMemo(() => {
        if (!data?.data) return []
        return data.data.map((user): UserTableRow => ({
            id: user.id,
            name: user.name,
            email: user.email,
            emailVerified: user.emailVerified,
            image: user.image,
            credits: user.credits,
            role: user.role,
            banned: user.banned,
            banReason: user.banReason,
            banExpires: user.banExpires ? new Date(user.banExpires) : null,
            isStudent: null,
            studentVerifiedAt: null,
            studentExpiresAt: null,
            createdAt: new Date(user.createdAt),
            updatedAt: new Date(user.updatedAt),
        }))
    }, [data])

    const total = data?.total ?? 0
    const pageCount = data?.pageCount ?? 0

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

    const isRefetching = isFetching && !isLoading

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Rechercher par nom ou email..."
                        value={inputValue}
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
                        disabled={isFetching}
                    >
                        <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <DataTableSkeleton
                    columnCount={7}
                    rowCount={10}
                    filterCount={0}
                    withViewOptions={false}
                    withPagination
                />
            ) : (
                <div className="relative">
                    {isRefetching && (
                        <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10 rounded-md">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    )}
                    <DataTable table={table} />
                </div>
            )}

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
