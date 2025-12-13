import type { FC } from 'react';
import { Layers, Zap, Maximize, Globe, ScanLine } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export const Features: FC = () => {
    return (
        <section id="features" className="py-32 px-6 bg-background border-t">
            <div className="max-w-6xl mx-auto">
                <div className="mb-24 text-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-6 tracking-tight">
                        Une boîte à outils complète pour <br />
                        <span className="text-muted-foreground">la visualisation moderne.</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-auto md:h-[600px]">

                    {/* Card 1 - Large Horizontal */}
                    <Card className="col-span-1 md:col-span-2 row-span-1 group">
                        <CardHeader>
                            <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mb-4 border text-foreground">
                                <Layers size={20} />
                            </div>
                            <CardTitle>Plan 2D vers 3D</CardTitle>
                            <CardDescription className="leading-relaxed max-w-sm">
                                Transformez instantanément vos plans 2D en visualisations 3D réalistes. Importez simplement votre image et laissez l'IA construire le volume.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="w-full h-12 bg-muted rounded-md border flex items-center px-3 gap-2 overflow-hidden">
                                <div className="w-2 h-2 rounded-full bg-primary/50"></div>
                                <div className="h-1 w-full bg-border rounded-full overflow-hidden">
                                    <div className="h-full w-2/3 bg-primary/50"></div>
                                </div>
                                <span className="text-[10px] font-mono text-muted-foreground">GÉNÉRATION</span>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Card 2 - Small Square */}
                    <Card className="col-span-1 md:col-span-1 group">
                        <CardHeader>
                            <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mb-4 border text-foreground">
                                <Zap size={20} />
                            </div>
                            <CardTitle className="text-lg">Rendu Rapide</CardTitle>
                            <CardDescription>
                                Générez des variantes de vos projets en quelques secondes pour explorer plus d'idées.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    {/* Card 3 - Small Square */}
                    <Card className="col-span-1 md:col-span-1 group">
                        <CardHeader>
                            <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mb-4 border text-foreground">
                                <Maximize size={20} />
                            </div>
                            <CardTitle className="text-lg">Export Haute Qualité</CardTitle>
                            <CardDescription>
                                Des images nettes et détaillées, parfaites pour vos présentations clients et portfolios.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    {/* Card 4 - Tall Vertical */}
                    <Card className="col-span-1 md:col-span-1 row-span-1 md:row-span-1 group">
                        <CardHeader>
                            <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mb-4 border text-foreground">
                                <Globe size={20} />
                            </div>
                            <CardTitle className="text-lg">Intérieur Isométrique</CardTitle>
                            <CardDescription>
                                Visualisez l'agencement de vos espaces avec des vues isométriques détaillées et immersives.
                            </CardDescription>
                        </CardHeader>
                    </Card>

                    {/* Card 5 - Large Horizontal */}
                    <Card className="col-span-1 md:col-span-3 row-span-1 group">
                        <CardContent className="flex flex-col md:flex-row items-center gap-8 pt-6">
                            <div className="flex-1">
                                <div className="w-10 h-10 bg-muted rounded-md flex items-center justify-center mb-4 border text-foreground">
                                    <ScanLine size={20} />
                                </div>
                                <h3 className="text-xl font-semibold text-foreground mb-2">Façade 3D</h3>
                                <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
                                    Donnez vie à vos élévations. Transformez un simple plan de façade en une perspective 3D texturée et éclairée, respectant votre vision architecturale.
                                </p>
                            </div>
                            <div className="w-full md:w-1/3 h-32 md:h-full bg-muted rounded-lg border relative overflow-hidden">
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground font-mono text-xs">AUCUN SIGNAL D'ENTRÉE</div>
                            </div>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </section>
    );
};
