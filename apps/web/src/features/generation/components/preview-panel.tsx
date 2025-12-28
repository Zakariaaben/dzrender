import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog"
import { Download, RotateCcw, ImageIcon, Loader2, Eye, SplitSquareHorizontal } from "lucide-react"
import { getAspectRatioById, type AspectRatioId } from "@dzrender/config/client"
import { downloadImage } from "@/lib/utils"
import { toast } from "sonner"
import { useState, useEffect } from "react"
import { ComparisonSlider } from "@/features/landing"

interface PreviewPanelProps {
    previewImage: string | null
    generatedImage: string | null
    isGenerating: boolean
    onReset: () => void
    aspectRatio: AspectRatioId
}

export function PreviewPanel({
    previewImage,
    generatedImage,
    isGenerating,
    onReset,
    aspectRatio
}: PreviewPanelProps) {
    const aspectRatioConfig = getAspectRatioById(aspectRatio)
    const [width, height] = aspectRatioConfig.ratio.split(':').map(Number)
    const ratioValue = width / height
    const isPortrait = height > width

    const [mobileSheetOpen, setMobileSheetOpen] = useState(false)
    const [wasGenerating, setWasGenerating] = useState(false)
    const [compareDialogOpen, setCompareDialogOpen] = useState(false)

    useEffect(() => {
        if (isGenerating) {
            setWasGenerating(true)
        } else if (generatedImage) {
            setWasGenerating(false)
        }
    }, [isGenerating, generatedImage])

    const handleMobileReset = () => {
        onReset()
        setMobileSheetOpen(false)
        setWasGenerating(false)
    }

    return (
        <>
            <div className="flex-1 bg-muted/30 hidden lg:flex items-center justify-center p-8">
                <Card
                    className="overflow-hidden"
                    style={{
                        aspectRatio: ratioValue,
                        width: isPortrait ? 'auto' : '100%',
                        maxWidth: isPortrait ? '400px' : '640px',
                        maxHeight: isPortrait ? '70vh' : '640px'
                    }}
                >
                    <div className="h-10 border-b bg-muted/50 flex items-center justify-between px-4">
                        <span className="text-xs text-muted-foreground font-medium">
                            Aperçu
                        </span>
                        <Badge variant={isGenerating ? "secondary" : generatedImage ? "default" : "outline"}>
                            {isGenerating ? "En cours..." : generatedImage ? "Terminé" : "En attente"}
                        </Badge>
                    </div>

                    <CardContent className="p-0 h-[calc(100%-2.5rem)] relative">
                        {generatedImage ? (
                            <ResultState 
                                image={generatedImage} 
                                sourceImage={previewImage}
                                onReset={onReset} 
                                onCompare={() => setCompareDialogOpen(true)}
                            />
                        ) : isGenerating || wasGenerating ? (
                            <ScanningState previewImage={previewImage} />
                        ) : (
                            <IdleState previewImage={previewImage} />
                        )}
                    </CardContent>
                </Card>
            </div>

            {isGenerating && (
                <div className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-50">
                    <Badge variant="secondary" className="gap-2 px-4 py-2 shadow-lg">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Génération en cours...
                    </Badge>
                </div>
            )}

            {generatedImage && !mobileSheetOpen && (
                <div className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-50">
                    <Button
                        onClick={() => setMobileSheetOpen(true)}
                        className="gap-2 shadow-lg"
                    >
                        <Eye className="h-4 w-4" />
                        Voir le résultat
                    </Button>
                </div>
            )}

            <Sheet open={mobileSheetOpen} onOpenChange={setMobileSheetOpen}>
                <SheetContent side="bottom" className="h-[85vh] lg:hidden rounded-t-xl">
                    <SheetHeader className="pb-4">
                        <SheetTitle className="flex items-center justify-between">
                            <span>Résultat</span>
                            <Badge variant="default">Terminé</Badge>
                        </SheetTitle>
                    </SheetHeader>
                    <div className="flex-1 overflow-auto">
                        {generatedImage && (
                            <MobileResultState
                                image={generatedImage}
                                sourceImage={previewImage}
                                onReset={handleMobileReset}
                                onCompare={() => setCompareDialogOpen(true)}
                            />
                        )}
                    </div>
                </SheetContent>
            </Sheet>

            <Dialog open={compareDialogOpen} onOpenChange={setCompareDialogOpen}>
                <DialogContent className="sm:max-w-4xl p-0 overflow-hidden">
                    {previewImage && generatedImage && (
                        <ComparisonSlider
                            beforeImage={previewImage}
                            afterImage={generatedImage}
                            beforeLabel="Source"
                            afterLabel="Résultat"
                            aspectRatio="16/10"
                            className="rounded-none"
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}

interface ResultStateProps {
    image: string
    sourceImage: string | null
    onReset: () => void
    onCompare: () => void
}

function ResultState({ image, sourceImage, onReset, onCompare }: ResultStateProps) {
    const handleDownload = async () => {
        const success = await downloadImage(image, `dzrender-generation-${Date.now()}.png`)
        if (success) {
            toast.success('Image téléchargée')
        } else {
            toast.error('Échec du téléchargement')
        }
    }

    return (
        <div className="relative w-full h-full group">
            <img
                src={image}
                alt="Résultat généré"
                className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex justify-end gap-2">
                    {sourceImage && (
                        <Button variant="secondary" size="sm" onClick={onCompare}>
                            <SplitSquareHorizontal className="h-4 w-4 mr-2" />
                            Comparer
                        </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={handleDownload}>
                        <Download className="h-4 w-4 mr-2" />
                        Télécharger
                    </Button>
                    <Button variant="outline" size="sm" onClick={onReset}>
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Nouveau
                    </Button>
                </div>
            </div>
        </div>
    )
}

function LoadingState() {
    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <div className="text-center space-y-1">
                <p className="text-sm font-medium">Génération en cours</p>
                <p className="text-xs text-muted-foreground">
                    Cela peut prendre quelques secondes...
                </p>
            </div>
            <Skeleton className="w-full max-w-xs h-2 mt-2" />
        </div>
    )
}

function ScanningState({ previewImage }: { previewImage: string | null }) {
    if (!previewImage) {
        return <LoadingState />
    }

    return (
        <div className="relative w-full h-full overflow-hidden">
            <img
                src={previewImage}
                alt="Scan en cours"
                className="w-full h-full object-contain"
            />

            <div
                className="absolute top-0 bottom-0 w-[2px] animate-[scanLine_2.5s_ease-in-out_infinite]"
                style={{
                    background: 'linear-gradient(180deg, transparent 0%, #22d3ee 10%, #06b6d4 50%, #22d3ee 90%, transparent 100%)',
                    boxShadow: '0 0 15px 5px rgba(6, 182, 212, 0.6), 0 0 30px 10px rgba(6, 182, 212, 0.4), 0 0 45px 15px rgba(6, 182, 212, 0.2)',
                }}
            />

            <div
                className="absolute top-0 bottom-0 w-[80px] animate-[scanLine_2.5s_ease-in-out_infinite] opacity-40"
                style={{
                    background: 'linear-gradient(to left, rgba(6, 182, 212, 0.5) 0%, transparent 100%)',
                }}
            />

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                <Badge variant="secondary" className="gap-2 px-4 py-2 bg-background/80 backdrop-blur-sm">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Analyse en cours...
                </Badge>
            </div>

            <style>{`
                @keyframes scanLine {
                    0%, 100% {
                        left: 100%;
                    }
                    50% {
                        left: 0%;
                    }
                }
            `}</style>
        </div>
    )
}

function IdleState({ previewImage }: { previewImage: string | null }) {
    if (previewImage) {
        return (
            <div className="relative w-full h-full">
                <img
                    src={previewImage}
                    alt="Aperçu"
                    className="w-full h-full object-contain opacity-40"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                    <Badge variant="secondary" className="text-sm py-1.5 px-4">
                        Prêt à générer
                    </Badge>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="rounded-full bg-muted p-4">
                <ImageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="space-y-1">
                <p className="text-sm font-medium">Aucune image</p>
                <p className="text-xs text-muted-foreground max-w-[200px]">
                    Importez une image source pour voir l'aperçu ici
                </p>
            </div>
        </div>
    )
}

interface MobileResultStateProps {
    image: string
    sourceImage: string | null
    onReset: () => void
    onCompare: () => void
}

function MobileResultState({ image, sourceImage, onReset, onCompare }: MobileResultStateProps) {
    const handleDownload = async () => {
        const success = await downloadImage(image, `dzrender-generation-${Date.now()}.png`)
        if (success) {
            toast.success('Image téléchargée')
        } else {
            toast.error('Échec du téléchargement')
        }
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="rounded-lg overflow-hidden bg-muted">
                <img
                    src={image}
                    alt="Résultat généré"
                    className="w-full h-auto object-contain max-h-[60vh]"
                />
            </div>
            <div className="flex gap-3">
                {sourceImage && (
                    <Button variant="outline" className="flex-1" onClick={onCompare}>
                        <SplitSquareHorizontal className="h-4 w-4 mr-2" />
                        Comparer
                    </Button>
                )}
                <Button className="flex-1" onClick={handleDownload}>
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger
                </Button>
                <Button variant="outline" className="flex-1" onClick={onReset}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Nouveau
                </Button>
            </div>
        </div>
    )
}
