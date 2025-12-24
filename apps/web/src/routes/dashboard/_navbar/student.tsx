import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { submitStudentVerificationInputSchema } from "@dzrender/schemas"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useTRPC } from "@/utils/trpc"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Loader2, GraduationCap, CheckCircle2, Clock, XCircle, AlertCircle, AlertTriangle } from "lucide-react"
import { DocumentUploader } from "@/features/generation"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from '@/components/ui/alert'

export const Route = createFileRoute('/dashboard/_navbar/student')({
    component: StudentVerificationPage,
})

function StudentVerificationPage() {
    const trpc = useTRPC()
    const { data: status, isLoading, refetch } = useQuery(trpc.students.getMyVerificationStatus.queryOptions())

    const submitMutation = useMutation({
        ...trpc.students.submitVerification.mutationOptions(),
        onSuccess: () => {
            toast.success("Demande envoyée avec succès", {
                description: "Nous examinerons vos documents dans les plus brefs délais."
            })
            refetch()
        },
        onError: (error) => {
            toast.error("Erreur lors de l'envoi", {
                description: error.message || "Une erreur est survenue, veuillez réessayer."
            })
        }
    })

    const form = useForm({
        defaultValues: {
            firstName: '',
            lastName: '',
            university: '',
            fieldOfStudy: '',
            studentCardUrl: '',
            certificateUrl: '',
        },
        onSubmit: async ({ value }) => {
            submitMutation.mutate(value)
        },
        validators: {
            onSubmit: submitStudentVerificationInputSchema
        }
    })

    if (isLoading) {
        return (
            <div className="flex h-[50vh] w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        )
    }

    const isStudent = status?.isStudent
    const requestStatus = status?.latestRequest?.status
    const rejectionReason = status?.latestRequest?.rejectionReason
    const canResubmit = status?.latestRequest?.canResubmit

    if (isStudent && status?.studentExpiresAt && new Date(status.studentExpiresAt) > new Date()) {
        return (
            <div className="container max-w-2xl py-10 mx-auto">
                <Card className="border-green-500/20 bg-green-500/5 mx-auto">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10">
                            <GraduationCap className="h-8 w-8 text-green-600" />
                        </div>
                        <CardTitle className="text-2xl text-green-700">Vous êtes vérifié comme étudiant</CardTitle>
                        <CardDescription className="text-green-600/80">
                            Profitez de vos avantages exclusifs sur toute la plateforme.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                        <div className="flex justify-center">
                            <Badge variant="outline" className="border-green-500/30 bg-green-500/10 text-green-700 px-3 py-1 text-sm">
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Statut actif jusqu'au {new Date(status.studentExpiresAt).toLocaleDateString()}
                            </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            Votre statut sera automatiquement révoqué après la date d'expiration. Vous pourrez soumettre une nouvelle demande à ce moment-là.
                        </p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (requestStatus === 'pending') {
        return (
            <div className="container max-w-2xl py-10 mx-auto">
                <Card className="border-yellow-500/20 bg-yellow-500/5 mx-auto">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10">
                            <Clock className="h-8 w-8 text-yellow-600" />
                        </div>
                        <CardTitle className="text-2xl text-yellow-700">Demande en cours de traitement</CardTitle>
                        <CardDescription className="text-yellow-600/80">
                            Votre demande de vérification est en cours d'examen par notre équipe.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                        <p className="text-sm text-muted-foreground">
                            Ce processus prend généralement moins de 24 heures. Vous recevrez une notification dès que votre statut sera mis à jour.
                        </p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    if (requestStatus === 'rejected' && !canResubmit) {
        return (
            <div className="container max-w-2xl py-10 mx-auto">
                <Card className="border-red-500/20 bg-red-500/5 mx-auto">
                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
                            <XCircle className="h-8 w-8 text-red-600" />
                        </div>
                        <CardTitle className="text-2xl text-red-700">Demande refusée</CardTitle>
                        <CardDescription className="text-red-600/80">
                            Votre demande de vérification étudiant a été refusée.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-center">
                        {rejectionReason && (
                            <div className="bg-red-500/10 p-4 rounded-lg">
                                <p className="text-sm font-medium text-red-700">Raison du refus :</p>
                                <p className="text-sm text-red-600/80 mt-1">{rejectionReason}</p>
                            </div>
                        )}
                        <p className="text-sm text-muted-foreground">
                            Si vous pensez qu'il s'agit d'une erreur, veuillez contacter notre support à l'adresse suivante :
                        </p>
                        <a
                            href="mailto:support@dzrender.com"
                            className="inline-flex items-center gap-2 text-primary hover:underline"
                        >
                            support@dzrender.com
                        </a>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const showRejectionWarning = requestStatus === 'rejected' && canResubmit

    return (
        <div className="container max-w-2xl py-10 space-y-6 mx-auto">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Vérification Étudiant</h1>
                <p className="text-muted-foreground mt-2">
                    Bénéficiez de tarifs préférentiels en vérifiant votre statut étudiant.
                </p>
            </div>

            {showRejectionWarning && (
                <Alert className="border-amber-500/50 bg-amber-500/10 text-amber-700 [&>svg]:text-amber-600">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="text-amber-700">
                        <p className="font-medium">Votre demande précédente a été refusée</p>
                        {rejectionReason && (
                            <p className="mt-1 text-amber-600/90">Raison : {rejectionReason}</p>
                        )}
                        <p className="mt-1 text-amber-600/90">Vous pouvez soumettre une nouvelle demande avec des documents corrigés.</p>
                    </AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Formulaire de vérification</CardTitle>
                    <CardDescription>
                        Tous les champs sont obligatoires. Vos documents ne seront utilisés que pour la vérification.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); form.handleSubmit() }}>
                    <CardContent className="space-y-6">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <form.Field name="firstName">
                                {(field) => (
                                    <div className="space-y-2">
                                        <Label htmlFor="firstName">Prénom</Label>
                                        <Input
                                            id="firstName"
                                            placeholder="Votre prénom"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                        />
                                        {field.state.meta.errors[0] && (
                                            <p className="text-sm text-destructive">{String(field.state.meta.errors[0])}</p>
                                        )}
                                    </div>
                                )}
                            </form.Field>
                            <form.Field name="lastName">
                                {(field) => (
                                    <div className="space-y-2">
                                        <Label htmlFor="lastName">Nom</Label>
                                        <Input
                                            id="lastName"
                                            placeholder="Votre nom de famille"
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                        />
                                        {field.state.meta.errors[0] && (
                                            <p className="text-sm text-destructive">{String(field.state.meta.errors[0])}</p>
                                        )}
                                    </div>
                                )}
                            </form.Field>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <form.Field name="university">
                                {(field) => (
                                    <div className="space-y-2">
                                        <Label htmlFor="university">Université / École</Label>
                                        <Input
                                            id="university"
                                            placeholder="Ex: USTHB, ESI..."
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                        />
                                        {field.state.meta.errors[0] && (
                                            <p className="text-sm text-destructive">{String(field.state.meta.errors[0])}</p>
                                        )}
                                    </div>
                                )}
                            </form.Field>
                            <form.Field name="fieldOfStudy">
                                {(field) => (
                                    <div className="space-y-2">
                                        <Label htmlFor="field">Filière d'étude</Label>
                                        <Input
                                            id="field"
                                            placeholder="Ex: Informatique, Architecture..."
                                            value={field.state.value}
                                            onChange={(e) => field.handleChange(e.target.value)}
                                        />
                                        {field.state.meta.errors[0] && (
                                            <p className="text-sm text-destructive">{String(field.state.meta.errors[0])}</p>
                                        )}
                                    </div>
                                )}
                            </form.Field>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <form.Field name="studentCardUrl">
                                {(field) => (
                                    <DocumentUploader
                                        label="Carte d'étudiant (Année en cours)"
                                        previewUrl={field.state.value || null}
                                        onPreviewChange={(url) => field.handleChange(url || "")}
                                        onUploadSuccess={(url) => field.handleChange(url)}
                                        onUploadError={(msg) => toast.error(msg)}
                                    />
                                )}
                            </form.Field>

                            <form.Field name="certificateUrl">
                                {(field) => (
                                    <DocumentUploader
                                        label="Certificat de scolarité"
                                        previewUrl={field.state.value || null}
                                        onPreviewChange={(url) => field.handleChange(url || "")}
                                        onUploadSuccess={(url) => field.handleChange(url)}
                                        onUploadError={(msg) => toast.error(msg)}
                                    />
                                )}
                            </form.Field>
                        </div>

                        <Alert className="bg-muted/50 border-none">
                            <AlertCircle className="h-4 w-4 text-muted-foreground" />
                            <AlertDescription className="text-xs text-muted-foreground">
                                Assurez-vous que les documents sont clairs, lisibles et correspondent à l'année universitaire en cours. Les formats acceptés sont JPG, PNG et PDF.
                            </AlertDescription>
                        </Alert>
                    </CardContent>
                    <CardFooter className="flex justify-end">
                        <form.Subscribe selector={(state) => state.canSubmit}>
                            {(canSubmit) => (
                                <Button
                                    type="submit"
                                    disabled={submitMutation.isPending || !canSubmit}
                                    size="lg"
                                >
                                    {submitMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Soumettre la demande
                                </Button>
                            )}
                        </form.Subscribe>
                    </CardFooter>
                </form>
            </Card>
        </div>
    )
}
