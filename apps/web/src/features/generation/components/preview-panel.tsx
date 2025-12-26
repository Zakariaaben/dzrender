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
import { Download, RotateCcw, ImageIcon, Loader2, Eye } from "lucide-react"
import { getAspectRatioById, type AspectRatioId } from "@dzrender/config/client"
import { downloadImage } from "@/lib/utils"
import { toast } from "sonner"
import { useState, useEffect } from "react"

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
    
    useEffect(() => {
        if (generatedImage) {
            setMobileSheetOpen(true)
        }
    }, [generatedImage])

    const handleMobileReset = () => {
        onReset()
        setMobileSheetOpen(false)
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
                            <ResultState image={generatedImage} onReset={onReset} />
                        ) : isGenerating ? (
                            <LoadingState />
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
                                onReset={handleMobileReset} 
                            />
                        )}
                    </div>
                </SheetContent>
            </Sheet>
        </>
    )
}

function ResultState({ image, onReset }: { image: string; onReset: () => void }) {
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

function MobileResultState({ image, onReset }: { image: string; onReset: () => void }) {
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
                <Button className="flex-1" onClick={handleDownload}>
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger
                </Button>
                <Button variant="outline" className="flex-1" onClick={onReset}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Nouvelle génération
                </Button>
            </div>
        </div>
    )
}
