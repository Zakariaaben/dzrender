import type { FC } from 'react';
import { motion, easeInOut } from 'framer-motion';
import { ChevronRight, Play } from 'lucide-react';
import { ComparisonSlider } from './comparison-slider';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClientOnly, useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

interface ElegantShapeProps {
    className?: string;
    delay?: number;
    width?: number;
    height?: number;
    rotate?: number;
    gradient?: string;
}

function ElegantShape({
    className,
    delay = 0,
    width = 400,
    height = 100,
    rotate = 0,
    gradient = 'from-white/[0.08]',
}: ElegantShapeProps) {
    return (
        <motion.div
            initial={{
                opacity: 0,
                y: -150,
                rotate: rotate - 15,
            }}
            animate={{
                opacity: 1,
                y: 0,
                rotate: rotate,
            }}
            transition={{
                duration: 2.4,
                delay,
                ease: [0.23, 0.86, 0.39, 0.96],
                opacity: { duration: 1.2 },
            }}
            className={cn('absolute', className)}
        >
            <motion.div
                animate={{
                    y: [0, 15, 0],
                }}
                transition={{
                    duration: 12,
                    repeat: Infinity,
                    ease: 'easeInOut',
                }}
                style={{
                    width,
                    height,
                }}
                className="relative"
            >
                <div
                    className={cn(
                        'absolute inset-0 rounded-full',
                        'bg-linear-to-r to-transparent',
                        gradient,
                        'border border-white/20 backdrop-blur-[2px]',
                        'shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]',
                        'after:absolute after:inset-0 after:rounded-full',
                        'after:bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.2),transparent_70%)]',
                    )}
                />
            </motion.div>
        </motion.div>
    );
}

const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 1,
            delay: 0.5 + i * 0.2,
            ease: easeInOut,
        },
    }),
};

