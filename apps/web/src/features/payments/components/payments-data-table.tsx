import { useState, useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import {
    useReactTable,
    getCoreRowModel,
    type PaginationState,
    type SortingState,
    type ColumnFiltersState,
} from "@tanstack/react-table"
import { DataTable } from "@/components/data-table/data-table"
import { DataTableSkeleton } from "@/components/data-table/data-table-skeleton"
import { Button } from "@/components/ui/button"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useTRPC } from "@/utils/trpc"
import { RefreshCw, CreditCard, Filter } from "lucide-react"
import { createPaymentsTableColumns, type PaymentTableRow } from "./payments-table-columns"

const statusOptions = [
    { value: "all", label: "Tous les statuts" },
    { value: "paid", label: "Payé" },
    { value: "pending", label: "En attente" },
    { value: "failed", label: "Échoué" },
    { value: "expired", label: "Expiré" },
    { value: "canceled", label: "Annulé" },
]

export function PaymentsDataTable() {
    const trpc = useTRPC()

    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    })
    const [sorting, setSorting] = useState<SortingState>([
        { id: "createdAt", desc: true },
    ])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [statusFilter, setStatusFilter] = useState<string>("all")

    const filters = useMemo(() => {
        const result: { id: string; value: string | string[] }[] = []
        if (statusFilter && statusFilter !== "all") {
            result.push({ id: "status", value: statusFilter })
        }
        return result.length > 0 ? result : undefined
    }, [statusFilter])

    const queryOptions = trpc.payments.getAll.queryOptions({
        page: pagination.pageIndex + 1,
        perPage: pagination.pageSize,
        sort: sorting.length > 0 ? sorting : undefined,
        filters,
    })

    const { data, isLoading, isRefetching, refetch } = useQuery(queryOptions)

    const payments = useMemo(() => (data?.data as PaymentTableRow[]) ?? [], [data])
    const pageCount = data?.pageCount ?? 0
    const total = data?.total ?? 0

    const columns = useMemo(() => createPaymentsTableColumns(), [])

    const table = useReactTable({
        data: payments,
        columns,
        pageCount,
        state: {
            pagination,
            sorting,
            columnFilters,
        },
        onPaginationChange: setPagination,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualSorting: true,
        manualFiltering: true,
    })

    const handleRefresh = () => {
        refetch()
    }

    const handleStatusChange = (value: string) => {
        setStatusFilter(value)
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
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <Select value={statusFilter} onValueChange={handleStatusChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filtrer par statut" />
                        </SelectTrigger>
                        <SelectContent>
                            {statusOptions.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CreditCard className="h-4 w-4" />
                        {total} paiement{total !== 1 ? "s" : ""}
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
        </div>
    )
}
