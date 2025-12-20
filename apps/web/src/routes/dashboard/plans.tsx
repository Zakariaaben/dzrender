import { createFileRoute } from '@tanstack/react-router'
import { Check, Loader2, GraduationCap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEnabledPacks, getPackSavings, getStudentDiscountPercent, type PackId } from "@dzrender/config/client";
import { useTRPC } from "@/utils/trpc";
import { toast } from "sonner";
import { useMutation, useQuery } from '@tanstack/react-query';
import { ChargilyLogo } from '@/components/chargily-logo';
import { Link } from '@tanstack/react-router';


export const Route = createFileRoute('/dashboard/plans')({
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
    const savings = getPackSavings(pack.id);
    const studentDiscount = getStudentDiscountPercent();
    const discountedPrice = isStudent ? Math.round(pack.price * (1 - studentDiscount / 100)) : pack.price;

    return (
        <div className={`p-8 flex flex-col border rounded-lg transition-all duration-200 relative ${pack.highlighted
            ? 'border-primary/20 bg-primary/5 hover:border-primary/40'
            : 'border-border bg-card hover:border-primary/20'
            }`}>
            {pack.tag && (
                <div className="absolute -top-3 right-6">
                    <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full shadow-lg">
                        {pack.tag}
                    </span>
                </div>
            )}

            <div className="mb-8">
                <h3 className="text-xl font-semibold text-foreground mb-2">{pack.name}</h3>
                <div className="flex items-baseline gap-2">
                    {pack.originalPrice && !isStudent && (
                        <span className="text-2xl font-medium text-muted-foreground line-through">
                            {pack.originalPrice}
                        </span>
                    )}
                    {isStudent && (
                        <span className="text-2xl font-medium text-muted-foreground line-through">
                            {pack.price}
                        </span>
                    )}
                    <span className="text-4xl font-bold text-foreground">{discountedPrice}</span>
                    <span className="text-muted-foreground">DA</span>
                </div>
                {isStudent && (
                    <Badge variant="secondary" className="mt-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
                        <GraduationCap className="w-3 h-3 mr-1" />
                        Prix étudiant -{studentDiscount}%
                    </Badge>
                )}
                {savings && (
                    <p className="text-sm text-primary font-medium mt-1">
                        Économisez {savings}%
                    </p>
                )}
                <p className="text-sm text-muted-foreground mt-2">
                    {pack.id === 'professionnel' ? "Pour les créateurs exigeants." : "Pour commencer à explorer."}
                </p>
            </div>

            <ul className="space-y-4 mb-8 flex-1">
                {pack.features.map((feature, index: number) => (
                    <li key={index} className="flex items-center gap-3 text-sm text-muted-foreground">
                        <Check size={16} className="text-primary" />
                        <span>{feature}</span>
                    </li>
                ))}

            </ul>

            <Button
                onClick={onSubscribe}
                disabled={disabled}
                className={`w-full h-12 text-base ${pack.highlighted
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                    }`}
            >
                {isLoading ? (
                    <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Redirection...
                    </>
                ) : (
                    `Choisir ${pack.name}`
                )}
            </Button>
        </div>
    );
}
