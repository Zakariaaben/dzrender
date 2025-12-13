import { useState, useRef, useEffect } from 'react';
import { GripVertical } from 'lucide-react';
import { Badge } from "@/components/ui/badge";

interface ComparisonSliderProps {
    beforeImage: string;
    afterImage: string;
    beforeLabel?: string;
    afterLabel?: string;
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({
    beforeImage,
    afterImage,
    beforeLabel = "Entrée",
    afterLabel = "Sortie"
}) => {
    const [isResizing, setIsResizing] = useState(false);
    const [position, setPosition] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseDown = () => setIsResizing(true);
    const handleMouseUp = () => setIsResizing(false);

    const handleMouseMove = (e: React.MouseEvent | MouseEvent) => {
        if (!isResizing || !containerRef.current) return;

        const rect = containerRef.current.getBoundingClientRect();
        const x = ((e as unknown as MouseEvent).clientX - rect.left);
        const width = rect.width;
        const newPosition = Math.min(Math.max((x / width) * 100, 0), 100);

        setPosition(newPosition);
    };

    useEffect(() => {
        if (isResizing) {
            window.addEventListener('mousemove', handleMouseMove as any);
            window.addEventListener('mouseup', handleMouseUp);
        } else {
            window.removeEventListener('mousemove', handleMouseMove as any);
            window.removeEventListener('mouseup', handleMouseUp);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove as any);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isResizing]);

    return (
        <div className="relative w-full bg-card overflow-hidden select-none group" style={{ aspectRatio: '16/10' }}>
            <div
                ref={containerRef}
                className="relative w-full h-full cursor-col-resize"
                onMouseDown={handleMouseDown}
            >
                {/* After Image (Background) */}
                <div className="absolute inset-0 w-full h-full">
                    <img
                        src={afterImage}
                        alt="After"
                        className="w-full h-full object-cover pointer-events-none"
                    />
                    <Badge variant="secondary" className="absolute bottom-4 right-4">
                        {afterLabel}
                    </Badge>
                </div>

                {/* Before Image (Foreground, clipped) */}
                <div
                    className="absolute inset-0 h-full overflow-hidden"
                    style={{ width: `${position}%` }}
                >
                    <img
                        src={beforeImage}
                        alt="Before"
                        className="absolute top-0 left-0 h-full w-full max-w-none object-cover pointer-events-none"
                        style={{ width: containerRef.current?.clientWidth ? `${containerRef.current.clientWidth}px` : '100%' }}
                    />
                    <Badge variant="secondary" className="absolute bottom-4 left-4">
                        {beforeLabel}
                    </Badge>
                    {/* Overlay to darken sketch slightly for contrast if needed */}
                    <div className="absolute inset-0 bg-primary/5 pointer-events-none mix-blend-overlay"></div>
                </div>

                {/* Divider Line */}
                <div
                    className="absolute top-0 bottom-0 w-px bg-foreground/50 cursor-col-resize z-10"
                    style={{ left: `${position}%` }}
                >
                    {/* Handle */}
                    <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-12 bg-card/80 backdrop-blur-md border rounded-md flex items-center justify-center shadow-lg">
                        <GripVertical size={16} className="text-foreground" />
                    </div>
                </div>
            </div>
        </div>
    );
};
