import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@/components/ui/badge'
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header'
import type { inferRouterOutputs } from '@trpc/server'
import type { AppRouter } from '@dzrender/api/routers/index'

type MetricsTableRow = inferRouterOutputs<AppRouter>['metrics']['getTable']['data'][number]

export const metricsTableColumns: ColumnDef<MetricsTableRow>[] = [
    {
        accessorKey: 'recordedAt',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Date" />
        ),
        cell: ({ row }) => {
            const date = new Date(row.getValue('recordedAt'))
            return (
                <div className="flex flex-col">
                    <span className="font-medium">
                        {date.toLocaleDateString()}
                    </span>
                    <span className="text-xs text-muted-foreground">
                        {date.toLocaleTimeString()}
                    </span>
                </div>
            )
        },
    },
    {
        accessorKey: 'modelId',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Model" />
        ),
        cell: ({ row }) => {
            return (
                <Badge variant="outline" className="font-mono text-xs">
                    {row.getValue('modelId')}
                </Badge>
            )
        },
    },
    {
        accessorKey: 'inputTokens',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Input Tokens" />
        ),
        cell: ({ row }) => {
            return (
                <div className="font-mono">
                    {Number(row.getValue('inputTokens')).toLocaleString()}
                </div>
            )
        },
    },
    {
        accessorKey: 'outputTokens',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Output Tokens" />
        ),
        cell: ({ row }) => {
            return (
                <div className="font-mono">
                    {Number(row.getValue('outputTokens')).toLocaleString()}
                </div>
            )
        },
    },
    {
        accessorKey: 'processingTimeMs',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Duration" />
        ),
        cell: ({ row }) => {
            const ms = Number(row.getValue('processingTimeMs'))
            return (
                <div className="font-mono text-xs">
                    {(ms / 1000).toFixed(2)}s
                </div>
            )
        },
    },
    {
        accessorKey: 'generationStatus',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Status" />
        ),
        cell: ({ row }) => {
            const status = row.getValue('generationStatus') as string
            return (
                <Badge
                    variant={
                        status === 'completed'
                            ? 'default'
                            : status === 'failed'
                                ? 'destructive'
                                : 'secondary'
                    }
                >
                    {status}
                </Badge>
            )
        },
    },
    {
        accessorKey: 'costCents',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} label="Cost" />
        ),
        cell: ({ row }) => {
            const cents = Number(row.getValue('costCents'))
            const usd = cents / 100
            return (
                <div className="font-medium">
                    {usd.toLocaleString('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        minimumFractionDigits: 4,
                    })}
                </div>
            )
        },
    },
]
