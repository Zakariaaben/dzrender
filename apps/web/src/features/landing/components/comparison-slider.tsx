import { useState, useRef, useEffect, useCallback } from 'react';
import { GripVertical } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ComparisonSliderProps {
    beforeImage: string;
    afterImage: string;
    beforeLabel?: string;
    afterLabel?: string;
    aspectRatio?: string;
    className?: string;
    showLabels?: boolean;
}

export function ComparisonSlider({
    beforeImage,
    afterImage,
    beforeLabel = "Avant",
    afterLabel = "Après",
    aspectRatio = "16/10",
    className,
    showLabels = true,
}: ComparisonSliderProps) {
    const [isDragging, setIsDragging] = useState(false);
    const [position, setPosition] = useState(50);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMove = useCallback((clientX: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = clientX - rect.left;
        const newPosition = Math.min(Math.max((x / rect.width) * 100, 0), 100);
        setPosition(newPosition);
    }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isDragging) return;
        handleMove(e.clientX);
    }, [isDragging, handleMove]);

    const handleTouchMove = useCallback((e: TouchEvent) => {
        if (!isDragging) return;
        handleMove(e.touches[0].clientX);
    }, [isDragging, handleMove]);

    const handleEnd = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        setIsDragging(true);
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        handleMove(clientX);
    }, [handleMove]);

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleEnd);
            window.addEventListener('touchmove', handleTouchMove);
            window.addEventListener('touchend', handleEnd);
        }
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleEnd);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleEnd);
        };
    }, [isDragging, handleMouseMove, handleTouchMove, handleEnd]);

    return (
        <div 
            className={cn("relative w-full bg-card overflow-hidden select-none rounded-lg", className)} 
            style={aspectRatio ? { aspectRatio } : undefined}
        >
            {/* Checkered background for transparent PNGs */}
            <div 
                className="absolute inset-0" 
                style={{
                    backgroundImage: `
                        linear-gradient(45deg, #e5e5e5 25%, transparent 25%), 
                        linear-gradient(-45deg, #e5e5e5 25%, transparent 25%), 
                        linear-gradient(45deg, transparent 75%, #e5e5e5 75%), 
                        linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)
                    `,
                    backgroundSize: '20px 20px',
                    backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                }}
            />
            <div
                ref={containerRef}
                className="relative w-full h-full cursor-ew-resize"
                onMouseDown={handleStart}
                onTouchStart={handleStart}
            >
                <img
                    src={afterImage}
                    alt={afterLabel}
                    className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                    draggable={false}
                />
                {showLabels && (
                    <Badge variant="secondary" className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white border-white/10 z-10">
                        {afterLabel}
                    </Badge>
                )}

                <div
                    className="absolute inset-0 w-full h-full"
                    style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                >
                    <img
                        src={beforeImage}
                        alt={beforeLabel}
                        className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                        draggable={false}
                    />
                    {showLabels && (
                        <Badge variant="secondary" className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white border-white/10">
                            {beforeLabel}
                        </Badge>
                    )}
                </div>

                <div
                    className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-20 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                    style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
                >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-black">
                        <GripVertical size={20} />
                    </div>
                </div>
            </div>
        </div>
    );
}
