import * as React from "react"
import { Button } from "@/components/ui/button"
import { Box, Layers, Wand2, Image as ImageIcon } from "lucide-react"
import { type AspectRatio } from "./aspect-ratio-selector"

interface PreviewPanelProps {
    previewImage: string | null
    generatedImage: string | null
    isGenerating: boolean
    onReset: () => void
    aspectRatio: AspectRatio
}

export function PreviewPanel({
    previewImage,
    generatedImage,
    isGenerating,
    onReset,
    aspectRatio
}: PreviewPanelProps) {
    const [width, height] = aspectRatio.split(':').map(Number)
    const ratioValue = width / height
    const isPortrait = height > width

    return (
        <div className="flex-1 bg-neutral-950 relative overflow-hidden flex items-center justify-center p-8">
            {/* Background Grid Animation */}
            <div className="absolute inset-0 opacity-30 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-size-[2rem_2rem] mask-[radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
                <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-transparent to-neutral-950/50" />
            </div>

            {/* Ambient Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px] pointer-events-none animate-pulse" />

            <div
                className="relative min-h-[300px] rounded-xl border border-white/10 bg-[#121212]/80 backdrop-blur-xl shadow-2xl overflow-hidden flex flex-col ring-1 ring-white/5 transition-all duration-500 ease-in-out"
                style={{
                    aspectRatio: ratioValue,
                    width: isPortrait ? 'auto' : '100%',
                    maxWidth: isPortrait ? '500px' : '768px',
                    maxHeight: isPortrait ? '80vh' : '768px'
                }}
            >
                {/* Window Header */}
                <div className="h-10 bg-[#1A1A1A]/50 border-b border-white/5 flex items-center px-4 justify-between shrink-0 backdrop-blur-md">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-[#2A2A2A] border border-white/5" />
                        <div className="w-3 h-3 rounded-full bg-[#2A2A2A] border border-white/5" />
                        <div className="w-3 h-3 rounded-full bg-[#2A2A2A] border border-white/5" />
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                            {isGenerating ? 'PROCESSING_REQUEST...' : generatedImage ? 'RENDER_COMPLETE' : 'READY_TO_GENERATE'}
                        </span>
                    </div>
                    <div className="w-10" />
                </div>

                {/* Content Area */}
                <div className="flex-1 relative flex items-center justify-center overflow-hidden group bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-100">
                    {generatedImage ? (
                        <ResultState image={generatedImage} onReset={onReset} />
                    ) : isGenerating ? (
                        <LoadingState />
                    ) : (
                        <IdleState previewImage={previewImage} />
                    )}
                </div>
            </div>

            <style>{`
        @keyframes scan {
          0% { top: -20%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 120%; opacity: 0; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
        </div>
    )
} function ResultState({ image, onReset }: { image: string; onReset: () => void }) {
    return (
        <div className="relative w-full h-full animate-in fade-in duration-700">
            <img
                src={image}
                alt="Generated Result"
                className="w-full h-full object-cover"
            />
            <div className="absolute bottom-6 right-6 flex gap-2">
                <Button variant="secondary" size="sm" className="bg-black/50 backdrop-blur-md border border-white/10 text-white hover:bg-black/70">
                    Télécharger
                </Button>
                <Button size="sm" onClick={onReset}>
                    Nouveau
                </Button>
            </div>
        </div>
    )
}

function LoadingState() {
    return (
        <div className="flex flex-col items-center justify-center gap-6 w-full h-full">
            <div className="relative w-32 h-32">
                <div className="absolute inset-0 rounded-full border-t-2 border-primary animate-spin" />
                <div className="absolute inset-2 rounded-full border-r-2 border-indigo-500 animate-spin [animation-duration:1.5s]" />
                <div className="absolute inset-4 rounded-full border-b-2 border-purple-500 animate-spin [animation-duration:2s]" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Wand2 className="w-8 h-8 text-white/50 animate-pulse" />
                </div>
            </div>
            <div className="text-center space-y-2">
                <h3 className="text-lg font-medium text-white">Création de votre univers...</h3>
                <p className="text-sm text-neutral-500 animate-pulse">Analyse de la structure • Calcul de l'éclairage • Rendu des textures</p>
            </div>

            {/* Scanning Effect Overlay */}
            <div className="absolute inset-0 bg-linear-to-b from-transparent via-primary/5 to-transparent h-[20%] w-full animate-[scan_3s_ease-in-out_infinite] pointer-events-none" />
        </div>
    )
}

function IdleState({ previewImage }: { previewImage: string | null }) {
    if (previewImage) {
        return (
            <div className="relative w-full h-full">
                <img src={previewImage} className="w-full h-full object-contain opacity-50 blur-sm scale-95 transition-all duration-700" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-black/60 backdrop-blur-md border border-white/10 px-6 py-3 rounded-full text-sm text-white flex items-center gap-3 shadow-xl animate-in fade-in zoom-in duration-500">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        Prêt à générer
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="flex flex-col items-center justify-center text-center p-8 w-full h-full">
            <div className="relative group cursor-default">
                {/* Animated Abstract Shape */}
                <div className="relative w-48 h-48 mb-8 mx-auto">
                    <div className="absolute inset-0 bg-linear-to-tr from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse" />

                    {/* Rotating Elements */}
                    <div className="absolute inset-0 border border-white/5 rounded-2xl transform rotate-6 transition-transform duration-[3s] group-hover:rotate-20 animate-[float_6s_ease-in-out_infinite]" />
                    <div className="absolute inset-0 border border-white/5 rounded-2xl transform -rotate-6 transition-transform duration-[3s] group-hover:-rotate-20 animate-[float_6s_ease-in-out_infinite_1s]" />

                    {/* Center Icon */}
                    <div className="absolute inset-4 bg-[#1A1A1A]/80 backdrop-blur-sm rounded-xl border border-white/10 flex items-center justify-center shadow-2xl transform transition-transform duration-500 group-hover:scale-105 z-10">
                        <ImageIcon className="w-12 h-12 text-neutral-600 group-hover:text-neutral-400 transition-colors" />
                    </div>

                    {/* Floating Elements */}
                    <div className="absolute -top-6 -right-6 bg-[#222]/90 backdrop-blur p-3 rounded-xl border border-white/10 shadow-xl animate-[float_4s_ease-in-out_infinite] z-20">
                        <Box className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div className="absolute -bottom-4 -left-6 bg-[#222]/90 backdrop-blur p-3 rounded-xl border border-white/10 shadow-xl animate-[float_5s_ease-in-out_infinite_0.5s] z-20">
                        <Layers className="w-5 h-5 text-purple-400" />
                    </div>
                    <div className="absolute top-1/2 -right-12 bg-[#222]/90 backdrop-blur p-2 rounded-lg border border-white/10 shadow-xl animate-[float_7s_ease-in-out_infinite_1.5s] z-0 opacity-50">
                        <Wand2 className="w-4 h-4 text-emerald-400" />
                    </div>
                </div>

                <h3 className="text-xl font-medium text-white mb-2 tracking-tight">Visualisez l'impossible</h3>
                <p className="text-neutral-500 max-w-md mx-auto text-sm leading-relaxed">
                    Importez vos plans ou croquis à gauche pour voir la magie opérer ici.
                </p>
            </div>
        </div>
    )
}