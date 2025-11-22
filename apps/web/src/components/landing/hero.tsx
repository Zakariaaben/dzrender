import React from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { ComparisonSlider } from './comparison-slider';
import { Button } from "@heroui/react";
import { useNavigate } from "@tanstack/react-router";

export const Hero: React.FC = () => {
    const navigate = useNavigate();

    return (
        <section className="relative pt-40 pb-24 px-6 flex flex-col items-center overflow-hidden bg-[#0C0C0C]">

            {/* Background Gradients */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-white/[0.03] blur-[120px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 w-full h-[200px] bg-gradient-to-t from-[#0C0C0C] to-transparent pointer-events-none z-10"></div>

            <div className="relative z-10 max-w-6xl mx-auto text-center flex flex-col items-center">

                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-[#1A1A1A] border border-white/5 text-xs text-neutral-400 mb-10 animate-fade-in hover:border-white/10 transition-colors cursor-default">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></span>
                    Archivision 2.0 est en ligne
                </div>

                {/* Main Heading */}
                <h1 className="text-5xl md:text-8xl font-bold tracking-tight text-white mb-8 leading-[1.1] animate-slide-up">
                    <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/50">
                        Concevez à la
                    </span>
                    <br />
                    <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-white/50">
                        vitesse de la pensée.
                    </span>
                </h1>

                <p className="text-lg text-neutral-400 max-w-xl mb-12 leading-relaxed animate-slide-up font-light opacity-0" style={{ animationDelay: '0.2s', animationFillMode: 'forwards' }}>
                    Le copilote IA qui transforme de simples croquis en rendus architecturaux photoréalistes. Conçu pour la vitesse, la précision et le flux créatif.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mb-24 animate-slide-up opacity-0" style={{ animationDelay: '0.3s', animationFillMode: 'forwards' }}>
                    <Button
                        onPress={() => navigate({ to: "/dashboard" })}
                        className="bg-white text-black px-8 py-6 rounded-md font-medium text-sm hover:bg-neutral-200 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2 group shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                    >
                        Commencer à créer
                        <ChevronRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                    <Button
                        className="bg-[#1A1A1A] border border-white/10 text-white px-8 py-6 rounded-md font-medium text-sm hover:bg-[#222] transition-all flex items-center gap-2"
                    >
                        <Play size={14} fill="white" />
                        Voir la démo
                    </Button>
                </div>

                {/* App Window Showcase */}
                <div className="w-full max-w-5xl relative mt-12">
                    {/* Glow behind the window */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-purple-500/20 to-pink-500/20 rounded-lg blur-xl opacity-50"></div>

                    {/* Window Frame */}
                    <div className="relative bg-[#121212] rounded-lg border border-white/10 shadow-2xl overflow-hidden">
                        {/* Window Header */}
                        <div className="h-10 bg-[#0C0C0C] border-b border-white/5 flex items-center px-4 gap-2">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-[#2A2A2A]"></div>
                                <div className="w-3 h-3 rounded-full bg-[#2A2A2A]"></div>
                                <div className="w-3 h-3 rounded-full bg-[#2A2A2A]"></div>
                            </div>
                            <div className="mx-auto text-[10px] font-mono text-neutral-600 tracking-widest uppercase">
                                Projet-Sans-Titre-01.dwg
                            </div>
                        </div>

                        {/* Toolbar Mockup */}
                        <div className="h-12 bg-[#121212] border-b border-white/5 flex items-center px-4 justify-between">
                            <div className="flex gap-4 text-neutral-500">
                                <div className="w-4 h-4 rounded-sm border border-white/10"></div>
                                <div className="w-4 h-4 rounded-sm border border-white/10"></div>
                                <div className="w-4 h-4 rounded-sm border border-white/10"></div>
                            </div>
                            <div className="flex gap-2">
                                <div className="px-2 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] rounded-sm border border-indigo-500/20">Générer</div>
                            </div>
                        </div>

                        {/* Main Content (Slider) */}
                        <ComparisonSlider
                            beforeImage="https://images.unsplash.com/photo-1509664158680-07c5032b513a?q=80&w=2000&auto=format&fit=crop"
                            afterImage="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=2000&auto=format&fit=crop"
                        />

                        {/* Footer Status Bar */}
                        <div className="h-8 bg-[#0C0C0C] border-t border-white/5 flex items-center px-4 justify-between text-[10px] font-mono text-neutral-600">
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
