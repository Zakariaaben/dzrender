import { createFileRoute } from '@tanstack/react-router'
import { useTRPC } from '@/utils/trpc'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useState } from 'react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Check, X, FileText, Loader2, Search, ExternalLink } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export const Route = createFileRoute('/dashboard/admin/student-verifications')({
    component: StudentVerificationsPage,
})

type VerificationStatus = 'pending' | 'approved' | 'rejected'
type FilterStatus = VerificationStatus | 'all'

function StudentVerificationsPage() {
    const trpc = useTRPC()
    const queryClient = useQueryClient()
    const [filter, setFilter] = useState<FilterStatus>('all')
    const [search, setSearch] = useState('')
    const [rejectionReason, setRejectionReason] = useState('')
    const [canResubmit, setCanResubmit] = useState(true)
    const [selectedVerification, setSelectedVerification] = useState<{ id: string, action: 'approve' | 'reject' } | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const { data: verifications, isLoading } = useQuery(trpc.students.getAllVerifications.queryOptions())
    
    const reviewMutation = useMutation({
        ...trpc.students.reviewVerification.mutationOptions(),
        onSuccess: () => {
            toast.success("Statut mis à jour avec succès")
            queryClient.invalidateQueries({ queryKey: trpc.students.getAllVerifications.queryKey() })
            handleCloseDialog()
        },
        onError: (error) => {
            toast.error(`Erreur: ${error.message}`)
        }
    })

    const handleAction = (id: string, action: 'approve' | 'reject') => {
        setSelectedVerification({ id, action })
        setRejectionReason('')
        setCanResubmit(true)
        setIsDialogOpen(true)
    }

    const handleCloseDialog = () => {
        setIsDialogOpen(false)
        setSelectedVerification(null)
        setRejectionReason('')
        setCanResubmit(true)
    }

    const handleConfirm = () => {
        if (!selectedVerification) return

        reviewMutation.mutate({
            requestId: selectedVerification.id,
            action: selectedVerification.action,
            rejectionReason: selectedVerification.action === 'reject' ? rejectionReason : undefined,
            canResubmit: selectedVerification.action === 'reject' ? canResubmit : undefined
        })
    }

    const filteredVerifications = verifications?.filter(v => {
        const matchesStatus = filter === 'all' || v.status === filter
        const searchLower = search.toLowerCase()
        const matchesSearch = !search || 
            v.user.name?.toLowerCase().includes(searchLower) ||
            v.user.email?.toLowerCase().includes(searchLower) ||
            v.university?.toLowerCase().includes(searchLower) ||
            v.firstName?.toLowerCase().includes(searchLower) ||
            v.lastName?.toLowerCase().includes(searchLower)
        return matchesStatus && matchesSearch
    }) || []

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200">En attente</Badge>
            case 'approved':
                return <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Approuvé</Badge>
            case 'rejected':
                return <Badge variant="destructive">Rejeté</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }

    return (
        <div className="flex flex-col gap-6 p-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Vérifications Étudiants</h1>
                <p className="text-muted-foreground">
                    Gérer les demandes de vérification du statut étudiant.
                </p>
            </div>

            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Rechercher par nom, email, université..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            <Tabs defaultValue="all" value={filter} onValueChange={(v) => setFilter(v as FilterStatus)} className="w-full">
                <TabsList>
                    <TabsTrigger value="all">Tout</TabsTrigger>
                    <TabsTrigger value="pending">En attente</TabsTrigger>
                    <TabsTrigger value="approved">Approuvé</TabsTrigger>
                    <TabsTrigger value="rejected">Rejeté</TabsTrigger>
                </TabsList>

                <div className="mt-6">
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : filteredVerifications.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            Aucune demande trouvée pour ce filtre.
                        </div>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Étudiant</TableHead>
                                        <TableHead>Prénom</TableHead>
                                        <TableHead>Nom</TableHead>
                                        <TableHead>Université</TableHead>
                                        <TableHead>Filière</TableHead>
                                        <TableHead>Statut</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Documents</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredVerifications.map((verification) => (
                                        <TableRow key={verification.id}>
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium">
                                                        {verification.user.name || 'Sans nom'}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {verification.user.email}
                                                    </span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{verification.firstName || '-'}</TableCell>
                                            <TableCell>{verification.lastName || '-'}</TableCell>
                                            <TableCell>{verification.university || '-'}</TableCell>
                                            <TableCell>{verification.fieldOfStudy || '-'}</TableCell>
                                            <TableCell>
                                                <div className="flex flex-col gap-1">
                                                    {getStatusBadge(verification.status)}
                                                    {verification.status === 'rejected' && verification.rejectionReason && (
                                                        <span className="text-xs text-destructive max-w-[150px] truncate" title={verification.rejectionReason}>
                                                            {verification.rejectionReason}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col text-xs">
                                                    <span>{format(new Date(verification.createdAt), 'dd MMM yyyy', { locale: fr })}</span>
                                                    {verification.reviewedAt && (
                                                        <span className="text-muted-foreground">
                                                            Traité: {format(new Date(verification.reviewedAt), 'dd/MM/yy', { locale: fr })}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-1">
                                                    {verification.certificateUrl && (
                                                        <Button variant="outline" size="sm" asChild>
                                                            <a href={verification.certificateUrl} target="_blank" rel="noopener noreferrer" title="Voir le certificat">
                                                                <FileText className="h-3 w-3 mr-1" />
                                                                Certificat
                                                                <ExternalLink className="h-3 w-3 ml-1" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {verification.studentCardUrl && (
                                                        <Button variant="outline" size="sm" asChild>
                                                            <a href={verification.studentCardUrl} target="_blank" rel="noopener noreferrer" title="Voir la carte">
                                                                <FileText className="h-3 w-3 mr-1" />
                                                                Carte
                                                                <ExternalLink className="h-3 w-3 ml-1" />
                                                            </a>
                                                        </Button>
                                                    )}
                                                    {!verification.certificateUrl && !verification.studentCardUrl && (
                                                        <span className="text-xs text-muted-foreground">-</span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                {verification.status === 'pending' ? (
                                                    <div className="flex justify-end gap-2">
                                                        <Button 
                                                            variant="default" 
                                                            size="sm"
                                                            className="bg-green-600 hover:bg-green-700"
                                                            onClick={() => handleAction(verification.id, 'approve')}
                                                        >
                                                            <Check className="h-3 w-3 mr-1" />
                                                            Approuver
                                                        </Button>
                                                        <Button 
                                                            variant="destructive" 
                                                            size="sm"
                                                            onClick={() => handleAction(verification.id, 'reject')}
                                                        >
                                                            <X className="h-3 w-3 mr-1" />
                                                            Rejeter
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">—</span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </div>
            </Tabs>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {selectedVerification?.action === 'approve' ? 'Approuver la demande' : 'Rejeter la demande'}
                        </DialogTitle>
                        <DialogDescription>
                            {selectedVerification?.action === 'approve' 
                                ? 'Êtes-vous sûr de vouloir approuver cette demande de vérification étudiant ?' 
                                : 'Veuillez indiquer la raison du rejet de cette demande.'}
                        </DialogDescription>
                    </DialogHeader>

                    {selectedVerification?.action === 'reject' && (
                        <div className="py-2 space-y-4">
                            <div>
                                <Label htmlFor="reason" className="mb-2 block">Raison du rejet</Label>
                                <Textarea 
                                    id="reason" 
                                    placeholder="Ex: Documents illisibles, date expirée..." 
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Checkbox 
                                    id="canResubmit" 
                                    checked={canResubmit}
                                    onCheckedChange={(checked) => setCanResubmit(checked === true)}
                                />
                                <Label htmlFor="canResubmit" className="text-sm font-normal cursor-pointer">
                                    Autoriser l'étudiant à soumettre une nouvelle demande
                                </Label>
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={handleCloseDialog} disabled={reviewMutation.isPending}>
                            Annuler
                        </Button>
                        <Button 
                            variant={selectedVerification?.action === 'approve' ? 'default' : 'destructive'} 
                            onClick={handleConfirm}
                            disabled={reviewMutation.isPending || (selectedVerification?.action === 'reject' && !rejectionReason.trim())}
                            className={selectedVerification?.action === 'approve' ? 'bg-green-600 hover:bg-green-700' : ''}
                        >
                            {reviewMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {selectedVerification?.action === 'approve' ? 'Confirmer l\'approbation' : 'Confirmer le rejet'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