function HeroFallback() {
    const scrollToSection = (e: React.MouseEvent<HTMLButtonElement>, sectionId: string) => {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <section className="relative min-h-screen pt-40 pb-24 px-6 flex flex-col items-center overflow-hidden bg-background">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-foreground/3 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-full h-[200px] bg-linear-to-t from-background to-transparent pointer-events-none z-10" />

            <div className="relative z-10 max-w-6xl mx-auto text-center flex flex-col items-center">
                <Badge variant="outline" className="mb-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)] mr-2" />
                    DzRender 1.0 est en ligne
                </Badge>

                <h1 className="text-5xl md:text-8xl font-bold tracking-tight text-foreground mb-8 leading-[1.1]">
                    <span className="bg-clip-text text-transparent bg-linear-to-b from-foreground via-foreground to-foreground/50">
                        Concevez a la
                    </span>
                    <br />
                    <span className="bg-clip-text text-transparent bg-linear-to-r from-primary via-primary/90 to-primary">
                        vitesse de la pensee.
                    </span>
                </h1>

                <p className="text-lg text-muted-foreground max-w-xl mb-12 leading-relaxed font-light">
                    Le copilote IA qui transforme de simples croquis en rendus architecturaux photorealistes. Concu pour la vitesse, la precision et le flux creatif.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-24">
                    <Button size="lg" className="gap-2 group">
                        Commencer a creer
                        <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                    <Button
                        variant="outline"
                        size="lg"
                        className="gap-2"
                        onClick={(e) => scrollToSection(e, 'demo-generator')}
                    >
                        <Play size={14} fill="currentColor" />
                        Voir la demo
                    </Button>
                </div>

                <div className="w-full max-w-5xl relative mt-12">
                    <div className="absolute -inset-1 bg-linear-to-r from-primary/20 via-primary/10 to-primary/20 rounded-lg blur-xl opacity-50" />
                    <div className="relative bg-card rounded-lg border shadow-2xl overflow-hidden">
                        <div className="h-10 bg-muted border-b flex items-center px-4 gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                            </div>
                            <div className="mx-auto text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
                                Projet-Sans-Titre-01.dwg
                            </div>
                        </div>
                        <div className="h-12 bg-card border-b flex items-center px-4 justify-between">
                            <div className="flex gap-4 text-muted-foreground">
                                <div className="w-4 h-4 rounded-sm border" />
                                <div className="w-4 h-4 rounded-sm border" />
                                <div className="w-4 h-4 rounded-sm border" />
                            </div>
                            <div className="flex gap-2">
                                <Badge>Generer</Badge>
                            </div>
                        </div>
                        <ComparisonSlider
                            beforeImage="https://images.unsplash.com/photo-1509664158680-07c5032b513a?q=80&w=2000&auto=format&fit=crop"
                            afterImage="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop"
                        />
                        <div className="h-8 bg-muted border-t flex items-center px-4 justify-between text-[10px] font-mono text-muted-foreground">
                            <div className="flex gap-4">
                                <span>PRET</span>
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
}

function HeroContent() {
    const navigate = useNavigate();

    const scrollToSection = (e: React.MouseEvent<HTMLButtonElement>, sectionId: string) => {
        e.preventDefault();
        const element = document.getElementById(sectionId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <section className="relative min-h-screen pt-40 pb-24 px-6 flex flex-col items-center overflow-hidden bg-background">
            {/* Geometric Shapes Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <ElegantShape
                    delay={0.3}
                    width={600}
                    height={140}
                    rotate={12}
                    gradient="from-primary/40"
                    className="top-[15%] left-[-10%] md:top-[20%] md:left-[-5%]"
                />

                <ElegantShape
                    delay={0.5}
                    width={500}
                    height={120}
                    rotate={-15}
                    gradient="from-rose-500/30"
                    className="top-[70%] right-[-5%] md:top-[75%] md:right-[0%]"
                />

                <ElegantShape
                    delay={0.4}
                    width={300}
                    height={80}
                    rotate={-8}
                    gradient="from-violet-500/30"
                    className="bottom-[5%] left-[5%] md:bottom-[10%] md:left-[10%]"
                />

                <ElegantShape
                    delay={0.6}
                    width={200}
                    height={60}
                    rotate={20}
                    gradient="from-amber-500/30"
                    className="top-[10%] right-[15%] md:top-[15%] md:right-[20%]"
                />

                <ElegantShape
                    delay={0.7}
                    width={150}
                    height={40}
                    rotate={-25}
                    gradient="from-cyan-500/30"
                    className="top-[5%] left-[20%] md:top-[10%] md:left-[25%]"
                />
            </div>

            {/* Background Gradients */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-foreground/3 blur-[120px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-full h-[200px] bg-linear-to-t from-background to-transparent pointer-events-none z-10" />

            <div className="relative z-10 max-w-6xl mx-auto text-center flex flex-col items-center">
                {/* Badge */}
                <motion.div
                    custom={0}
                    variants={fadeUpVariants}
                    initial="hidden"
                    animate="visible"
                >
                    <Badge variant="outline" className="mb-10">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)] mr-2" />
                        DzRender 1.0 est en ligne
                    </Badge>
                </motion.div>

                {/* Main Heading */}
                <motion.h1
                    custom={1}
                    variants={fadeUpVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-5xl md:text-8xl font-bold tracking-tight text-foreground mb-8 leading-[1.1]"
                >
                    <span className="bg-clip-text text-transparent bg-linear-to-b from-foreground via-foreground to-foreground/50">
                        Concevez a la
                    </span>
                    <br />
                    <span className="bg-clip-text text-transparent bg-linear-to-r from-primary via-primary/90 to-primary">
                        vitesse de la pensee.
                    </span>
                </motion.h1>

                <motion.p
                    custom={2}
                    variants={fadeUpVariants}
                    initial="hidden"
                    animate="visible"
                    className="text-lg text-muted-foreground max-w-xl mb-12 leading-relaxed font-light"
                >
                    Le copilote IA qui transforme de simples croquis en rendus architecturaux photorealistes. Concu pour la vitesse, la precision et le flux creatif.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    custom={3}
                    variants={fadeUpVariants}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-24"
                >
                    <Button
                        onClick={() => navigate({ to: "/dashboard/create" })}
                        size="lg"
                        className="gap-2 group"
                    >
                        Commencer a creer
                        <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                    <Button
                        variant="outline"
                        size="lg"
                        className="gap-2"
                        onClick={(e) => scrollToSection(e, 'demo-generator')}
                    >
                        <Play size={14} fill="currentColor" />
                        Voir la demo
                    </Button>
                </motion.div>

                {/* App Window Showcase */}
                <motion.div
                    custom={4}
                    variants={fadeUpVariants}
                    initial="hidden"
                    animate="visible"
                    className="w-full max-w-5xl relative mt-12"
                >
                    {/* Glow behind the window */}
                    <div className="absolute -inset-1 bg-linear-to-r from-primary/20 via-primary/10 to-primary/20 rounded-lg blur-xl opacity-50" />

                    {/* Window Frame */}
                    <div className="relative bg-card rounded-lg border shadow-2xl overflow-hidden">
                        {/* Window Header */}
                        <div className="h-10 bg-muted border-b flex items-center px-4 gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                            </div>
                            <div className="mx-auto text-[10px] font-mono text-muted-foreground tracking-widest uppercase">
                                Projet-Sans-Titre-01.dwg
                            </div>
                        </div>

                        {/* Toolbar Mockup */}
                        <div className="h-12 bg-card border-b flex items-center px-4 justify-between">
                            <div className="flex gap-4 text-muted-foreground">
                                <div className="w-4 h-4 rounded-sm border" />
                                <div className="w-4 h-4 rounded-sm border" />
                                <div className="w-4 h-4 rounded-sm border" />
                            </div>
                            <div className="flex gap-2">
                                <Badge>Generer</Badge>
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
                                <span>PRET</span>
                                <span>GEMINI-FLASH-2.5</span>
                                <span>24ms</span>
                            </div>
                            <div>
                                <span>100%</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

export const Hero: FC = () => {
    return (
        <ClientOnly fallback={<HeroFallback />}>
            <HeroContent />
        </ClientOnly>
    );
};
