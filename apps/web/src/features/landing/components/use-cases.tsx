import { useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react"
import { ComparisonSlider } from "./comparison-slider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { USE_CASES } from "@dzrender/config"
import {
    getGenerationTypeById,
    PRESETS_CLIENT,
    type GenerationTypeId,
    type PresetCategoryId,
} from "@dzrender/config/client"

const PRESET_LABELS: Record<PresetCategoryId, string> = {
    style: "Style",
    lighting: "Éclairage",
    season: "Saison",
    weather: "Météo",
    material: "Matériau",
}

function getPresetLabel(categoryId: PresetCategoryId, optionId: string): string | null {
    const category = PRESETS_CLIENT[categoryId]
    if (!category) return null
    const option = category.options[optionId]
    return option?.label ?? null
}

export function UseCases() {
    const [activeIndex, setActiveIndex] = useState(0)
    const [direction, setDirection] = useState(0)

    const activeUseCase = USE_CASES[activeIndex]
    const generationType = getGenerationTypeById(activeUseCase.generationType as GenerationTypeId)

    const handlePrevious = useCallback(() => {
        setDirection(-1)
        setActiveIndex((prev) => (prev === 0 ? USE_CASES.length - 1 : prev - 1))
    }, [])

    const handleNext = useCallback(() => {
        setDirection(1)
        setActiveIndex((prev) => (prev === USE_CASES.length - 1 ? 0 : prev + 1))
    }, [])

    const handleThumbnailClick = useCallback((index: number) => {
        setDirection(index > activeIndex ? 1 : -1)
        setActiveIndex(index)
    }, [activeIndex])

    const presetEntries = Object.entries(activeUseCase.presets) as Array<[PresetCategoryId, string]>

    return (
        <section className="py-24 sm:py-32 bg-background relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

            <div className="container mx-auto px-4 relative z-10">
                <div className="text-center mb-16 space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        viewport={{ once: true }}
                    >
                        <Badge variant="outline" className="mb-6">
                            <Sparkles className="w-3 h-3 mr-2" />
                            Nos Réalisations
                        </Badge>
                    </motion.div>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        viewport={{ once: true }}
                        className="text-3xl font-medium tracking-tight sm:text-5xl"
                    >
                        Cas d'utilisation
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        viewport={{ once: true }}
                        className="text-lg text-muted-foreground max-w-2xl mx-auto"
                    >
                        Découvrez comment DzRender transforme différents types de projets architecturaux en visualisations saisissantes.
                    </motion.p>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    viewport={{ once: true }}
                    className="max-w-6xl mx-auto"
                >
                    <div className="grid lg:grid-cols-[1fr_340px] gap-8">
                        <div className="relative">
                            <div className="absolute -inset-3 bg-gradient-to-b from-primary/10 via-primary/5 to-transparent blur-2xl pointer-events-none" />

                            <div className="relative bg-card border shadow-2xl overflow-hidden">
                                <div className="h-12 bg-muted/50 border-b flex items-center px-4 justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="flex gap-1.5">
                                            <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                            <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                            <div className="w-3 h-3 rounded-full bg-muted-foreground/20" />
                                        </div>
                                        <div className="h-4 w-px bg-border" />
                                        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">
                                            {activeUseCase.id}.dzr
                                        </span>
                                    </div>
                                    <Badge variant="secondary" className="text-[10px]">
                                        {generationType.label}
                                    </Badge>
                                </div>

                                <div className="relative aspect-[16/10] overflow-hidden">
                                    <ComparisonSlider
                                        key={activeUseCase.id}
                                        beforeImage={activeUseCase.beforeImage}
                                        afterImage={activeUseCase.afterImage}
                                        beforeLabel="Avant"
                                        afterLabel="Après"
                                        aspectRatio="16/10"
                                    />
                                </div>

                                <div className="h-10 bg-muted/50 border-t flex items-center px-4 justify-between">
                                    <div className="flex items-center gap-4">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={handlePrevious}
                                        >
                                            <ChevronLeft className="w-4 h-4" />
                                        </Button>
                                        <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                                            {String(activeIndex + 1).padStart(2, "0")} / {String(USE_CASES.length).padStart(2, "0")}
                                        </span>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={handleNext}
                                        >
                                            <ChevronRight className="w-4 h-4" />
                                        </Button>
                                    </div>
                                    <div className="flex gap-1.5">
                                        {USE_CASES.map((_: typeof USE_CASES[number], idx: number) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleThumbnailClick(idx)}
                                                className={cn(
                                                    "w-6 h-1 transition-all duration-300",
                                                    idx === activeIndex
                                                        ? "bg-primary"
                                                        : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                                                )}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col gap-6">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeUseCase.id}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className="space-y-6"
                                >
                                    <div className="space-y-3">
                                        <h3 className="text-2xl font-semibold tracking-tight">
                                            {activeUseCase.title}
                                        </h3>
                                        <p className="text-muted-foreground leading-relaxed">
                                            {activeUseCase.description}
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                            Type de génération
                                        </span>
                                        <div className="flex flex-wrap gap-2">
                                            <Badge variant="outline" className="gap-1.5">
                                                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                {generationType.label}
                                            </Badge>
                                        </div>
                                    </div>

                                    {presetEntries.length > 0 && (
                                        <div className="space-y-3">
                                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                                Paramètres utilisés
                                            </span>
                                            <div className="flex flex-wrap gap-2">
                                                {presetEntries.map(([category, optionId]) => {
                                                    const label = getPresetLabel(category, optionId)
                                                    if (!label) return null
                                                    return (
                                                        <Badge
                                                            key={category}
                                                            variant="secondary"
                                                            className="text-xs"
                                                        >
                                                            {PRESET_LABELS[category]}: {label}
                                                        </Badge>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            </AnimatePresence>

                            <div className="mt-auto pt-6 border-t border-border/50">
                                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 block">
                                    Projets similaires
                                </span>
                                <div className="grid grid-cols-4 gap-2">
                                    {USE_CASES.map((useCase: typeof USE_CASES[number], idx: number) => (
                                        <button
                                            key={useCase.id}
                                            onClick={() => handleThumbnailClick(idx)}
                                            className={cn(
                                                "relative aspect-square overflow-hidden transition-all duration-300 group",
                                                idx === activeIndex
                                                    ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
                                                    : "opacity-60 hover:opacity-100"
                                            )}
                                        >
                                            <img
                                                src={useCase.afterImage}
                                                alt={useCase.title}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                            <div className={cn(
                                                "absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity duration-300",
                                                idx !== activeIndex && "group-hover:opacity-100"
                                            )} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}
