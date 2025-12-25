import { createFileRoute } from '@tanstack/react-router'
import { Check, Loader2, GraduationCap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEnabledPacks, getStudentDiscountPercent, type PackId } from "@dzrender/config/client";
import { useTRPC } from "@/utils/trpc";
import { toast } from "sonner";
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChargilyLogo } from '@/components/chargily-logo';
import { Link } from '@tanstack/react-router';


export const Route = createFileRoute('/dashboard/_navbar/plans')({
    component: PlansPage,
})


function PlansPage() {
    const trpc = useTRPC();
    
    const { data: studentStatus } = useQuery(trpc.students.getMyVerificationStatus.queryOptions());
    
    const isVerifiedStudent = studentStatus?.isStudent && studentStatus?.studentExpiresAt && new Date(studentStatus.studentExpiresAt) > new Date();
    
    const createCheckout = useMutation({
        ...trpc.checkout.createCheckout.mutationOptions(),
        onSuccess: (data) => {
            window.location.href = data.checkoutUrl;
        },
        onError: (error) => {
            toast.error("Erreur lors de la création du paiement");
            console.error(error);
        }

    });

    const handleSubscribe = (packId: PackId) => {
        createCheckout.mutate(packId);
    }

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="mb-10">
                <h1 className="text-3xl font-bold text-foreground mb-2">Plans & Tarifs</h1>
                <p className="text-muted-foreground">Rechargez votre compte avec des crédits pour générer plus d'images.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                {getEnabledPacks().map((pack) => (
                    <PlanCard
                        key={pack.id}
                        pack={pack}
                        onSubscribe={() => handleSubscribe(pack.id)}
                        isLoading={createCheckout.isPending && createCheckout.variables === pack.id}
                        disabled={createCheckout.isPending}
                        isStudent={!!isVerifiedStudent}
                    />
                ))}
            </div>

            {!isVerifiedStudent && (
                <div className="mt-8 flex justify-center">
                    <Link
                        to="/dashboard/student"
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors py-2 px-4 rounded-full hover:bg-primary/5 border border-transparent hover:border-primary/10"
                    >
                        <GraduationCap className="w-4 h-4" />
                        <span>Vous êtes étudiant ? Bénéficiez de -{getStudentDiscountPercent()}% sur tous les forfaits</span>
                    </Link>
                </div>
            )}

            <div className="mt-12 flex items-center justify-center gap-3 text-muted-foreground">
                <ChargilyLogo />
                <span className="text-sm">Paiements Sécurisés par Chargily</span>
            </div>
        </div>
    )
}

interface PlanCardProps {
    pack: ReturnType<typeof getEnabledPacks>[number];
    onSubscribe: () => void;
    isLoading: boolean;
    disabled: boolean;
    isStudent: boolean;
}

function PlanCard({ pack, onSubscribe, isLoading, disabled, isStudent }: PlanCardProps) {
    const studentDiscount = getStudentDiscountPercent();
    const discountedPrice = isStudent ? Math.round(pack.price * (1 - studentDiscount / 100)) : pack.price;
    const pricePerCredit = Math.round(discountedPrice / pack.credits);
    const description = pack.id === 'professionnel' ? "Pour les créateurs exigeants." : "Pour commencer à explorer.";

    return (
        <div className={`relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden ${pack.highlighted
            ? 'border-primary/30 bg-gradient-to-b from-primary/[0.04] to-primary/[0.08] hover:border-primary/50 shadow-lg shadow-primary/5'
            : 'border-border bg-card hover:border-primary/20 hover:shadow-md'
            }`}>
            
            {pack.tag && (
                <div className="absolute top-4 right-4 z-10">
                    <Badge className="bg-primary text-primary-foreground text-xs font-medium px-2.5 py-0.5 rounded-full shadow-sm">
                        {pack.tag}
                    </Badge>
                </div>
            )}

            <div className="px-6 pt-6 pb-4">
                <h3 className="text-lg font-semibold text-foreground">{pack.name}</h3>
                <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
            </div>

            <div className={`mx-6 py-5 rounded-xl text-center ${pack.highlighted 
                ? 'bg-primary/10 dark:bg-primary/15' 
                : 'bg-muted/50 dark:bg-muted/30'
                }`}>
                <div className="flex items-baseline justify-center gap-1.5">
                    <span className={`text-5xl font-bold tracking-tight ${pack.highlighted 
                        ? 'text-primary' 
                        : 'text-foreground'
                        }`}>
                        {pack.credits}
                    </span>
                    <span className="text-lg font-medium text-muted-foreground">crédits</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                    {pricePerCredit} DA/crédit
                </p>
            </div>

            <div className="px-6 py-5 border-t border-border/50 mt-4">
                <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-foreground">{discountedPrice.toLocaleString('fr-FR')}</span>
                    <span className="text-sm text-muted-foreground">DA</span>
                    {pack.originalPrice && (
                        <>
                            <span className="text-base text-muted-foreground/60 line-through">
                                {pack.originalPrice.toLocaleString('fr-FR')} DA
                            </span>
                            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                -{Math.round(((pack.originalPrice - pack.price) / pack.originalPrice) * 100)}%
                            </span>
                        </>
                    )}
                </div>
                
                {isStudent && (
                    <div className="mt-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/20">
                        <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                            Prix étudiant
                        </span>
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 ml-auto">
                            -{studentDiscount}%
                        </span>
                    </div>
                )}
            </div>

            <div className="px-6 pb-4 flex-1">
                <ul className="space-y-2.5">
                    {pack.features.map((feature, index: number) => (
                        <li key={index} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                            <div className={`flex items-center justify-center w-4 h-4 rounded-full ${pack.highlighted 
                                ? 'bg-primary/15' 
                                : 'bg-muted'
                                }`}>
                                <Check size={10} className="text-primary" strokeWidth={3} />
                            </div>
                            <span>{feature}</span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="px-6 pb-6 pt-2">
                <Button
                    onClick={onSubscribe}
                    disabled={disabled}
                    className={`w-full h-11 text-sm font-medium transition-all duration-200 ${pack.highlighted
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30'
                        : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Redirection...
                        </>
                    ) : (
                        "Acheter"
                    )}
                </Button>
            </div>
        </div>
    );
}
