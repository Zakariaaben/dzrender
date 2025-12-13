import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Download, RotateCcw, ImageIcon, Loader2 } from "lucide-react"
import { getAspectRatioById, type AspectRatioId } from "@dzrender/config/client"
import { downloadImage } from "@/lib/utils"
import { toast } from "sonner"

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

    return (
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
                {/* Status bar */}
                <div className="h-10 border-b bg-muted/50 flex items-center justify-between px-4">
                    <span className="text-xs text-muted-foreground font-medium">
                        Aperçu
                    </span>
                    <Badge variant={isGenerating ? "secondary" : generatedImage ? "default" : "outline"}>
                        {isGenerating ? "En cours..." : generatedImage ? "Terminé" : "En attente"}
                    </Badge>
                </div>

                {/* Content */}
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
