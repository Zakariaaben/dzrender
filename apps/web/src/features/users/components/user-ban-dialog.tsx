import { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { authClient } from "@/lib/auth-client"
import { toast } from "sonner"
import { Loader2, Ban, AlertTriangle } from "lucide-react"
import type { UserTableRow } from "./users-table-columns"

interface UserBanDialogProps {
    user: UserTableRow | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}

const DURATION_OPTIONS = [
    { value: "1d", label: "1 jour", ms: 24 * 60 * 60 * 1000 },
    { value: "7d", label: "7 jours", ms: 7 * 24 * 60 * 60 * 1000 },
    { value: "30d", label: "30 jours", ms: 30 * 24 * 60 * 60 * 1000 },
    { value: "90d", label: "90 jours", ms: 90 * 24 * 60 * 60 * 1000 },
    { value: "permanent", label: "Permanent", ms: undefined },
]

export function UserBanDialog({
    user,
    open,
    onOpenChange,
    onSuccess,
}: UserBanDialogProps) {
    const [reason, setReason] = useState("")
    const [duration, setDuration] = useState("7d")
    const [isLoading, setIsLoading] = useState(false)

    const handleClose = () => {
        setReason("")
        setDuration("7d")
        onOpenChange(false)
    }

    const handleBan = async () => {
        if (!user) return

        if (!reason.trim()) {
            toast.error("Veuillez entrer une raison pour le bannissement")
            return
        }

        setIsLoading(true)
        try {
            const selectedDuration = DURATION_OPTIONS.find((d) => d.value === duration)

            await authClient.admin.banUser({
                userId: user.id,
                banReason: reason,
                banExpiresIn: selectedDuration?.ms,
            })

            toast.success(`${user.name || user.email} a été banni avec succès`)
            onSuccess()
            handleClose()
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Impossible de bannir l'utilisateur"
            toast.error(message)
        } finally {
            setIsLoading(false)
        }
    }

    if (!user) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-destructive">
                        <Ban className="h-5 w-5" />
                        Bannir l'utilisateur
                    </DialogTitle>
                    <DialogDescription>
                        Vous êtes sur le point de bannir {user.name || user.email}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="rounded-lg border border-orange-200 bg-orange-50 p-3 flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div className="text-sm text-orange-800">
                            <p className="font-medium">Attention</p>
                            <p>
                                Les sessions actives de l'utilisateur seront terminées et il ne
                                pourra plus se connecter pendant la durée du bannissement.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="duration">Durée du bannissement</Label>
                        <Select value={duration} onValueChange={setDuration}>
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {DURATION_OPTIONS.map((option) => (
                                    <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reason">
                            Raison du bannissement <span className="text-destructive">*</span>
                        </Label>
                        <Textarea
                            id="reason"
                            placeholder="Ex: Violation des conditions d'utilisation, spam, comportement abusif..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isLoading}>
                        Annuler
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleBan}
                        disabled={isLoading || !reason.trim()}
                    >
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Bannir l'utilisateur
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
