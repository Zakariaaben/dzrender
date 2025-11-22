import React, { useState } from 'react';
import { Command, AlertCircle, Terminal } from 'lucide-react';
import { GenerationStatus } from '@/types';
import { Button } from "@heroui/react";

export const DemoGenerator: React.FC = () => {
    const [prompt, setPrompt] = useState('');
    const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [logs, setLogs] = useState<string[]>([]);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setStatus(GenerationStatus.LOADING);
        setLogs(['Initialisation de la session Gemini 2.5...', 'Analyse de la sémantique architecturale...', 'Optimisation des vecteurs d\'éclairage...']);

        try {
            const imageUrl = await new Promise<string>((resolve) => {
                setTimeout(() => {
                    resolve('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80');
                }, 5000);
            });
            setResultImage(imageUrl);
            setLogs(prev => [...prev, 'Rendu terminé.', 'Mise à l\'échelle... Terminé.']);
            setStatus(GenerationStatus.SUCCESS);
        } catch (error) {
            console.error(error);
            setStatus(GenerationStatus.ERROR);
            setLogs(prev => [...prev, 'Erreur : La génération a échoué.']);
        }
    };

    return (
        <section className="py-32 relative bg-[#0C0C0C] border-t border-white/5">
            <div className="max-w-4xl mx-auto px-6">

                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-white mb-4">Testez le moteur</h2>
                    <p className="text-neutral-500">Décrivez votre concept. Le modèle gère la physique.</p>
                </div>

                {/* Command Palette Interface */}
                <div className="bg-[#121212] border border-white/10 rounded-lg shadow-2xl overflow-hidden">
                    {/* Input Area */}
                    <div className="p-4 border-b border-white/5 flex items-center gap-4">
                        <Command className="text-neutral-500" size={20} />
                        <input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Décrivez un espace (ex: Atrium de musée minimaliste en béton avec puits de lumière)..."
                            className="flex-1 bg-transparent text-white text-lg outline-none placeholder:text-neutral-700 font-light"
                            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                        />
                        <Button
                            onPress={handleGenerate}
                            isDisabled={status === GenerationStatus.LOADING || !prompt.trim()}
                            className="bg-white text-black px-4 py-2 rounded-md text-sm font-medium hover:bg-neutral-200 transition-all disabled:opacity-50"
                            size="sm"
                        >
                            {status === GenerationStatus.LOADING ? 'Génération...' : 'Lancer'}
                        </Button>
                    </div>

                    {/* Output / Log Area */}
                    <div className="min-h-[400px] bg-[#080808] relative">
                        {status === GenerationStatus.IDLE && (
                            <div className="absolute inset-0 flex items-center justify-center text-neutral-700 flex-col gap-4">
                                <Terminal size={32} opacity={0.5} />
                                <p className="font-mono text-xs">EN ATTENTE D'ENTRÉE...</p>
                            </div>
                        )}

                        {status === GenerationStatus.LOADING && (
                            <div className="absolute inset-0 p-8 font-mono text-xs text-green-500/80">
                                {logs.map((log, i) => (
                                    <div key={i} className="mb-2 animate-fade-in"> {log}</div>
                                ))}
                                <div className="mt-4 animate-pulse">_</div>
                            </div>
                        )}

                        {status === GenerationStatus.SUCCESS && resultImage && (
                            <div className="w-full h-full animate-fade-in">
                                <img src={resultImage} alt="Generated" className="w-full h-full object-cover" />
                                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent flex justify-between items-end">
                                    <p className="text-white text-sm font-medium">{prompt}</p>
                                    <button className="text-[10px] text-neutral-400 border border-white/10 px-2 py-1 rounded-sm hover:bg-white/10 transition-colors">
                                        EXPORTER PNG
                                    </button>
                                </div>
                            </div>
                        )}

                        {status === GenerationStatus.ERROR && (
                            <div className="absolute inset-0 flex items-center justify-center text-red-500/80 flex-col gap-2">
                                <AlertCircle size={32} />
                                <p className="font-mono text-xs">ERREUR SYSTÈME</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="mt-8 flex justify-center gap-2">
                    {['Villa Brutaliste', 'Façade Paramétrique', 'Intérieur Jardin Zen'].map(p => (
                        <button
                            key={p}
                            onClick={() => setPrompt(p)}
                            className="text-xs text-neutral-500 border border-white/5 px-3 py-1 rounded-md hover:text-white hover:border-white/20 transition-colors"
                        >
                            {p}
                        </button>
                    ))}
                </div>

            </div>
        </section>
    );
};
