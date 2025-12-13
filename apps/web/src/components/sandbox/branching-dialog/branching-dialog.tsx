import React, { useMemo } from "react";
import { Button, Modal, Tabs } from "@heroui/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTRPC } from "@/utils/trpc";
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

// Tab configuration
type TabId = "style" | "source" | "additional" | "prompt";

interface TabConfig {
    id: TabId;
    icon: LucideIcon;
    label:string;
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

export function BranchingDialog({ parentNode, projectId }: Omit<BranchingDialogProps, 'userCredits'>) {
    const trpc = useTRPC();
    const queryClient = useQueryClient();

    // Fetch user credits internally
    const { data: creditsData } = useQuery(trpc.credits.getRemaining.queryOptions());
    const userCredits = creditsData?.remainingCredits ?? 0;

    const form = useBranchingForm({ parentNode });

    const createGeneration = useMutation({
        ...trpc.generations.create.mutationOptions(),
        onSuccess: () => {
            toast.success("Génération lancée !");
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

    // Memoize tab content components to avoid re-renders
    const styleTabContent = useMemo(() => (
        <StyleTabContent
            type={form.type}
            resolution={form.resolution}
            aspectRatio={form.aspectRatio}
            presets={form.presets}
            onTypeChange={form.setType}
            onResolutionChange={form.setResolution}
            onAspectRatioChange={form.setAspectRatio}
            onPresetToggle={form.togglePreset}
            onPresetValueChange={form.setPresetValue}
        />
    ), [form.type, form.resolution, form.aspectRatio, form.presets,
         form.setType, form.setResolution, form.setAspectRatio,
          form.togglePreset, form.setPresetValue]);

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
        />
    ), [form.prompt, form.setPrompt]);

    // Render tab body based on tab id
    const tabBodyMap: Record<TabId, React.ReactNode> = {
        "style": styleTabContent,
        "source": sourceTabContent,
        "additional": additionalTabContent,
        "prompt": promptTabContent,
    };

    return (
        <Modal >
            <Modal.Trigger>
                <Button size="sm">
                    <GitBranchIcon className="h-4 w-4" />
                    Créer une variante
                </Button>
            </Modal.Trigger>
        <Modal.Container variant="blur">
                <Modal.Dialog className="w-fit h-[70vh] flex flex-col">
                    <Tabs defaultSelectedKey="style" className="flex flex-col flex-1 min-h-0">
                        {/* Header avec tabs - fixé en haut */}
                        <Modal.Header className="shrink-0">
                            <Tabs.ListContainer className="px-4 pt-4">
                                <Tabs.List>
                                    {TABS_CONFIG.map((tab) => (
                                        <Tabs.Tab key={tab.id} id={tab.id}>
                                            <tab.icon className="h-4 w-4 mr-2" />
                                            {tab.label}
                                            <Tabs.Indicator />
                                        </Tabs.Tab>
                                    ))}
                                </Tabs.List>
                            </Tabs.ListContainer>
                        </Modal.Header>

                        {/* Contenu scrollable au milieu */}
                        {TABS_CONFIG.map((tab) => (
                            <Tabs.Panel key={tab.id} id={tab.id} className="flex-1 min-h-0 flex flex-col">
                                <div className="px-6 py-4 shrink-0">
                                    <Modal.Heading>{tab.heading}</Modal.Heading>
                                    <p className="text-sm text-muted-foreground">
                                        {tab.subheading}
                                    </p>
                                </div>
                                <div className="flex-1 overflow-y-auto px-6 pb-4">
                                    {tabBodyMap[tab.id]}
                                </div>
                            </Tabs.Panel>
                        ))}
                    </Tabs>

                    {/* Footer fixé en bas */}
                    <DialogFooter
                        cost={form.cost}
                        userCredits={userCredits}
                        isSubmitting={createGeneration.isPending}
                        onSubmit={handleSubmit}
                    />
                </Modal.Dialog>
            </Modal.Container>
        </Modal>
    );
}

// Backward compatibility alias
export const GenerationDialog = BranchingDialog;
