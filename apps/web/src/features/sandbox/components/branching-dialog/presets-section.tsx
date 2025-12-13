import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    getEnabledPresetCategories,
    getPresetOptions,
    type PresetCategoryId,
} from "@dzrender/config/client";
import type { PresetState } from "./types";

interface PresetRowProps {
    categoryId: PresetCategoryId;
    label: string;
    isEnabled: boolean;
    value: string;
    onToggle: (enabled: boolean) => void;
    onValueChange: (value: string) => void;
}

function PresetRow({
    categoryId,
    label,
    isEnabled,
    value,
    onToggle,
    onValueChange,
}: PresetRowProps) {
    const options = getPresetOptions(categoryId);

    return (
        <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 min-w-[180px]">
                <Switch
                    checked={isEnabled}
                    onCheckedChange={onToggle}
                />
                <Label className="cursor-pointer">{label}</Label>
            </div>

            {isEnabled && (
                <Select value={value} onValueChange={onValueChange}>
                    <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Sélectionner..." />
                    </SelectTrigger>
                    <SelectContent>
                        {options.map((option) => (
                            <SelectItem key={option.id} value={option.id}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </div>
    );
}

interface PresetsSectionProps {
    presets: PresetState;
    onToggle: (category: PresetCategoryId, enabled: boolean) => void;
    onValueChange: (category: PresetCategoryId, value: string) => void;
}

export function PresetsSection({ presets, onToggle, onValueChange }: PresetsSectionProps) {
    const categories = getEnabledPresetCategories();

    return (
        <div className="space-y-4">
            <Label>Presets visuels</Label>
            {categories.map((category) => (
                <PresetRow
                    key={category.id}
                    categoryId={category.id as PresetCategoryId}
                    label={category.label}
                    isEnabled={presets[category.id as PresetCategoryId]?.enabled || false}
                    value={presets[category.id as PresetCategoryId]?.value || ""}
                    onToggle={(enabled) => onToggle(category.id as PresetCategoryId, enabled)}
                    onValueChange={(value) => onValueChange(category.id as PresetCategoryId, value)}
                />
            ))}
        </div>
    );
}
