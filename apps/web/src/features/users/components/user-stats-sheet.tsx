import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { useTRPC } from "@/utils/trpc"
import { useQuery } from "@tanstack/react-query"
import { formatDistanceToNow, format } from "date-fns"
import { fr } from "date-fns/locale"
import {
    Shield,
    GraduationCap,
    Ban,
    Image,
    FolderOpen,
    Coins,
    ShoppingCart,
    Clock,
    Calendar,
    CheckCircle2,
    XCircle,
} from "lucide-react"
import type { UserTableRow } from "./users-table-columns"

interface UserStatsSheetProps {
    user: UserTableRow | null
    open: boolean
    onOpenChange: (open: boolean) => void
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

function StatCard({
    icon: Icon,
    label,
    value,
    subValue,
    className,
}: {
    icon: React.ComponentType<{ className?: string }>
    label: string
    value: string | number
    subValue?: string
    className?: string
}) {
    return (
        <Card className={className}>
            <CardContent className="p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <span className="text-lg font-semibold">{value}</span>
                        {subValue && (
                            <span className="text-xs text-muted-foreground">{subValue}</span>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

export function UserStatsSheet({ user, open, onOpenChange }: UserStatsSheetProps) {
    const trpc = useTRPC()

    const { data: stats, isLoading } = useQuery({
        ...trpc.users.getStats.queryOptions({ userId: user?.id ?? "" }),
        enabled: !!user && open,
    })

    if (!user) return null

    const isAdmin = user.role === "admin"
    const isBanned = user.banned
    const isStudent =
        user.isStudent &&
        user.studentExpiresAt &&
        new Date(user.studentExpiresAt) > new Date()

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
                <SheetHeader className="space-y-4">
                    <div className="flex items-start gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage
                                src={user.image ?? undefined}
                                alt={user.name ?? user.email}
                            />
                            <AvatarFallback className="text-lg">
                                {getInitials(user.name, user.email)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col gap-2">
                            <SheetTitle className="text-left">
                                {user.name || "Sans nom"}
                            </SheetTitle>
                            <SheetDescription className="text-left">
                                {user.email}
                            </SheetDescription>
                            <div className="flex flex-wrap gap-1">
                                <Badge
                                    variant={isAdmin ? "default" : "secondary"}
                                    className={isAdmin ? "bg-purple-600" : ""}
                                >
                                    {isAdmin && <Shield className="h-3 w-3 mr-1" />}
                                    {isAdmin ? "Admin" : "User"}
                                </Badge>
                                {isBanned && (
                                    <Badge variant="destructive">
                                        <Ban className="h-3 w-3 mr-1" />
                                        Banni
                                    </Badge>
                                )}
                                {isStudent && (
                                    <Badge
                                        variant="secondary"
                                        className="bg-blue-100 text-blue-800 border-blue-200"
                                    >
                                        <GraduationCap className="h-3 w-3 mr-1" />
                                        Étudiant
                                    </Badge>
                                )}
                            </div>
                        </div>
                    </div>
                </SheetHeader>

                <div className="mt-6 space-y-6">
                    <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">
                            Statistiques
                        </h3>
                        {isLoading ? (
                            <div className="grid grid-cols-2 gap-3">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <Skeleton key={i} className="h-24" />
                                ))}
                            </div>
                        ) : stats ? (
                            <div className="grid grid-cols-2 gap-3">
                                <StatCard
                                    icon={Image}
                                    label="Générations"
                                    value={stats.generationsCount}
                                    subValue={`${stats.completedGenerationsCount} réussies, ${stats.failedGenerationsCount} échouées`}
                                />
                                <StatCard
                                    icon={FolderOpen}
                                    label="Projets"
                                    value={stats.projectsCount}
                                />
                                <StatCard
                                    icon={Coins}
                                    label="Crédits dépensés"
                                    value={stats.totalCreditsSpent.toLocaleString()}
                                />
                                <StatCard
                                    icon={ShoppingCart}
                                    label="Crédits achetés"
                                    value={stats.totalCreditsPurchased.toLocaleString()}
                                />
                            </div>
                        ) : null}
                    </div>

                    <div>
                        <h3 className="text-sm font-medium text-muted-foreground mb-3">
                            Informations du compte
                        </h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center justify-between py-2 border-b">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Coins className="h-4 w-4" />
                                    Solde actuel
                                </span>
                                <span className="font-medium">
                                    {(user.credits ?? 0).toLocaleString()} crédits
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    {user.emailVerified ? (
                                        <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    ) : (
                                        <XCircle className="h-4 w-4 text-red-600" />
                                    )}
                                    Email vérifié
                                </span>
                                <span className={user.emailVerified ? "text-green-600" : "text-red-600"}>
                                    {user.emailVerified ? "Oui" : "Non"}
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b">
                                <span className="text-muted-foreground flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Inscription
                                </span>
                                <span>
                                    {format(new Date(user.createdAt), "dd MMM yyyy", {
                                        locale: fr,
                                    })}
                                </span>
                            </div>
                            {stats?.lastGenerationAt && (
                                <div className="flex items-center justify-between py-2 border-b">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <Clock className="h-4 w-4" />
                                        Dernière génération
                                    </span>
                                    <span>
                                        {formatDistanceToNow(new Date(stats.lastGenerationAt), {
                                            addSuffix: true,
                                            locale: fr,
                                        })}
                                    </span>
                                </div>
                            )}
                            {stats?.lastPurchaseAt && (
                                <div className="flex items-center justify-between py-2 border-b">
                                    <span className="text-muted-foreground flex items-center gap-2">
                                        <ShoppingCart className="h-4 w-4" />
                                        Dernier achat
                                    </span>
                                    <span>
                                        {formatDistanceToNow(new Date(stats.lastPurchaseAt), {
                                            addSuffix: true,
                                            locale: fr,
                                        })}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {isBanned && (
                        <div>
                            <h3 className="text-sm font-medium text-destructive mb-3">
                                Informations du bannissement
                            </h3>
                            <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 space-y-2">
                                {user.banReason && (
                                    <div>
                                        <span className="text-xs text-muted-foreground">Raison</span>
                                        <p className="text-sm">{user.banReason}</p>
                                    </div>
                                )}
                                {user.banExpires && (
                                    <div>
                                        <span className="text-xs text-muted-foreground">Expire le</span>
                                        <p className="text-sm">
                                            {format(new Date(user.banExpires), "dd MMM yyyy à HH:mm", {
                                                locale: fr,
                                            })}
                                        </p>
                                    </div>
                                )}
                                {!user.banExpires && (
                                    <p className="text-sm text-destructive font-medium">
                                        Bannissement permanent
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {isStudent && (
                        <div>
                            <h3 className="text-sm font-medium text-blue-600 mb-3">
                                Statut étudiant
                            </h3>
                            <div className="rounded-lg border border-blue-200 bg-blue-50 p-4 space-y-2">
                                {user.studentVerifiedAt && (
                                    <div>
                                        <span className="text-xs text-muted-foreground">Vérifié le</span>
                                        <p className="text-sm">
                                            {format(new Date(user.studentVerifiedAt), "dd MMM yyyy", {
                                                locale: fr,
                                            })}
                                        </p>
                                    </div>
                                )}
                                {user.studentExpiresAt && (
                                    <div>
                                        <span className="text-xs text-muted-foreground">Expire le</span>
                                        <p className="text-sm">
                                            {format(new Date(user.studentExpiresAt), "dd MMM yyyy", {
                                                locale: fr,
                                            })}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="text-xs text-muted-foreground pt-4 border-t">
                        <span className="font-mono">ID: {user.id}</span>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    )
}
