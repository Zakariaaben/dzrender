import type { FC } from 'react';
import { Check } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PACKS } from "@dzrender/api/constants/packs";
import { ChargilyLogo } from '@/components/chargily-logo';

export const Pricing: FC = () => {
    const packsArray = Object.values(PACKS);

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
                    {packsArray.map((pack) => (
                        <Card key={pack.id} className="relative">
                            {pack.tag && (
                                <Badge className="absolute top-4 right-4">
                                    {pack.tag}
                                </Badge>
                            )}
                            <CardHeader>
                                <CardTitle>
                                    {pack.id === 'decouverte' ? 'Découverte' : 'Professionnel'}
                                </CardTitle>
                                <CardDescription>
                                    {pack.id === 'professionnel' ? 'Pour les créateurs exigeants.' : 'Pour commencer à explorer.'}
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
                                {pack.originalPrice && (
                                    <Badge variant="secondary" className="text-primary">
                                        -{Math.round(((pack.originalPrice - pack.price) / pack.originalPrice) * 100)}%
                                    </Badge>
                                )}

                                <ul className="space-y-3">
                                    {pack.features.map((feature, i) => (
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
                                >
                                    Choisir {pack.id === 'decouverte' ? 'Découverte' : 'Professionnel'}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>

                <div className="mt-12 flex items-center justify-center gap-3 text-muted-foreground">
                    <ChargilyLogo />
                    <span className="text-sm">Paiements Sécurisés par Chargily</span>
                </div>
            </div>
        </section>
    );
};
