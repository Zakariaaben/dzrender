import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTRPC } from "@/utils/trpc"
import { toast } from "sonner"
import { Loader2, Plus, Minus } from "lucide-react"
import type { UserTableRow } from "./users-table-columns"

interface UserCreditsDialogProps {
    user: UserTableRow | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess: () => void
}

export function UserCreditsDialog({
    user,
    open,
    onOpenChange,
    onSuccess,
}: UserCreditsDialogProps) {
    const trpc = useTRPC()
    const [mode, setMode] = useState<"add" | "remove">("add")
    const [amount, setAmount] = useState("")
    const [reason, setReason] = useState("")

    const adjustMutation = useMutation({
        ...trpc.users.adjustCredits.mutationOptions(),
        onSuccess: (data) => {
            toast.success(
                `Crédits ${mode === "add" ? "ajoutés" : "retirés"} avec succès. Nouveau solde: ${data.newCredits}`
            )
            onSuccess()
            handleClose()
        },
        onError: (error) => {
            toast.error(`Erreur: ${error.message}`)
        },
    })

    const handleClose = () => {
        setAmount("")
        setReason("")
        setMode("add")
        onOpenChange(false)
    }

    const handleSubmit = () => {
        if (!user) return

        const numAmount = parseInt(amount, 10)
        if (isNaN(numAmount) || numAmount <= 0) {
            toast.error("Veuillez entrer un montant valide")
            return
        }

        adjustMutation.mutate({
            userId: user.id,
            amount: mode === "add" ? numAmount : -numAmount,
            reason: reason || undefined,
        })
    }

    if (!user) return null

    const currentCredits = user.credits ?? 0
    const numAmount = parseInt(amount, 10) || 0
    const newBalance =
        mode === "add" ? currentCredits + numAmount : Math.max(0, currentCredits - numAmount)

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Gérer les crédits</DialogTitle>
                    <DialogDescription>
                        Ajustez les crédits pour {user.name || user.email}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="flex items-center justify-between rounded-lg border p-3 bg-muted/50">
                        <span className="text-sm text-muted-foreground">Solde actuel</span>
                        <span className="font-semibold">{currentCredits.toLocaleString()} crédits</span>
                    </div>

                    <Tabs value={mode} onValueChange={(v) => setMode(v as "add" | "remove")}>
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="add" className="gap-2">
                                <Plus className="h-4 w-4" />
                                Ajouter
                            </TabsTrigger>
                            <TabsTrigger value="remove" className="gap-2">
                                <Minus className="h-4 w-4" />
                                Retirer
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    <div className="space-y-2">
                        <Label htmlFor="amount">Montant</Label>
                        <Input
                            id="amount"
                            type="number"
                            min="1"
                            placeholder="Entrez le nombre de crédits"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="reason">Raison (optionnel)</Label>
                        <Textarea
                            id="reason"
                            placeholder="Ex: Remboursement, bonus, correction..."
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={2}
                        />
                    </div>

                    {numAmount > 0 && (
                        <div
                            className={`flex items-center justify-between rounded-lg border p-3 ${
                                mode === "add"
                                    ? "border-green-200 bg-green-50"
                                    : "border-orange-200 bg-orange-50"
                            }`}
                        >
                            <span className="text-sm text-muted-foreground">Nouveau solde</span>
                            <span
                                className={`font-semibold ${
                                    mode === "add" ? "text-green-600" : "text-orange-600"
                                }`}
                            >
                                {newBalance.toLocaleString()} crédits
                            </span>
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={adjustMutation.isPending}>
                        Annuler
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={adjustMutation.isPending || !amount || parseInt(amount, 10) <= 0}
                        className={mode === "add" ? "bg-green-600 hover:bg-green-700" : ""}
                    >
                        {adjustMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {mode === "add" ? "Ajouter" : "Retirer"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
