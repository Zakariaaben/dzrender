import { useState } from 'react';
import type { FC } from 'react';
import { Command, AlertCircle, Terminal, Download } from 'lucide-react';
import { GenerationStatus } from '@/types';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const DemoGenerator: FC = () => {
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

    const handleDownload = async () => {
        if (!resultImage) return;

        try {
            const response = await fetch(resultImage);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `dzrender-demo-${Date.now()}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
            toast.success("Image téléchargée avec succès !");
        } catch (error) {
            console.error('Download error:', error);
            toast.error("Erreur lors du téléchargement de l'image");
        }
    };

    return (
        <section className="py-32 relative bg-background border-t">
            <div className="max-w-4xl mx-auto px-6">

                <div className="text-center mb-16">
                    <h2 className="text-4xl font-bold text-foreground mb-4">Testez le moteur</h2>
                    <p className="text-muted-foreground">Décrivez votre concept. Le modèle gère la physique.</p>
                </div>

                {/* Command Palette Interface */}
                <Card className="overflow-hidden">
                    {/* Input Area */}
                    <div className="p-4 border-b flex items-center gap-4">
                        <Command className="text-muted-foreground shrink-0" size={20} />
                        <Input
                            type="text"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Décrivez un espace (ex: Atrium de musée minimaliste en béton avec puits de lumière)..."
                            className="flex-1 border-0 shadow-none focus-visible:ring-0 text-base"
                            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                        />
                        <Button
                            onClick={handleGenerate}
                            disabled={status === GenerationStatus.LOADING || !prompt.trim()}
                            size="sm"
                        >
                            {status === GenerationStatus.LOADING ? 'Génération...' : 'Lancer'}
                        </Button>
                    </div>

                    {/* Output / Log Area */}
                    <CardContent className="p-0">
                        <div className="min-h-[400px] bg-muted/50 relative">
                            {status === GenerationStatus.IDLE && (
                                <div className="absolute inset-0 flex items-center justify-center text-muted-foreground flex-col gap-4">
                                    <Terminal size={32} className="opacity-50" />
                                    <p className="font-mono text-xs">EN ATTENTE D'ENTRÉE...</p>
                                </div>
                            )}

                            {status === GenerationStatus.LOADING && (
                                <div className="absolute inset-0 p-8 font-mono text-xs text-primary/80">
                                    {logs.map((log, i) => (
                                        <div key={i} className="mb-2 animate-fade-in"> {log}</div>
                                    ))}
                                    <div className="mt-4 animate-pulse">_</div>
                                </div>
                            )}

                            {status === GenerationStatus.SUCCESS && resultImage && (
                                <div className="w-full h-full animate-fade-in">
                                    <img src={resultImage} alt="Generated" className="w-full h-full object-cover" />
                                    <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-background/90 to-transparent flex justify-between items-end">
                                        <p className="text-foreground text-sm font-medium">{prompt}</p>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={handleDownload}
                                            className="gap-2"
                                        >
                                            <Download size={14} />
                                            EXPORTER PNG
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {status === GenerationStatus.ERROR && (
                                <div className="absolute inset-0 flex items-center justify-center text-destructive flex-col gap-2">
                                    <AlertCircle size={32} />
                                    <p className="font-mono text-xs">ERREUR SYSTÈME</p>
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="mt-8 flex justify-center gap-2">
                    {['Villa Brutaliste', 'Façade Paramétrique', 'Intérieur Jardin Zen'].map(p => (
                        <Badge
                            key={p}
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => setPrompt(p)}
                        >
                            {p}
                        </Badge>
                    ))}
                </div>

            </div>
        </section>
    );
};
