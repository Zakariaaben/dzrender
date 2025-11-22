import { useState, useRef, useEffect } from "react";
import { MoveHorizontal } from "lucide-react";

export function Showcase() {
    const [sliderPosition, setSliderPosition] = useState(50);
    const [isDragging, setIsDragging] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMove = (event: React.MouseEvent | React.TouchEvent) => {
        if (!isDragging || !containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const clientX = 'touches' in event ? event.touches[0].clientX : event.clientX;

        const position = ((clientX - containerRect.left) / containerRect.width) * 100;
        setSliderPosition(Math.min(Math.max(position, 0), 100));
    };

    const handleMouseDown = () => setIsDragging(true);
    const handleMouseUp = () => setIsDragging(false);

    useEffect(() => {
        const handleGlobalMouseUp = () => setIsDragging(false);
        window.addEventListener('mouseup', handleGlobalMouseUp);
        window.addEventListener('touchend', handleGlobalMouseUp);
        return () => {
            window.removeEventListener('mouseup', handleGlobalMouseUp);
            window.removeEventListener('touchend', handleGlobalMouseUp);
        };
    }, []);

    return (
        <section className="py-24 sm:py-32 bg-secondary/5 border-y border-border/50">
            <div className="container mx-auto px-4">
                <div className="text-center mb-16 space-y-4">
                    <h2 className="text-3xl font-medium tracking-tight sm:text-5xl">From Sketch to Reality</h2>
                    <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                        Drag the slider to see how Archimagine transforms basic 2D plans into detailed 3D environments.
                    </p>
                </div>

                <div className="relative mx-auto max-w-5xl rounded-2xl border border-border bg-background p-2 shadow-2xl">
                    <div
                        ref={containerRef}
                        className="relative w-full aspect-video rounded-xl overflow-hidden cursor-ew-resize select-none"
                        onMouseMove={handleMove}
                        onTouchMove={handleMove}
                        onMouseDown={handleMouseDown}
                        onTouchStart={handleMouseDown}
                    >
                        {/* After Image (Background) */}
                        <img
                            src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2053&auto=format&fit=crop"
                            alt="Modern Interior AI Render"
                            className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-sm font-medium z-20 border border-white/10">
                            AI Render
                        </div>

                        {/* Before Image (Foreground, clipped) */}
                        <div
                            className="absolute inset-0 w-full h-full overflow-hidden bg-white"
                            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                        >
                            <img
                                src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?q=80&w=2831&auto=format&fit=crop"
                                alt="Architectural Plan"
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                            <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-4 py-1.5 rounded-full text-sm font-medium z-20 border border-white/10">
                                2D Plan
                            </div>
                        </div>

                        {/* Slider Handle */}
                        <div
                            className="absolute top-0 bottom-0 w-1 bg-white cursor-ew-resize z-30 shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                            style={{ left: `${sliderPosition}%` }}
                        >
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center text-black transition-transform hover:scale-110">
                                <MoveHorizontal className="w-5 h-5" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
