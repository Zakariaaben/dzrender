import { type FC } from 'react';
import { Check, GraduationCap } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEnabledPacks, getStudentDiscountConfig, isStudentDiscountEnabled } from "@dzrender/config/client";
import { ChargilyLogo } from '@/components/chargily-logo';
import { authClient } from "@/lib/auth-client";
import { useNavigate } from "@tanstack/react-router";

export const Pricing: FC = () => {
    const packsArray = getEnabledPacks();
    const studentConfig = getStudentDiscountConfig();
    const isStudentEnabled = isStudentDiscountEnabled();
    const { data: session } = authClient.useSession();
    const navigate = useNavigate();

    const handleStudentClick = () => {
        if (session) {
            navigate({ to: "/dashboard/student" });
        } else {
            navigate({ to: "/login", search: { redirect: "/dashboard/student" } });
        }
    };

    const handlePackClick = () => {
        if (session) {
            navigate({ to: "/dashboard/plans" });
        } else {
            navigate({ to: "/login", search: { redirect: "/dashboard/plans" } });
        }
    };

    return (
        <section id="pricing" className="py-32 px-6 bg-background border-t">
            <div className="max-w-5xl mx-auto">
                <div className="mb-16">
                    <h2 className="text-3xl font-medium text-foreground mb-4 tracking-tight">
                        Tarification simple
                    </h2>
                    <p className="text-muted-foreground">
                        Choisissez le plan adapté à vos besoins.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
                    {packsArray.map((pack) => {
                        const pricePerCredit = Math.round(pack.price / pack.credits);
                        const description = pack.id === 'professionnel' ? 'Pour les créateurs exigeants.' : 'Pour commencer à explorer.';
                        
                        return (
                            <div 
                                key={pack.id} 
                                className={`relative flex flex-col rounded-2xl border transition-all duration-300 overflow-hidden ${pack.highlighted
                                    ? 'border-primary/30 bg-gradient-to-b from-primary/[0.04] to-primary/[0.08] hover:border-primary/50 shadow-lg shadow-primary/5'
                                    : 'border-border bg-card hover:border-primary/20 hover:shadow-md'
                                }`}
                            >
                                {isStudentEnabled && (
                                    <div className="absolute top-4 left-4 z-10">
                                        <Badge className="bg-blue-600 hover:bg-blue-600 text-white text-xs font-medium px-2.5 py-0.5 rounded-full shadow-sm border-none">
                                            <GraduationCap className="w-3 h-3 mr-1" />
                                            {studentConfig.badgeText}
                                        </Badge>
                                    </div>
                                )}

                                {pack.tag && (
                                    <div className="absolute top-4 right-4 z-10">
                                        <Badge className="bg-primary text-primary-foreground text-xs font-medium px-2.5 py-0.5 rounded-full shadow-sm">
                                            {pack.tag}
                                        </Badge>
                                    </div>
                                )}

                                <div className={`px-6 pt-6 pb-4 ${isStudentEnabled || pack.tag ? 'pt-14' : ''}`}>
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
                                        <span className="text-2xl font-bold text-foreground">{pack.price.toLocaleString('fr-FR')}</span>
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
                                </div>

                                <div className="px-6 pb-4 flex-1">
                                    <ul className="space-y-2.5">
                                        {pack.features.map((feature: string, index: number) => (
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
                                        onClick={handlePackClick}
                                        className={`w-full h-11 text-sm font-medium transition-all duration-200 ${pack.highlighted
                                            ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/25 hover:shadow-lg hover:shadow-primary/30'
                                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                                        }`}
                                    >
                                        Choisir {pack.name}
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {isStudentEnabled && (
                    <div className="mt-8 flex justify-center">
                        <button
                            onClick={handleStudentClick}
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors py-2 px-4 rounded-full hover:bg-primary/5 border border-transparent hover:border-primary/10"
                        >
                            <GraduationCap className="w-4 h-4" />
                            <span>{studentConfig.linkText}</span>
                        </button>
                    </div>
                )}

                <div className="mt-12 flex items-center justify-center gap-3 text-muted-foreground">
                    <ChargilyLogo />
                    <span className="text-sm">Paiements Sécurisés par Chargily</span>
                </div>
            </div>
        </section>
    );
};
