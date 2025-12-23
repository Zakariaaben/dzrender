import { type FC } from 'react';
import { Check } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getEnabledPacks, getPackSavings, getStudentDiscountConfig, isStudentDiscountEnabled, type PackId } from "@dzrender/config/client";
import { ChargilyLogo } from '@/components/chargily-logo';
import { cn } from "@/lib/utils";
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {packsArray.map((pack) => {
                        const savings = getPackSavings(pack.id as PackId);
                        const description = pack.id === 'professionnel' ? 'Pour les créateurs exigeants.' : 'Pour commencer à explorer.';
                        return (
                            <Card key={pack.id} className="relative overflow-hidden">
                                {isStudentEnabled && (
                                    <div className="absolute top-0 left-0">
                                        <Badge
                                            className="rounded-tl-lg rounded-br-lg rounded-tr-none rounded-bl-none px-3 py-1 font-medium bg-blue-600 hover:bg-blue-700 text-white border-none"
                                        >
                                            {studentConfig.badgeText}
                                        </Badge>
                                    </div>
                                )}

                                {pack.tag && (
                                    <Badge className="absolute top-4 right-4">
                                        {pack.tag}
                                    </Badge>
                                )}
                                <CardHeader className={cn(isStudentEnabled && "pt-12")}>
                                    <CardTitle>
                                        {pack.name}
                                    </CardTitle>
                                    <CardDescription>
                                        {description}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <div className="flex items-baseline gap-2">
                                        {pack.originalPrice && (
                                            <span className="text-xl font-medium text-muted-foreground line-through">
                                                {pack.originalPrice}
                                            </span>
                                        )}
                                        <span className="text-3xl font-medium text-foreground">{pack.price}</span>
                                        <span className="text-muted-foreground">DA</span>
                                    </div>
                                    {savings !== null && savings > 0 && (
                                        <Badge variant="secondary" className="text-primary">
                                            -{savings}%
                                        </Badge>
                                    )}

                                    <ul className="space-y-3">
                                        {pack.features.map((feature: string, i: number) => (
                                            <li key={i} className="flex items-center gap-3 text-sm text-muted-foreground">
                                                <Check size={16} className="text-foreground shrink-0" />
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                                <CardFooter>
                                    <Button
                                        className="w-full"
                                        variant={pack.highlighted ? "default" : "outline"}
                                        onClick={handlePackClick}
                                    >
                                        Choisir {pack.name}
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>

                {isStudentEnabled && (
                    <div className="mt-8 text-center">
                        <button
                            onClick={handleStudentClick}
                            className="text-sm text-muted-foreground hover:text-primary transition-colors underline underline-offset-4 decoration-muted-foreground/30 hover:decoration-primary/50"
                        >
                            {studentConfig.linkText}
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
