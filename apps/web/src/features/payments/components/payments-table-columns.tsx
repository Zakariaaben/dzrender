import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"
import { CheckCircle2, XCircle, Clock, Ban, AlertCircle } from "lucide-react"

export type PaymentTableRow = {
    id: string
    userId: string
    chargilyCheckoutId: string
    packId: string
    credits: number
    amountDzd: number
    discountDzd: number | null
    amountPaidDzd: number
    status: "pending" | "paid" | "failed" | "expired" | "canceled"
    createdAt: string
    paidAt: string | null
    userName: string | null
    userEmail: string | null
}

const statusConfig = {
    paid: {
        label: "Payé",
        icon: CheckCircle2,
        variant: "default" as const,
        className: "bg-green-600 hover:bg-green-700",
    },
    pending: {
        label: "En attente",
        icon: Clock,
        variant: "secondary" as const,
        className: "bg-yellow-500 hover:bg-yellow-600 text-white",
    },
    failed: {
        label: "Échoué",
        icon: XCircle,
        variant: "destructive" as const,
        className: "",
    },
    expired: {
        label: "Expiré",
        icon: AlertCircle,
        variant: "outline" as const,
        className: "text-muted-foreground",
    },
    canceled: {
        label: "Annulé",
        icon: Ban,
        variant: "outline" as const,
        className: "text-muted-foreground",
    },
}

const packLabels: Record<string, string> = {
    decouverte: "Découverte (5)",
    professionnel: "Pro (40)",
}

export function createPaymentsTableColumns(): ColumnDef<PaymentTableRow>[] {
    return [
        {
            accessorKey: "userName",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Utilisateur" />
            ),
            cell: ({ row }) => {
                const payment = row.original
                return (
                    <div className="flex flex-col">
                        <span className="font-medium truncate max-w-[200px]">
                            {payment.userName || "Sans nom"}
                        </span>
                        <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                            {payment.userEmail}
                        </span>
                    </div>
                )
            },
            enableSorting: false,
        },
        {
            accessorKey: "packId",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Pack" />
            ),
            cell: ({ row }) => {
                const packId = row.getValue("packId") as string
                return (
                    <Badge variant="secondary">
                        {packLabels[packId] || packId}
                    </Badge>
                )
            },
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "credits",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Crédits" />
            ),
            cell: ({ row }) => {
                const credits = row.getValue("credits") as number
                return (
                    <span className="font-mono font-medium text-primary">
                        +{credits}
                    </span>
                )
            },
        },
        {
            accessorKey: "amountPaidDzd",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Montant" />
            ),
            cell: ({ row }) => {
                const payment = row.original
                const hasDiscount = payment.discountDzd && payment.discountDzd > 0
                
                return (
                    <div className="flex flex-col">
                        <span className="font-mono font-medium">
                            {payment.amountPaidDzd.toLocaleString()} DA
                        </span>
                        {hasDiscount && (
                            <span className="text-xs text-muted-foreground line-through">
                                {payment.amountDzd.toLocaleString()} DA
                            </span>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "status",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Statut" />
            ),
            cell: ({ row }) => {
                const status = row.getValue("status") as keyof typeof statusConfig
                const config = statusConfig[status]
                const Icon = config.icon
                
                return (
                    <Badge variant={config.variant} className={config.className}>
                        <Icon className="h-3 w-3 mr-1" />
                        {config.label}
                    </Badge>
                )
            },
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Date" />
            ),
            cell: ({ row }) => {
                const payment = row.original
                const date = payment.paidAt ? new Date(payment.paidAt) : new Date(payment.createdAt)
                return (
                    <div className="flex flex-col">
                        <span className="text-sm">
                            {date.toLocaleDateString("fr-FR", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </span>
                        <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(date, { addSuffix: true, locale: fr })}
                        </span>
                    </div>
                )
            },
        },
        {
            accessorKey: "chargilyCheckoutId",
            header: "Checkout ID",
            cell: ({ row }) => {
                const id = row.getValue("chargilyCheckoutId") as string
                return (
                    <span className="font-mono text-xs text-muted-foreground truncate max-w-[100px] block">
                        {id.slice(0, 8)}...
                    </span>
                )
            },
            enableSorting: false,
        },
    ]
}
