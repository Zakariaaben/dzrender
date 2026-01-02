import { useState } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
    Download, 
    RefreshCw, 
    Plus,
    Image as ImageIcon,
    X,
    Clock,
    Sparkles,
    ChevronLeft,
    ChevronRight,
    SplitSquareHorizontal,
} from "lucide-react"
import { downloadImage } from "@/lib/utils"
import { toast } from "sonner"
import { RegeneratePopover } from "./regenerate-popover"
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { ComparisonSlider } from "@/features/landing/components/comparison-slider"

interface ResultImage {
    id: string
    imageUrl: string
    isRegeneration: boolean
    createdAt: Date
}

interface GenerationResultViewProps {
    sourceImage: string
    results: ResultImage[]
    onDownload?: () => void
    onNewGeneration: () => void
    onRegenerate?: (prompt?: string) => void
    canRegenerate?: boolean
    remainingTime?: string
    remainingRegenerations?: number
    originalPrompt?: string
    className?: string
}

export function GenerationResultView({
    sourceImage,
    results,
    onDownload,
    onNewGeneration,
    onRegenerate,
    canRegenerate = false,
    remainingTime = "0:00",
    remainingRegenerations = 0,
    originalPrompt,
    className,
}: GenerationResultViewProps) {
    const [zoomedImage, setZoomedImage] = useState<string | null>(null)
    const [showSource, setShowSource] = useState(true)
    const [selectedIndex, setSelectedIndex] = useState(results.length - 1)
    const [compareMode, setCompareMode] = useState(false)

    const selectedResult = results[selectedIndex]
    const hasMultipleResults = results.length > 1

    const handleDownload = async () => {
        if (!selectedResult) return
        const success = await downloadImage(selectedResult.imageUrl, `dzrender-generation-${Date.now()}.png`)
        if (success) {
            toast.success('Image téléchargée')
            onDownload?.()
        } else {
            toast.error('Échec du téléchargement')
        }
    }

    const handlePrevious = () => {
        setSelectedIndex((prev) => Math.max(0, prev - 1))
    }

    const handleNext = () => {
        setSelectedIndex((prev) => Math.min(results.length - 1, prev + 1))
    }

    if (!selectedResult) return null

    return (
        <>
            <div className={cn("flex flex-col h-full w-full bg-gradient-to-b from-background to-muted/20", className)}>
                <div className="shrink-0 border-b bg-background/80 backdrop-blur-sm px-4 py-3">
                    <div className="max-w-6xl mx-auto flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <Badge variant="default" className="gap-1.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/10">
                                <Sparkles className="h-3 w-3" />
                                Génération terminée
                            </Badge>
                            {hasMultipleResults && (
                                <span className="text-sm text-muted-foreground">
                                    Version {selectedIndex + 1} / {results.length}
                                </span>
                            )}
                        </div>
                        
                        {canRegenerate && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                <span>Régénération gratuite: {remainingTime}</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex-1 flex min-h-0 relative">
                    <div className="flex-1 flex items-center justify-center p-6 lg:p-10">
                        <div className="relative flex items-center gap-4 max-h-full max-w-full">
                            {hasMultipleResults && !compareMode && (
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="shrink-0 h-10 w-10 rounded-full"
                                    onClick={handlePrevious}
                                    disabled={selectedIndex === 0}
                                >
                                    <ChevronLeft className="h-5 w-5" />
                                </Button>
                            )}

                            {compareMode ? (
                                <ComparisonSlider
                                    beforeImage={sourceImage}
                                    afterImage={selectedResult.imageUrl}
                                    beforeLabel="Source"
                                    afterLabel="Résultat"
                                    aspectRatio={undefined}
                                    className="w-full max-w-4xl h-[calc(100vh-16rem)] rounded-xl shadow-2xl ring-1 ring-black/10"
                                />
                            ) : (
                                <div className="relative">
                                    <img
                                        src={selectedResult.imageUrl}
                                        alt={`Résultat ${selectedIndex + 1}`}
                                        className="max-w-full max-h-[calc(100vh-16rem)] object-contain rounded-xl shadow-2xl ring-1 ring-black/10"
                                    />
                                    {selectedResult.isRegeneration && (
                                        <Badge 
                                            variant="secondary" 
                                            className="absolute top-3 right-3 gap-1"
                                        >
                                            <RefreshCw className="h-3 w-3" />
                                            Régénération
                                        </Badge>
                                    )}
                                </div>
                            )}

                            {hasMultipleResults && !compareMode && (
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="shrink-0 h-10 w-10 rounded-full"
                                    onClick={handleNext}
                                    disabled={selectedIndex === results.length - 1}
                                >
                                    <ChevronRight className="h-5 w-5" />
                                </Button>
                            )}
                        </div>
                    </div>

                    {showSource && !compareMode && (
                        <div className="absolute top-4 left-4 z-10">
                            <div className="bg-background/95 backdrop-blur-sm rounded-lg shadow-lg border overflow-hidden">
                                <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/30">
                                    <span className="text-xs font-medium text-muted-foreground">Source</span>
                                    <button 
                                        onClick={() => setShowSource(false)}
                                        className="text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <X className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                                <div 
                                    className="p-2 cursor-zoom-in"
                                    onClick={() => setZoomedImage(sourceImage)}
                                >
                                    <img
                                        src={sourceImage}
                                        alt="Image source"
                                        className="w-32 h-32 lg:w-40 lg:h-40 object-cover rounded-md hover:opacity-90 transition-opacity"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {!showSource && !compareMode && (
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <button
                                    onClick={() => setShowSource(true)}
                                    className="absolute top-4 left-4 z-10 bg-background/95 backdrop-blur-sm rounded-lg shadow-lg border p-2.5 hover:bg-muted/50 transition-colors"
                                >
                                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                </button>
                            </TooltipTrigger>
                            <TooltipContent side="right">
                                Afficher la source
                            </TooltipContent>
                        </Tooltip>
                    )}
                </div>

                {hasMultipleResults && (
                    <div className="shrink-0 border-t bg-muted/30 px-4 py-3">
                        <div className="max-w-4xl mx-auto">
                            <div className="flex items-center justify-center gap-2 overflow-x-auto pb-1">
                                {results.map((result, index) => (
                                    <button
                                        key={result.id}
                                        onClick={() => setSelectedIndex(index)}
                                        className={cn(
                                            "relative shrink-0 rounded-lg overflow-hidden border-2 transition-all",
                                            selectedIndex === index 
                                                ? "border-primary ring-2 ring-primary/20" 
                                                : "border-transparent hover:border-muted-foreground/30"
                                        )}
                                    >
                                        <img
                                            src={result.imageUrl}
                                            alt={`Version ${index + 1}`}
                                            className="w-16 h-16 object-cover"
                                        />
                                        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] px-1 py-0.5 text-center">
                                            {result.isRegeneration ? `v${index + 1}` : "Original"}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="shrink-0 border-t bg-background/80 backdrop-blur-sm px-4 py-4">
                    <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <Button 
                                variant={compareMode ? "default" : "outline"} 
                                size="sm" 
                                onClick={() => setCompareMode(!compareMode)}
                                className="gap-2"
                            >
                                <SplitSquareHorizontal className="h-4 w-4" />
                                Comparer
                            </Button>
                            
                            {canRegenerate && onRegenerate && remainingRegenerations > 0 && (
                                <RegeneratePopover
                                    trigger={
                                        <Button variant="outline" size="sm" className="gap-2">
                                            <RefreshCw className="h-4 w-4" />
                                            Régénérer
                                            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0">
                                                {remainingRegenerations}
                                            </Badge>
                                        </Button>
                                    }
                                    originalPrompt={originalPrompt}
                                    remainingTime={remainingTime}
                                    remainingRegenerations={remainingRegenerations}
                                    onRegenerate={onRegenerate}
                                    disabled={remainingRegenerations <= 0}
                                />
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={handleDownload} className="gap-2">
                                <Download className="h-4 w-4" />
                                Télécharger
                            </Button>
                            
                            <Button size="sm" onClick={onNewGeneration} className="gap-2">
                                <Plus className="h-4 w-4" />
                                Nouvelle génération
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <Dialog open={zoomedImage !== null} onOpenChange={() => setZoomedImage(null)}>
                <DialogContent className="max-w-[95vw] max-h-[95vh] p-2 overflow-hidden bg-black/95 border-0">
                    {zoomedImage && (
                        <img
                            src={zoomedImage}
                            alt="Image zoomée"
                            className="w-full h-full object-contain"
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}
