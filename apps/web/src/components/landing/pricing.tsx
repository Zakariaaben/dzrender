import React from 'react';
import { Check } from 'lucide-react';
import { Button } from "@heroui/react";
import { PACKS } from "@dzrender/api/constants/packs";

export const Pricing: React.FC = () => {
    const packsArray = Object.values(PACKS);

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
                    {packsArray.map((pack, index) => (
                        <div
                            key={pack.id}
                            className={`p-10 flex flex-col relative hover:bg-white/2 transition-colors ${index === 0 ? 'border-b md:border-b-0 md:border-r border-white/10' : ''
                                }`}
                        >
                            {pack.tag && (
                                <div className="absolute top-0 right-0 bg-white text-black text-xs font-medium px-3 py-1">
                                    {pack.tag}
                                </div>
                            )}
                            <div className="mb-8">
                                <h3 className="text-lg font-medium text-white mb-2">
                                    {pack.id === 'decouverte' ? 'Découverte' : 'Professionnel'}
                                </h3>
                                <div className="flex items-baseline gap-2">
                                    {pack.originalPrice && (
                                        <span className="text-xl font-medium text-neutral-500 line-through">
                                            {pack.originalPrice}
                                        </span>
                                    )}
                                    <span className="text-3xl font-medium text-white">{pack.price}</span>
                                    <span className="text-neutral-500">DA</span>
                                </div>
                                {pack.originalPrice && (
                                    <p className="text-xs text-green-400 font-medium mt-1">
                                        -{Math.round(((pack.originalPrice - pack.price) / pack.originalPrice) * 100)}%
                                    </p>
                                )}
                                <p className="text-sm text-neutral-400 mt-2">
                                    {pack.id === 'professionnel' ? 'Pour les créateurs exigeants.' : 'Pour commencer à explorer.'}
                                </p>
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">

                                {pack.features.map((feature, i) => (
                                    <li key={i} className="flex items-center gap-3 text-sm text-neutral-300">
                                        <Check size={16} className="text-white" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>

                            <Button className={`w-full font-medium rounded-none h-12 ${pack.highlighted
                                ? 'bg-white text-black hover:bg-neutral-200'
                                : 'bg-[#1A1A1A] text-white border border-white/10 hover:bg-[#222]'
                                }`}>
                                Choisir {pack.id === 'decouverte' ? 'Découverte' : 'Professionnel'}
                            </Button>
                        </div>
                    ))}
                </div>

                <div className="mt-12 flex items-center justify-center gap-3 text-neutral-400">
                    <img src="/chargily.jpg" alt="Chargily" className="h-8 w-auto" />
                    <span className="text-sm">Paiements Sécurisés par Chargily</span>
                </div>
            </div>
        </section>
    );
};
