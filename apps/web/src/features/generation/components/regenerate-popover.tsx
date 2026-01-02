import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import { Clock, RefreshCw } from "lucide-react"

interface RegeneratePopoverProps {
    trigger: React.ReactNode
    originalPrompt?: string
    remainingTime: string
    remainingRegenerations: number
    onRegenerate: (prompt?: string) => void
    disabled?: boolean
    className?: string
}

export function RegeneratePopover({
    trigger,
    originalPrompt = "",
    remainingTime,
    remainingRegenerations,
    onRegenerate,
    disabled = false,
    className,
}: RegeneratePopoverProps) {
    const [open, setOpen] = useState(false)
    const [prompt, setPrompt] = useState(originalPrompt)

    useEffect(() => {
        if (open) {
            setPrompt(originalPrompt)
        }
    }, [open, originalPrompt])

    const handleSubmit = () => {
        onRegenerate(prompt || undefined)
        setOpen(false)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild disabled={disabled}>
                {trigger}
            </PopoverTrigger>
            <PopoverContent 
                className={cn("w-80", className)} 
                align="end"
                sideOffset={8}
            >
                <div className="space-y-4">
                    <div className="space-y-1">
                        <h4 className="font-semibold text-sm">Régénérer l'image</h4>
                        <p className="text-xs text-muted-foreground">
                            Obtenez une nouvelle version de votre rendu
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="regenerate-prompt" className="text-xs font-medium">
                            Instructions (optionnel)
                        </Label>
                        <Textarea
                            id="regenerate-prompt"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="Décrivez les modifications souhaitées..."
                            className="min-h-20 resize-none text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                        <div className="flex items-center gap-1.5">
                            <Clock className="h-3 w-3" />
                            <span>Temps restant: {remainingTime}</span>
                        </div>
                        <span>
                            {remainingRegenerations} régénération{remainingRegenerations > 1 ? "s" : ""} restante{remainingRegenerations > 1 ? "s" : ""}
                        </span>
                    </div>

                    <Button 
                        onClick={handleSubmit} 
                        className="w-full"
                        disabled={remainingRegenerations <= 0}
                    >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Régénérer
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}
