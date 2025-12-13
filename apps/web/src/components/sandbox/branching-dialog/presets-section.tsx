import { Switch, Select, Label, ListBox } from "@heroui/react";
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
            <Switch
                isSelected={isEnabled}
                onChange={onToggle}
            >
                <Switch.Control>
                    <Switch.Thumb />
                </Switch.Control>
                <Label className="min-w-[140px]">{label}</Label>
            </Switch>

            {isEnabled && (
                <Select
                    className="flex-1"
                    placeholder="Sélectionner..."
                    selectedKey={value}
                    onSelectionChange={(key) => onValueChange(key as string)}
                >
                    <Select.Trigger>
                        <Select.Value />
                        <Select.Indicator />
                    </Select.Trigger>
                    <Select.Popover>
                        <ListBox>
                            {options.map((option) => (
                                <ListBox.Item
                                    key={option.value}
                                    id={option.value}
                                    textValue={option.label}
                                >
                                    {option.label}
                                    <ListBox.ItemIndicator />
                                </ListBox.Item>
                            ))}
                        </ListBox>
                    </Select.Popover>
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
