import React from 'react';
import { Layers, Zap, Maximize, Globe, ScanLine } from 'lucide-react';

export const Features: React.FC = () => {
    return (
        <section id="features" className="py-32 px-6 bg-[#0C0C0C] border-t border-white/5">
            <div className="max-w-6xl mx-auto">
                <div className="mb-24 text-center">
                    <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight">
                        Une boîte à outils complète pour <br />
                        <span className="text-neutral-500">la visualisation moderne.</span>
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 grid-rows-2 gap-4 h-auto md:h-[600px]">

                    {/* Card 1 - Large Horizontal */}
                    <div className="col-span-1 md:col-span-2 row-span-1 bg-[#121212] border border-white/5 rounded-lg p-8 relative overflow-hidden group hover:border-white/10 transition-colors">
                        <div className="bg-noise absolute inset-0 opacity-20"></div>
                        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none"></div>

                        <div className="relative z-10 h-full flex flex-col justify-between">
                            <div>
                                <div className="w-10 h-10 bg-white/5 rounded-md flex items-center justify-center mb-4 border border-white/5 text-white">
                                    <Layers size={20} />
                                </div>
                                <h3 className="text-xl font-semibold text-white mb-2">Plan 2D vers 3D</h3>
                                <p className="text-neutral-400 text-sm leading-relaxed max-w-sm">
                                    Transformez instantanément vos plans 2D en visualisations 3D réalistes. Importez simplement votre image et laissez l'IA construire le volume.
                                </p>
                            </div>
                            <div className="w-full h-12 mt-6 bg-[#0A0A0A] rounded-md border border-white/5 flex items-center px-3 gap-2 overflow-hidden">
                                <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div className="h-full w-2/3 bg-indigo-500/50"></div>
                                </div>
                                <span className="text-[10px] font-mono text-neutral-500">GÉNÉRATION</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 2 - Small Square */}
                    <div className="col-span-1 md:col-span-1 bg-[#121212] border border-white/5 rounded-lg p-6 relative overflow-hidden group hover:border-white/10 transition-colors">
                        <div className="bg-noise absolute inset-0 opacity-20"></div>
                        <div className="w-10 h-10 bg-white/5 rounded-md flex items-center justify-center mb-4 border border-white/5 text-white">
                            <Zap size={20} />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Rendu Rapide</h3>
                        <p className="text-neutral-500 text-sm">
                            Générez des variantes de vos projets en quelques secondes pour explorer plus d'idées.
                        </p>
                    </div>

                    {/* Card 3 - Small Square */}
                    <div className="col-span-1 md:col-span-1 bg-[#121212] border border-white/5 rounded-lg p-6 relative overflow-hidden group hover:border-white/10 transition-colors">
                        <div className="bg-noise absolute inset-0 opacity-20"></div>
                        <div className="w-10 h-10 bg-white/5 rounded-md flex items-center justify-center mb-4 border border-white/5 text-white">
                            <Maximize size={20} />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Export Haute Qualité</h3>
                        <p className="text-neutral-500 text-sm">
                            Des images nettes et détaillées, parfaites pour vos présentations clients et portfolios.
                        </p>
                    </div>

                    {/* Card 4 - Tall Vertical */}
                    <div className="col-span-1 md:col-span-1 row-span-1 md:row-span-1 bg-[#121212] border border-white/5 rounded-lg p-6 relative overflow-hidden group hover:border-white/10 transition-colors">
                        <div className="bg-noise absolute inset-0 opacity-20"></div>
                        <div className="w-10 h-10 bg-white/5 rounded-md flex items-center justify-center mb-4 border border-white/5 text-white">
                            <Globe size={20} />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Intérieur Isométrique</h3>
                        <p className="text-neutral-500 text-sm">
                            Visualisez l'agencement de vos espaces avec des vues isométriques détaillées et immersives.
                        </p>
                    </div>

                    {/* Card 5 - Large Horizontal */}
                    <div className="col-span-1 md:col-span-3 row-span-1 bg-[#121212] border border-white/5 rounded-lg p-8 relative overflow-hidden group hover:border-white/10 transition-colors flex flex-col md:flex-row items-center gap-8">
                        <div className="bg-noise absolute inset-0 opacity-20"></div>
                        <div className="flex-1 relative z-10">
                            <div className="w-10 h-10 bg-white/5 rounded-md flex items-center justify-center mb-4 border border-white/5 text-white">
                                <ScanLine size={20} />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Façade 3D</h3>
                            <p className="text-neutral-400 text-sm leading-relaxed max-w-md">
                                Donnez vie à vos élévations. Transformez un simple plan de façade en une perspective 3D texturée et éclairée, respectant votre vision architecturale.
                            </p>
                        </div>
                        <div className="w-full md:w-1/3 h-32 md:h-full bg-[#0A0A0A] rounded-lg border border-white/5 relative overflow-hidden">
                            {/* Abstract Visualization of scanning */}
                            <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.05)_50%,transparent_75%)] bg-size-[250%_250%] animate-shimmer"></div>
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-neutral-700 font-mono text-xs">AUCUN SIGNAL D'ENTRÉE</div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};
