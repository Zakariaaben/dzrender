import type { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatDistanceToNow } from "date-fns"
import { fr } from "date-fns/locale"
import { UserRowActions } from "./user-row-actions"
import { Shield, GraduationCap, Ban, CheckCircle2 } from "lucide-react"

export type UserTableRow = {
    id: string
    name: string | null
    email: string
    emailVerified: boolean
    image: string | null
    credits: number | null
    role: string | null
    banned: boolean | null
    banReason: string | null
    banExpires: Date | null
    isStudent: boolean | null
    studentVerifiedAt: Date | null
    studentExpiresAt: Date | null
    createdAt: Date
    updatedAt: Date
}

export type UsersTableColumnsProps = {
    onViewStats: (user: UserTableRow) => void
    onEditCredits: (user: UserTableRow) => void
    onBan: (user: UserTableRow) => void
    onUnban: (user: UserTableRow) => void
    onImpersonate: (user: UserTableRow) => void
}

function getInitials(name: string | null, email: string): string {
    if (name) {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2)
    }
    return email.slice(0, 2).toUpperCase()
}

export function createUsersTableColumns(props: UsersTableColumnsProps): ColumnDef<UserTableRow>[] {
    return [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Sélectionner tout"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Sélectionner la ligne"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: "name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Utilisateur" />
            ),
            cell: ({ row }) => {
                const user = row.original
                return (
                    <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                            <AvatarImage src={user.image ?? undefined} alt={user.name ?? user.email} />
                            <AvatarFallback className="text-xs">
                                {getInitials(user.name, user.email)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col">
                            <span className="font-medium truncate max-w-[200px]">
                                {user.name || "Sans nom"}
                            </span>
                            <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                                {user.email}
                            </span>
                        </div>
                    </div>
                )
            },
        },
        {
            accessorKey: "role",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Rôle" />
            ),
            cell: ({ row }) => {
                const role = row.getValue("role") as string | null
                const isAdmin = role === "admin"
                return (
                    <Badge
                        variant={isAdmin ? "default" : "secondary"}
                        className={isAdmin ? "bg-purple-600 hover:bg-purple-700" : ""}
                    >
                        {isAdmin && <Shield className="h-3 w-3 mr-1" />}
                        {isAdmin ? "Admin" : "User"}
                    </Badge>
                )
            },
            filterFn: (row, id, value) => {
                return value.includes(row.getValue(id))
            },
        },
        {
            id: "status",
            header: "Statut",
            cell: ({ row }) => {
                const user = row.original
                const isBanned = user.banned
                const isStudent = user.isStudent && user.studentExpiresAt && new Date(user.studentExpiresAt) > new Date()
                const isVerified = user.emailVerified

                return (
                    <div className="flex flex-wrap gap-1">
                        {isBanned && (
                            <Badge variant="destructive" className="text-xs">
                                <Ban className="h-3 w-3 mr-1" />
                                Banni
                            </Badge>
                        )}
                        {isStudent && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-blue-200 text-xs">
                                <GraduationCap className="h-3 w-3 mr-1" />
                                Étudiant
                            </Badge>
                        )}
                        {isVerified && (
                            <Badge variant="outline" className="text-xs text-green-600 border-green-200">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                Vérifié
                            </Badge>
                        )}
                        {!isBanned && !isStudent && !isVerified && (
                            <span className="text-muted-foreground text-xs">—</span>
                        )}
                    </div>
                )
            },
        },
        {
            accessorKey: "credits",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Crédits" />
            ),
            cell: ({ row }) => {
                const credits = row.getValue("credits") as number | null
                const value = credits ?? 0
                return (
                    <span
                        className={`font-mono font-medium ${
                            value === 0
                                ? "text-red-600"
                                : value < 100
                                  ? "text-orange-600"
                                  : "text-green-600"
                        }`}
                    >
                        {value.toLocaleString()}
                    </span>
                )
            },
        },
        {
            accessorKey: "createdAt",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} label="Créé le" />
            ),
            cell: ({ row }) => {
                const date = new Date(row.getValue("createdAt"))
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
            id: "actions",
            cell: ({ row }) => (
                <UserRowActions
                    user={row.original}
                    onViewStats={props.onViewStats}
                    onEditCredits={props.onEditCredits}
                    onBan={props.onBan}
                    onUnban={props.onUnban}
                    onImpersonate={props.onImpersonate}
                />
            ),
        },
    ]
}
