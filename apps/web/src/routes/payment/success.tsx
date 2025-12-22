import { createFileRoute, Link } from '@tanstack/react-router'
import { CheckCircle2, ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/payment/success')({
    component: PaymentSuccessPage,
})

function PaymentSuccessPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md border-green-500/20 bg-green-500/5">
                <CardHeader className="text-center pb-2">
                    <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
                        <CheckCircle2 className="h-10 w-10 text-green-600" />
                    </div>
                    <CardTitle className="text-2xl text-green-700">Paiement réussi !</CardTitle>
                    <CardDescription className="text-green-600/80">
                        Votre achat a été confirmé avec succès.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-center">
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span className="text-sm">Vos crédits ont été ajoutés à votre compte</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Vous pouvez maintenant utiliser vos crédits pour générer des images de haute qualité.
                    </p>
                </CardContent>
                <CardFooter className="flex flex-col gap-3">
                    <Button asChild className="w-full" size="lg">
                        <Link to="/dashboard/create">
                            <Sparkles className="mr-2 h-4 w-4" />
                            Commencer à créer
                        </Link>
                    </Button>
                    <Button asChild variant="ghost" className="w-full">
                        <Link to="/dashboard/projects">
                            Voir mes projets
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardFooter>
            </Card>
        </div>
    )
}
