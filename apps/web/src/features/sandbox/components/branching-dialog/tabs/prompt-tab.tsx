import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getModelPromptCost, getModelCharsPerCredit, type AIModelId } from "@dzrender/config/client";
import type { ChangeEvent } from "react";

export interface PromptTabContentProps {
    value: string;
    onChange: (value: string) => void;
    modelId: AIModelId;
}

export function PromptTabContent({ value, onChange, modelId }: PromptTabContentProps) {
    const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value);
    };

    const promptCost = getModelPromptCost(modelId, value.length);
    const charsPerCredit = getModelCharsPerCredit(modelId);

    return (
        <div className="flex flex-col gap-4 w-full min-w-[400px]">
            <div className="flex flex-col gap-2 flex-1">
                <Label>Prompt</Label>
                <Textarea
                    placeholder="Décrivez le style, les matériaux, l'ambiance souhaitée... (optionnel si vous utilisez les presets)"
                    value={value}
                    onChange={handleChange}
                    className="min-h-[200px] w-full resize-none"
                />
            </div>
            <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                    {value.length} caractères
                    {charsPerCredit && (
                        <span className="ml-1">
                            (+1 crédit / {charsPerCredit} car.)
                        </span>
                    )}
                </span>
                {promptCost > 0 && (
                    <span className="text-muted-foreground">
                        +{promptCost} crédit{promptCost > 1 ? "s" : ""} pour le prompt
                    </span>
                )}
            </div>
        </div>
    );
}
