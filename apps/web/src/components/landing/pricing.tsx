import React from 'react';
import { Check } from 'lucide-react';
import { Button } from "@heroui/react";

export const Pricing: React.FC = () => {
    return (
        <section id="pricing" className="py-32 px-6 bg-[#0C0C0C] border-t border-white/5">
            <div className="max-w-5xl mx-auto">
                <div className="mb-16">
                    <h2 className="text-3xl font-medium text-white mb-4 tracking-tight">
                        Tarification simple
                    </h2>
                    <p className="text-neutral-400">
                        Choisissez le plan adapté à vos besoins.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 border border-white/10 bg-[#0C0C0C]">
                    {/* Starter Plan */}
                    <div className="p-10 flex flex-col border-b md:border-b-0 md:border-r border-white/10 hover:bg-white/2 transition-colors">
                        <div className="mb-8">
                            <h3 className="text-lg font-medium text-white mb-2">Découverte</h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-medium text-white">400</span>
                                <span className="text-neutral-500">DA</span>
                            </div>
                            <p className="text-sm text-neutral-400 mt-2">Pour commencer à explorer.</p>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            <li className="flex items-center gap-3 text-sm text-neutral-300">
                                <Check size={16} className="text-white" />
                                <span>5 Crédits (80 DA/img)</span>
                            </li>

                            <li className="flex items-center gap-3 text-sm text-neutral-300">
                                <Check size={16} className="text-white" />
                                <span>Crédits permanents</span>
                            </li>
                        </ul>

                        <Button className="w-full bg-[#1A1A1A] text-white border border-white/10 hover:bg-[#222] font-medium rounded-none h-12">
                            Choisir Découverte
                        </Button>
                    </div>

                    {/* Pro Plan */}
                    <div className="p-10 flex flex-col relative hover:bg-white/2 transition-colors">
                        <div className="absolute top-0 right-0 bg-white text-black text-xs font-medium px-3 py-1">
                            Recommandé
                        </div>
                        <div className="mb-8">
                            <h3 className="text-lg font-medium text-white mb-2">Professionnel</h3>
                            <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-medium text-white">2500</span>
                                <span className="text-neutral-500">DA</span>
                            </div>
                            <p className="text-sm text-neutral-400 mt-2">Pour les créateurs exigeants.</p>
                        </div>

                        <ul className="space-y-4 mb-8 flex-1">
                            <li className="flex items-center gap-3 text-sm text-white">
                                <Check size={16} className="text-white" />
                                <span>40 Crédits (62.5 DA/img)</span>
                            </li>
                            <li className="flex items-center gap-3 text-sm text-neutral-300">
                                <Check size={16} className="text-white" />
                                <span>Crédits permanents</span>
                            </li>

                            <li className="flex items-center gap-3 text-sm text-white">
                                <Check size={16} className="text-white" />
                                <span>Export Haute Définition </span>
                            </li>

                        </ul>

                        <Button className="w-full bg-white text-black hover:bg-neutral-200 font-medium rounded-none h-12">
                            Choisir Professionnel
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
};
