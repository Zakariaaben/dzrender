import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { useQueryClient } from "@tanstack/react-query"
import { UserX, AlertTriangle } from "lucide-react"
import { toast } from "sonner"

export function ImpersonationBanner() {
    const queryClient = useQueryClient()
    const { data: session, refetch } = authClient.useSession()

    const isImpersonating = session?.session?.impersonatedBy

    if (!isImpersonating) {
        return null
    }

    const handleStopImpersonating = async () => {
        try {
            await authClient.admin.stopImpersonating({

            }, {
                onSuccess: async () => {
                    await queryClient.invalidateQueries()
                    refetch()
                }
            })

            toast.success("Impersonation arrêtée, vous êtes de retour à votre compte admin")

        } catch (error) {
            const message = error instanceof Error ? error.message : "Impossible d'arrêter l'impersonation"
            toast.error(message)
        }
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 shadow-lg backdrop-blur-sm">
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
                    <AlertTriangle className="h-5 w-5" />
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold">Mode Impersonation</span>
                        <span className="text-xs text-muted-foreground">
                            Connecté en tant que {session?.user?.name || session?.user?.email}
                        </span>
                    </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={handleStopImpersonating}
                    className="border-amber-500/50 hover:bg-amber-500/20 hover:text-amber-600 dark:hover:text-amber-400"
                >
                    <UserX className="mr-2 h-4 w-4" />
                    Arrêter
                </Button>
            </div>
        </div>
    )
}
