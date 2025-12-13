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
    PRESET_CATEGORY_LABELS,
    PRESET_OPTIONS,
    type PresetCategory,
} from "@dzrender/api/constants/presets";
import type { PresetState } from "./types";

interface PresetRowProps {
    category: PresetCategory;
    label: string;
    isEnabled: boolean;
    value: string;
    onToggle: (enabled: boolean) => void;
    onValueChange: (value: string) => void;
}

function PresetRow({
    category,
    label,
    isEnabled,
    value,
    onToggle,
    onValueChange,
}: PresetRowProps) {
    const options = PRESET_OPTIONS[category];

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
                            <SelectItem key={option.value} value={option.value}>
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
    onToggle: (category: PresetCategory, enabled: boolean) => void;
    onValueChange: (category: PresetCategory, value: string) => void;
}

export function PresetsSection({ presets, onToggle, onValueChange }: PresetsSectionProps) {
    const categories = Object.entries(PRESET_CATEGORY_LABELS) as [PresetCategory, string][];

    return (
        <div className="space-y-4">
            <Label>Presets visuels</Label>
            {categories.map(([category, label]) => (
                <PresetRow
                    key={category}
                    category={category}
                    label={label}
                    isEnabled={presets[category]?.enabled || false}
                    value={presets[category]?.value || ""}
                    onToggle={(enabled) => onToggle(category, enabled)}
                    onValueChange={(value) => onValueChange(category, value)}
                />
            ))}
        </div>
    );
}
