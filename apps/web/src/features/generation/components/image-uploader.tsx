import * as React from "react"
import { UploadButton } from "@/utils/uploadthing"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Loader2, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ImageUploaderProps {
    previewUrl: string | null
    onPreviewChange: (preview: string | null) => void
    onUploadStart?: () => void
    onUploadSuccess: (url: string) => void
    onUploadError: (message: string) => void
    onImageDimensionsDetected?: (dimensions: { width: number; height: number }) => void
    error?: string
}

export function ImageUploader({
    previewUrl,
    onPreviewChange,
    onUploadStart,
    onUploadSuccess,
    onUploadError,
    onImageDimensionsDetected,
    error,
}: ImageUploaderProps) {
    const readPreview = React.useCallback((file: File | undefined) => {
        if (!file) {
            onPreviewChange(null)
            return
        }

        const reader = new FileReader()
        reader.onloadend = () => {
            const dataUrl = reader.result as string
            onPreviewChange(dataUrl)

            if (onImageDimensionsDetected) {
                const img = new Image()
                img.onload = () => {
                    onImageDimensionsDetected({ width: img.naturalWidth, height: img.naturalHeight })
                }
                img.src = dataUrl
            }
        }
        reader.onerror = () => {
            onPreviewChange(null)
        }
        reader.readAsDataURL(file)
    }, [onPreviewChange, onImageDimensionsDetected])

    const handleClearImage = () => {
        onPreviewChange(null)
    }

    return (
        <div className="space-y-3">
            <Label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Image de référence
            </Label>
            <div className="relative">
                <UploadButton
                    endpoint="uploadImage"
                    config={{ mode: "auto" }}
                    onChange={(files) => {
                        readPreview(files[0])
                    }}
                    onUploadBegin={() => {
                        onUploadStart?.()
                    }}
                    onClientUploadComplete={(res) => {
                        const fileData = res?.[0]
                        if (!fileData?.ufsUrl) {
                            onPreviewChange(null)
                            onUploadError("Échec de l'upload de l'image")
                            return
                        }

                        onUploadSuccess(fileData.ufsUrl)
                    }}
                    onUploadError={(err) => {
                        onPreviewChange(null)
                        onUploadError(err.message ?? "Échec de l'upload de l'image")
                    }}
                    onUploadAborted={() => {
                        onPreviewChange(null)
                        onUploadError("Upload interrompu")
                    }}
                    appearance={{
                        container: "w-full",
                        button: "w-full h-full !p-0 !border-0 !bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0",
                        allowedContent: "hidden",
                    }}
                    content={{
                        button: ({ ready, isUploading, uploadProgress }) => {
                            if (!ready) return <div className="h-32 w-full animate-pulse rounded-lg bg-muted" />

                            return (
                                <div className={cn(
                                    "group relative flex flex-col items-center justify-center w-full min-h-48 rounded-lg border-2 border-dashed transition-all duration-300 ease-in-out",
                                    previewUrl
                                        ? "border-border bg-background/50"
                                        : "border-muted-foreground/20 hover:border-primary/50 hover:bg-muted/30 cursor-pointer",
                                    isUploading && "opacity-90 cursor-wait",
                                    error && "border-destructive/50 bg-destructive/5"
                                )}>
                                    {previewUrl ? (
                                        <div className="relative w-full h-full flex items-center justify-center p-4">
                                            <div className="group/image relative w-full h-full max-h-64 rounded-lg overflow-hidden shadow-sm ring-1 ring-border/50">
                                                <img
                                                    src={previewUrl}
                                                    alt="Preview"
                                                    className="w-full h-full object-contain bg-muted/20"
                                                />

                                                {isUploading && (
                                                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
                                                        <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                                                        <span className="text-xs font-medium text-muted-foreground">
                                                            {Math.round(uploadProgress)}%
                                                        </span>
                                                    </div>
                                                )}

                                                {!isUploading && (
                                                    <Button
                                                        type="button"
                                                        variant="secondary"
                                                        size="icon"
                                                        className="absolute top-2 right-2 h-6 w-6 rounded-full opacity-0 group-hover/image:opacity-100 transition-all shadow-sm hover:bg-destructive hover:text-destructive-foreground"
                                                        onClick={(e) => {
                                                            e.preventDefault()
                                                            e.stopPropagation()
                                                            handleClearImage()
                                                        }}
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center gap-3 p-6 text-center">
                                            <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-muted transition-colors group-hover:bg-background shadow-sm ring-1 ring-border">
                                                {isUploading ? (
                                                    <Loader2 className="h-6 w-6 text-primary animate-spin" />
                                                ) : (
                                                    <Upload className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
                                                )}
                                            </div>
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-foreground/80 group-hover:text-foreground transition-colors">
                                                    {isUploading ? "Téléversement en cours..." : "Cliquez ou glissez une image"}
                                                </p>
                                                <p className="text-xs text-muted-foreground/80">
                                                    JPG, PNG (Max 2MB)
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        },
                    }}
                />
                {error && (
                    <p className="text-destructive text-xs mt-1.5">{error}</p>
                )}
            </div>
        </div>
    )
}
