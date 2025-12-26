import {
    User2,
    ChevronUp,
    LayoutDashboard,
    FileText,
    Image as ImageIcon,
    LogOut,
    Sparkles,
    BarChart3,
    GraduationCap,
    MessageSquare,
    Users,
    CreditCard
} from "lucide-react"
import { Link, useNavigate } from "@tanstack/react-router"
import { authClient } from "@/lib/auth-client"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"
import { useTheme } from "next-themes"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,

    SidebarSeparator,
    useSidebar,
} from "@/components/ui/sidebar"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useQuery } from "@tanstack/react-query"
import { useTRPC } from "@/utils/trpc"

const items = [
    {
        title: "Créer",
        url: "/dashboard/create",
        icon: LayoutDashboard,
    },
    {
        title: "Projects",
        url: "/dashboard/projects", // Assuming this route might exist or will exist
        icon: FileText,
    },
    {
        title: "Generations",
        url: "/dashboard/generations", // Assuming this route might exist or will exist
        icon: ImageIcon,
    },

] as const

const adminItems = [
    {
        title: "Utilisateurs",
        url: "/dashboard/admin/users",
        icon: Users,
    },
    {
        title: "Paiements",
        url: "/dashboard/admin/payments",
        icon: CreditCard,
    },
    {
        title: "Metrics",
        url: "/dashboard/admin/metrics",
        icon: BarChart3,
    },
    {
        title: "Étudiants",
        url: "/dashboard/admin/student-verifications",
        icon: GraduationCap,
    },
    {
        title: "Contacts",
        url: "/dashboard/admin/contacts",
        icon: MessageSquare,
    },
] as const

export function AppSidebar() {
    const trpc = useTRPC()
    const { data: session } = authClient.useSession()
    const isAdmin = session?.user?.role === "admin"
    const { data: creditsData, isLoading: isCreditsLoading } = useQuery(trpc.credits.getRemaining.queryOptions())
    const { data: studentStatus } = useQuery(trpc.students.getMyVerificationStatus.queryOptions())
    const navigate = useNavigate()
    const { theme } = useTheme()
    const { state } = useSidebar()

    const isStudent = studentStatus?.isStudent && studentStatus?.studentExpiresAt && new Date(studentStatus.studentExpiresAt) > new Date()

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild className="justify-center">
                            <Link to="/">
                                {state === "collapsed" ? (
                                    <img src="/logo.svg" alt="DzRender" className="h-14 w-auto" />
                                ) : (
                                    <img src={theme === "dark" ? "/logo-text.svg" : "/logo-text-black.svg"} alt="DzRender" className="h-14 w-auto" />
                                )}
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                    <SidebarMenuItem className="flex justify-center">
                        <ModeToggle />
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Platform</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild tooltip={item.title} className="h-auto py-3 font-semibold">
                                        <Link to={item.url} activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>

                {isAdmin && (
                    <SidebarGroup>
                        <SidebarGroupLabel>Admin</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {adminItems.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild tooltip={item.title} className="h-auto py-3 font-semibold">
                                            <Link to={item.url} activeProps={{ className: "bg-sidebar-accent text-sidebar-accent-foreground" }}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                )}

                <SidebarSeparator />


            </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    <SidebarMenuItem className="p-2">
                        <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-medium text-muted-foreground">Solde actuel</span>
                                        {isStudent && (
                                            <div className="flex items-center gap-1 rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[10px] font-medium text-blue-500">
                                                <GraduationCap className="h-3 w-3" />
                                                Étudiant
                                            </div>
                                        )}
                                    </div>
                                    {isCreditsLoading ? (
                                        <Skeleton className="h-6 w-16" />
                                    ) : (
                                        <span className="text-xl font-bold text-foreground">{creditsData?.remainingCredits ?? 0}</span>
                                    )}
                                </div>
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                                    <Sparkles className="h-4 w-4" />
                                </div>
                            </div>

                            <Button size="sm" className="w-full shadow-none" asChild>
                                <Link to="/dashboard/plans">
                                    Obtenir des crédits
                                </Link>
                            </Button>
                        </div>
                    </SidebarMenuItem>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                >
                                    {session?.user?.image ? (
                                        <img src={session.user.image} alt={session.user.name} className="h-8 w-8 rounded-lg" />
                                    ) : (
                                        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                                            <User2 className="size-4" />
                                        </div>
                                    )}
                                    <div className="grid flex-1 text-left text-sm leading-tight">
                                        <span className="truncate font-semibold">{session?.user?.name || "User"}</span>
                                        <span className="truncate text-xs">{session?.user?.email || "user@example.com"}</span>
                                    </div>
                                    <ChevronUp className="ml-auto size-4" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                side="top"
                                className="w-[--radix-popper-anchor-width]"
                            >
                                {/* <DropdownMenuItem>
                                    <span>Account</span>
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                    <span>Billing</span>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator /> */}
                                <DropdownMenuItem onClick={() => {
                                    authClient.signOut({
                                        fetchOptions: {
                                            onSuccess: () => {
                                                navigate({ to: "/" })
                                            }
                                        }
                                    })
                                }}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Sign out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}
