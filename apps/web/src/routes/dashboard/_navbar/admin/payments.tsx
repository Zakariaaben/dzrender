import { createFileRoute } from "@tanstack/react-router"
import { PaymentsDataTable } from "@/features/payments"

export const Route = createFileRoute("/dashboard/_navbar/admin/payments")({
    component: PaymentsPage,
})

function PaymentsPage() {
    return (
        <div className="flex flex-col gap-6 p-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">
                    Paiements Chargily
                </h1>
                <p className="text-muted-foreground">
                    Historique des paiements et achats de crédits.
                </p>
            </div>

            <PaymentsDataTable />
        </div>
    )
}
