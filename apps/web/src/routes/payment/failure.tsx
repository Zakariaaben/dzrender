import { createFileRoute, Link } from '@tanstack/react-router'
import { XCircle, ArrowRight, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/payment/failure')({
    component: PaymentFailurePage,
})

function PaymentFailurePage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md border-red-500/20 bg-red-500/5">
                <CardHeader className="text-center pb-2">
                    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10">
                        <XCircle className="h-10 w-10 text-red-600" />
                    </div>
                    <CardTitle className="text-2xl text-red-700">Paiement échoué</CardTitle>
                    <CardDescription className="text-red-600/80">
                        Votre paiement n'a pas pu être traité.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                    <p className="text-sm text-muted-foreground">
                        Le paiement a été annulé ou une erreur s'est produite. 
                        Aucun montant n'a été débité de votre compte.
                    </p>
                    <div className="bg-muted/50 rounded-lg p-4">
                        <p className="text-xs text-muted-foreground">
                            Si le problème persiste, veuillez contacter notre support à{' '}
                            <a href="mailto:support@dzrender.com" className="text-primary hover:underline">
                                support@dzrender.com
                            </a>
                        </p>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                    <Button asChild className="w-full" size="lg">
                        <Link to="/dashboard/plans">
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Réessayer
                        </Link>
                    </Button>
                    <Button asChild variant="ghost" className="w-full">
                        <Link to="/dashboard/projects">
                            Retour au dashboard
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
