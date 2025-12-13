import { Select, Label, ListBox } from "@heroui/react";
import {
    GENERATION_TYPES,
    GENERATION_TYPE_LABELS,
    RESOLUTIONS,
    RESOLUTION_LABELS,
    ASPECT_RATIOS,
    type GenerationType,
    type Resolution,
    type AspectRatio,
} from "@dzrender/api/constants/generations";

// Filter out SOURCE_IMAGE from selectable types
const SELECTABLE_TYPES = Object.entries(GENERATION_TYPE_LABELS)
    .filter(([key]) => key !== GENERATION_TYPES.SOURCE_IMAGE) as [GenerationType, string][];

interface TypeSelectorProps {
    value: GenerationType;
    onChange: (value: GenerationType) => void;
}

export function TypeSelector({ value, onChange }: TypeSelectorProps) {
    return (
        <Select
            className="w-full"
            placeholder="Sélectionner un type"
            value={value}
                        onChange={(key) => onChange(key as GenerationType)}
        >
            <Label>Type de génération</Label>
            <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
                <ListBox>
                    {SELECTABLE_TYPES.map(([id, label]) => (
                        <ListBox.Item key={id} id={id} textValue={label}>
                            {label}
                            <ListBox.ItemIndicator />
                        </ListBox.Item>
                    ))}
                </ListBox>
            </Select.Popover>
        </Select>
    );
}

interface ResolutionSelectorProps {
    value: Resolution;
    onChange: (value: Resolution) => void;
}

export function ResolutionSelector({ value, onChange }: ResolutionSelectorProps) {
    return (
        <Select
            className="w-full"
            placeholder="Sélectionner une résolution"
            selectedKey={value}
            onSelectionChange={(key) => onChange(key as Resolution)}
        >
            <Label>Résolution</Label>
            <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
                <ListBox>
                    {Object.entries(RESOLUTION_LABELS).map(([id, label]) => (
                        <ListBox.Item key={id} id={id} textValue={label}>
                            <span className="flex items-center gap-2">
                                {label}
                                {id === RESOLUTIONS["4K"] && (
                                    <span className="text-xs opacity-70">+1 crédit</span>
                                )}
                            </span>
                            <ListBox.ItemIndicator />
                        </ListBox.Item>
                    ))}
                </ListBox>
            </Select.Popover>
        </Select>
    );
}

const ASPECT_RATIO_OPTIONS: { id: AspectRatio; label: string }[] = [
    { id: ASPECT_RATIOS.LANDSCAPE, label: "Paysage (16:9)" },
    { id: ASPECT_RATIOS.STANDARD, label: "Standard (4:3)" },
    { id: ASPECT_RATIOS.SQUARE, label: "Carré (1:1)" },
    { id: ASPECT_RATIOS.PORTRAIT, label: "Portrait (9:16)" },
];

interface AspectRatioSelectorProps {
    value: AspectRatio;
    onChange: (value: AspectRatio) => void;
}

export function AspectRatioSelector({ value, onChange }: AspectRatioSelectorProps) {
    return (
        <Select
            className="w-full"
            placeholder="Sélectionner un format"
            selectedKey={value}
            onSelectionChange={(key) => onChange(key as AspectRatio)}
        >
            <Label>Format</Label>
            <Select.Trigger>
                <Select.Value />
                <Select.Indicator />
            </Select.Trigger>
            <Select.Popover>
                <ListBox>
                    {ASPECT_RATIO_OPTIONS.map(({ id, label }) => (
                        <ListBox.Item key={id} id={id} textValue={label}>
                            {label}
                            <ListBox.ItemIndicator />
                        </ListBox.Item>
                    ))}
                </ListBox>
            </Select.Popover>
        </Select>
    );
}
