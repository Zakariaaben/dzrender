import type { FC } from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { ComparisonSlider } from './comparison-slider';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "@tanstack/react-router";

export const Hero: FC = () => {
    const navigate = useNavigate();

    return (
        <section className="relative pt-40 pb-24 px-6 flex flex-col items-center overflow-hidden bg-background">

            {/* Background Gradients */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-foreground/[0.03] blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-full h-[200px] bg-gradient-to-t from-background to-transparent pointer-events-none z-10"></div>

            <div className="relative z-10 max-w-6xl mx-auto text-center flex flex-col items-center">

                {/* Badge */}
                <Badge variant="outline" className="mb-10 animate-fade-in">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)] mr-2"></span>
                    DzRender 1.0 est en ligne
                </Badge>

                {/* Main Heading */}
                <h1 className="text-5xl md:text-8xl font-bold tracking-tight text-foreground mb-8 leading-[1.1] animate-slide-up">
                    <span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground to-foreground/50">
                        Concevez à la
                    </span>
                    <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-b from-foreground via-foreground to-foreground/50">
                        vitesse de la pensée.
                    </span>
                </h1>

                <p className="text-lg text-muted-foreground max-w-xl mb-12 leading-relaxed animate-slide-up font-light opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                    Le copilote IA qui transforme de simples croquis en rendus architecturaux photoréalistes. Conçu pour la vitesse, la précision et le flux créatif.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-24 animate-slide-up opacity-0" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
                    <Button
                        onClick={() => navigate({ to: "/dashboard" })}
                        size="lg"
                        className="gap-2 group"
                    >
                        Commencer à créer
                        <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                    <Button
                        variant="outline"
                        size="lg"
                        className="gap-2"
                    >
                        <Play size={14} fill="currentColor" />
                        Voir la démo
                    </Button>
                </div>

                {/* App Window Showcase */}
                <div className="w-full max-w-5xl relative mt-12">
                    {/* Glow behind the window */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-lg blur-xl opacity-50"></div>

                    {/* Window Frame */}
                    <div className="relative bg-card rounded-lg border shadow-2xl overflow-hidden">
                        {/* Window Header */}
                        <div className="h-10 bg-muted border-b flex items-center px-4 gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20"></div>
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20"></div>
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20"></div>
                            </div>
                            <div className="mx-auto text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
                                Projet-Sans-Titre-01.dwg
                            </div>
                        </div>

                        {/* Toolbar Mockup */}
                        <div className="h-12 bg-card border-b flex items-center px-4 justify-between">
                            <div className="flex gap-4 text-muted-foreground">
                                <div className="w-4 h-4 rounded-sm border"></div>
                                <div className="w-4 h-4 rounded-sm border"></div>
                                <div className="w-4 h-4 rounded-sm border"></div>
                            </div>
                            <div className="flex gap-2">
                                <Badge>Générer</Badge>
                            </div>
                        </div>

                        {/* Main Content (Slider) */}
                        <ComparisonSlider
                            beforeImage="https://images.unsplash.com/photo-1509664158680-07c5032b513a?q=80&w=2000&auto=format&fit=crop"
                            afterImage="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop"
                        />

                        {/* Footer Status Bar */}
                        <div className="h-8 bg-muted border-t flex items-center px-4 justify-between text-[10px] font-mono text-muted-foreground">
                            <div className="flex gap-4">
                                <span>PRÊT</span>
                                <span>GEMINI-FLASH-2.5</span>
                                <span>24ms</span>
                            </div>
                            <div>
                                <span>100%</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
};
