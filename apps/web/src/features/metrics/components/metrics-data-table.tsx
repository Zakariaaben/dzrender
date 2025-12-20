import { DataTable } from '@/components/data-table/data-table'
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar'
import { useTRPC } from '@/utils/trpc'
import { metricsTableColumns } from './metrics-table-columns'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import {
    useReactTable,
    getCoreRowModel,
    type PaginationState,
    type SortingState,
} from '@tanstack/react-table'

interface MetricsDataTableProps {
    startDate: string
    endDate: string
}

export function MetricsDataTable({ startDate, endDate }: MetricsDataTableProps) {
    const trpc = useTRPC()
    
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 10,
    })
    const [sorting, setSorting] = useState<SortingState>([])

    const { data: queryData, isLoading } = useQuery(
        trpc.metrics.getTable.queryOptions(
            {
                page: pagination.pageIndex + 1,
                perPage: pagination.pageSize,
                sort: sorting.map(s => ({ id: s.id, desc: s.desc })),
                startDate,
                endDate,
            },
            {
                placeholderData: keepPreviousData,
            }
        )
    )

    const data = useMemo(() => queryData?.data ?? [], [queryData])
    const pageCount = useMemo(() => queryData?.pageCount ?? -1, [queryData])

    const table = useReactTable({
        data,
        columns: metricsTableColumns,
        pageCount,
        state: {
            pagination,
            sorting,
        },
        onPaginationChange: setPagination,
        onSortingChange: setSorting,
        getCoreRowModel: getCoreRowModel(),
        manualPagination: true,
        manualSorting: true,
    })

    return (
        <div className="space-y-4">
            {isLoading ? (
                <div className="flex h-[400px] items-center justify-center">
                    <div className="text-muted-foreground">Loading...</div>
                </div>
            ) : (
                <DataTable table={table}>
                    <DataTableToolbar table={table} />
                </DataTable>
            )}
        </div>
    )
}
