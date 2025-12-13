import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
        <div className="space-y-2 w-full">
            <Label>Type de génération</Label>
            <Select value={value} onValueChange={(v) => onChange(v as GenerationType)}>
                <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un type" />
                </SelectTrigger>
                <SelectContent>
                    {SELECTABLE_TYPES.map(([id, label]) => (
                        <SelectItem key={id} value={id}>
                            {label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

interface ResolutionSelectorProps {
    value: Resolution;
    onChange: (value: Resolution) => void;
}

export function ResolutionSelector({ value, onChange }: ResolutionSelectorProps) {
    return (
        <div className="space-y-2 w-full">
            <Label>Résolution</Label>
            <Select value={value} onValueChange={(v) => onChange(v as Resolution)}>
                <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une résolution" />
                </SelectTrigger>
                <SelectContent>
                    {Object.entries(RESOLUTION_LABELS).map(([id, label]) => (
                        <SelectItem key={id} value={id}>
                            <span className="flex items-center gap-2">
                                {label}
                                {id === RESOLUTIONS["4K"] && (
                                    <span className="text-xs opacity-70">+1 crédit</span>
                                )}
                            </span>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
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
        <div className="space-y-2 w-full">
            <Label>Format</Label>
            <Select value={value} onValueChange={(v) => onChange(v as AspectRatio)}>
                <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un format" />
                </SelectTrigger>
                <SelectContent>
                    {ASPECT_RATIO_OPTIONS.map(({ id, label }) => (
                        <SelectItem key={id} value={id}>
                            {label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
