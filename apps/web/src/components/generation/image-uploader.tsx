import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { Upload } from "lucide-react"

interface ImageUploaderProps {
    previewUrl: string | null
    onImageChange: (file: File) => void
    error?: string
}

export function ImageUploader({ previewUrl, onImageChange, error }: ImageUploaderProps) {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            onImageChange(file)
        }
    }

    return (
        <div className="space-y-3">
            <Label>Image de référence</Label>
            <div className="relative group">
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className={cn(
                    "border-2 border-dashed rounded-xl p-8 transition-all duration-200 flex flex-col items-center justify-center text-center gap-3",
                    previewUrl ? "border-primary/50 bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50"
                )}>
                    {previewUrl ? (
                        <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-sm">
                            <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-white text-sm font-medium flex items-center gap-2">
                                    <Upload size={16} /> Changer l'image
                                </p>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="p-4 rounded-full bg-muted text-muted-foreground group-hover:scale-110 transition-transform duration-200">
                                <Upload size={24} />
                            </div>
                            <div>
                                <p className="text-sm font-medium">Cliquez ou glissez une image ici</p>
                                <p className="text-xs text-muted-foreground mt-1">JPG, PNG jusqu'à 10MB</p>
                            </div>
                        </>
                    )}
                </div>
                {error && (
                    <p className="text-destructive text-xs mt-1">{error}</p>
                )}
            </div>
        </div>
    )
}
