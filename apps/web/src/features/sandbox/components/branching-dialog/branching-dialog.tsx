import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTRPC } from "@/utils/trpc";
import { useCreateGeneration } from "@/hooks/use-create-generation";
import type { BranchingDialogProps } from "./types";
import { useBranchingForm } from "./use-branching-form";
import {
    StyleTabContent,
    SourceTabContent,
    AdditionalTabContent,
    PromptTabContent,
} from "./tabs";
import { DialogFooter } from "./dialog-footer";
import { GitBranchIcon, Palette, Image, Upload, MessageSquare, type LucideIcon } from "lucide-react";
import { findOptimalAspectRatio, type AspectRatioId } from "@dzrender/config/client";

// Tab configuration
type TabId = "style" | "source" | "additional" | "prompt";

interface TabConfig {
    id: TabId;
    icon: LucideIcon;
    label: string;
    heading: string;
    subheading: string;
}

const TABS_CONFIG: TabConfig[] = [
    {
        id: "style",
        icon: Palette,
        label: "Style",
        heading: "Paramètres de génération",
        subheading: "Configurez le type, la résolution et les presets visuels.",
    },
    {
        id: "source",
        icon: Image,
        label: "Source",
        heading: "Image source",
        subheading: "L'image de base pour votre nouvelle génération.",
    },
    {
        id: "additional",
        icon: Upload,
        label: "Complément",
        heading: "Image complémentaire",
        subheading: "Ajoutez une image de référence optionnelle (porte, texture, style...).",
    },
    {
        id: "prompt",
        icon: MessageSquare,
        label: "Prompt",
        heading: "Instructions supplémentaires",
        subheading: "Décrivez les modifications souhaitées.",
    },
];

export function BranchingDialog({ parentNode, projectId, trigger }: Omit<BranchingDialogProps, 'userCredits'>) {
    const [open, setOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<TabId>("style");
    const [optimalAspectRatio, setOptimalAspectRatio] = useState<AspectRatioId | null>(null);
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!parentNode.imageUrl) {
            setOptimalAspectRatio(null);
            return;
        }

        const img = new window.Image();
        img.onload = () => {
            const optimal = findOptimalAspectRatio(img.naturalWidth, img.naturalHeight);
            setOptimalAspectRatio(optimal);
        };
        img.src = parentNode.imageUrl;
    }, [parentNode.imageUrl]);

    // Fetch user credits internally
    const { data: creditsData } = useQuery(trpc.credits.getRemaining.queryOptions());
    const userCredits = creditsData?.remainingCredits ?? 0;

    const form = useBranchingForm({ parentNode });

    const createGeneration = useCreateGeneration({
        onSuccess: () => {
            toast.success("Génération lancée !");
            setOpen(false);
            queryClient.invalidateQueries({
                queryKey: trpc.projects.getById.queryKey({ id: projectId })
            });
        },
        onError: (error) => {
            toast.error(error.message);
        },
    });

    const handleSubmit = () => {
        const data = form.getSubmissionData();
        createGeneration.mutate({
            ...data,
            projectId,
            parentId: parentNode.id,
        });
    };

    // Reset form when dialog opens
    const handleOpenChange = (newOpen: boolean) => {
        setOpen(newOpen);
        if (newOpen) {
            setActiveTab("style");
        }
    };

    // Memoize tab content components to avoid re-renders
    const styleTabContent = useMemo(() => (
        <StyleTabContent
            type={form.type}
            modelId={form.modelId}
            resolution={form.resolution}
            aspectRatio={form.aspectRatio}
            presets={form.presets}
            optimalAspectRatio={optimalAspectRatio}
            onTypeChange={form.setType}
            onModelChange={form.setModelId}
            onResolutionChange={form.setResolution}
            onAspectRatioChange={form.setAspectRatio}
            onPresetToggle={form.togglePreset}
            onPresetValueChange={form.setPresetValue}
        />
    ), [form.type, form.modelId, form.resolution, form.aspectRatio, form.presets,
    form.setType, form.setModelId, form.setResolution, form.setAspectRatio,
    form.togglePreset, form.setPresetValue, optimalAspectRatio]);

    const sourceTabContent = useMemo(() => (
        <SourceTabContent
            imageUrl={parentNode.imageUrl}
            type={parentNode.type}
            resolution={parentNode.resolution}
            aspectRatio={parentNode.aspectRatio}
        />
    ), [parentNode.imageUrl, parentNode.type, parentNode.resolution, parentNode.aspectRatio]);

    const additionalTabContent = useMemo(() => (
        <AdditionalTabContent
            imageUrl={form.additionalImageUrl}
            onImageChange={form.setAdditionalImageUrl}
        />
    ), [form.additionalImageUrl, form.setAdditionalImageUrl]);

    const promptTabContent = useMemo(() => (
        <PromptTabContent
            value={form.prompt}
            onChange={form.setPrompt}
            modelId={form.modelId}
        />
    ), [form.prompt, form.setPrompt, form.modelId]);

    // Get current tab config
    const currentTab = TABS_CONFIG.find(t => t.id === activeTab) || TABS_CONFIG[0];

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                {trigger ?? (
                    <Button size="sm">
                        <GitBranchIcon className="h-4 w-4 mr-2" />
                        Créer une variante
                    </Button>
                )}
            </DialogTrigger>
            <DialogContent className="max-w-3xl min-w-[50vw] h-[70vh] flex flex-col p-0">
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabId)} className="flex flex-col flex-1 min-h-0">
                    {/* Header avec tabs - fixé en haut */}
                    <div className="shrink-0 border-b">
                        <TabsList className="w-full justify-start rounded-none border-b-0 bg-transparent p-4 h-auto">
                            {TABS_CONFIG.map((tab) => (
                                <TabsTrigger
                                    key={tab.id}
                                    value={tab.id}
                                    className="data-[state=active]:bg-muted"
                                >
                                    <tab.icon className="h-4 w-4 mr-2" />
                                    {tab.label}
                                </TabsTrigger>
                            ))}
                        </TabsList>
                    </div>

                    {/* Tab heading */}
                    <DialogHeader className="px-6 py-4 shrink-0">
                        <DialogTitle>{currentTab.heading}</DialogTitle>
                        <DialogDescription>{currentTab.subheading}</DialogDescription>
                    </DialogHeader>

                    {/* Contenu scrollable au milieu */}
                    <div className="flex-1 overflow-y-auto px-6 pb-4">
                        <TabsContent value="style" className="mt-0">
                            {styleTabContent}
                        </TabsContent>
                        <TabsContent value="source" className="mt-0">
                            {sourceTabContent}
                        </TabsContent>
                        <TabsContent value="additional" className="mt-0">
                            {additionalTabContent}
                        </TabsContent>
                        <TabsContent value="prompt" className="mt-0">
                            {promptTabContent}
                        </TabsContent>
                    </div>
                </Tabs>

                {/* Footer fixé en bas */}
                <DialogFooter
                    cost={form.cost}
                    userCredits={userCredits}
                    isSubmitting={createGeneration.isPending}
                    onSubmit={handleSubmit}
                />
            </DialogContent>
        </Dialog>
    );
}

// Backward compatibility alias
export const GenerationDialog = BranchingDialog;
