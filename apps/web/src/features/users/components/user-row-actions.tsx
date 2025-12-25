import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    MoreHorizontal,
    BarChart3,
    Coins,
    Ban,
    UserCheck,
    UserCog,
    Copy,
} from "lucide-react"
import { toast } from "sonner"
import type { UserTableRow } from "./users-table-columns"

interface UserRowActionsProps {
    user: UserTableRow
    onViewStats: (user: UserTableRow) => void
    onEditCredits: (user: UserTableRow) => void
    onBan: (user: UserTableRow) => void
    onUnban: (user: UserTableRow) => void
    onImpersonate: (user: UserTableRow) => void
}

export function UserRowActions({
    user,
    onViewStats,
    onEditCredits,
    onBan,
    onUnban,
    onImpersonate,
}: UserRowActionsProps) {
    const handleCopyId = () => {
        navigator.clipboard.writeText(user.id)
        toast.success("ID copié dans le presse-papiers")
    }

    const isBanned = user.banned

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Ouvrir le menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onViewStats(user)}>
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Voir les stats
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEditCredits(user)}>
                    <Coins className="mr-2 h-4 w-4" />
                    Gérer les crédits
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => onImpersonate(user)}>
                    <UserCog className="mr-2 h-4 w-4" />
                    Impersonate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {isBanned ? (
                    <DropdownMenuItem
                        onClick={() => onUnban(user)}
                        className="text-green-600 focus:text-green-600"
                    >
                        <UserCheck className="mr-2 h-4 w-4" />
                        Débannir
                    </DropdownMenuItem>
                ) : (
                    <DropdownMenuItem
                        onClick={() => onBan(user)}
                        className="text-destructive focus:text-destructive"
                    >
                        <Ban className="mr-2 h-4 w-4" />
                        Bannir
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleCopyId}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copier l'ID
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
