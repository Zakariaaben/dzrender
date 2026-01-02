import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"

interface GeneratingViewProps {
    sourceImage: string
    estimatedSeconds?: number
    className?: string
}

export function GeneratingView({
    sourceImage,
    estimatedSeconds = 30,
    className,
}: GeneratingViewProps) {
    const [progress, setProgress] = useState(0)
    const [elapsedSeconds, setElapsedSeconds] = useState(0)

    useEffect(() => {
        const interval = setInterval(() => {
            setElapsedSeconds((prev) => {
                const next = prev + 1
                const newProgress = Math.min(95, (next / estimatedSeconds) * 90)
                setProgress(newProgress)
                return next
            })
        }, 1000)

        return () => clearInterval(interval)
    }, [estimatedSeconds])

    return (
        <div className={cn("relative w-full h-full overflow-hidden bg-muted/30", className)}>
            <div className="absolute inset-0">
                <img
                    src={sourceImage}
                    alt="Source en cours de traitement"
                    className="w-full h-full object-contain opacity-30"
                />
            </div>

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

            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="bg-background/90 backdrop-blur-sm rounded-xl p-6 shadow-lg border space-y-4 text-center">
                    <div className="flex items-center justify-center gap-3">
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        <span className="text-sm font-medium">Génération en cours...</span>
                    </div>
                    
                    <div className="w-48 space-y-2">
                        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                            <div 
                                className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {elapsedSeconds < estimatedSeconds 
                                ? `Environ ${Math.max(0, estimatedSeconds - elapsedSeconds)} secondes restantes`
                                : "Finalisation en cours..."
                            }
                        </p>
                    </div>
                </div>
            </div>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2">
                <Badge variant="secondary" className="gap-2 px-4 py-2 bg-background/80 backdrop-blur-sm">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Analyse du plan en cours...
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
