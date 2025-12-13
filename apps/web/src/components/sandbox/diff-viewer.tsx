import { useState, useEffect } from "react";
import { ReactCompareSlider, ReactCompareSliderImage } from "react-compare-slider";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Maximize2  } from "lucide-react";

interface DiffViewerProps {
    selectedNodeIds: string[];
    nodes: any[];
}

export function DiffViewer({ selectedNodeIds, nodes }: DiffViewerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [images, setImages] = useState<{ left: string; right: string } | null>(null);

    useEffect(() => {
        if (selectedNodeIds.length === 2) {
            const node1 = nodes.find((n) => n.id === selectedNodeIds[0]);
            const node2 = nodes.find((n) => n.id === selectedNodeIds[1]);

            if (node1?.data?.imageUrl && node2?.data?.imageUrl) {
                setImages({
                    left: node1.data.imageUrl,
                    right: node2.data.imageUrl,
                });
            } else {
                setImages(null);
            }
        } else {
            setImages(null);
        }
    }, [selectedNodeIds, nodes]);

    if (!images) return null;

    return (
        <>
            <div className="bg-background/80 backdrop-blur border rounded-full px-4 py-2 shadow-lg animate-in slide-in-from-bottom-4 fade-in">
                <Button
                    onClick={() => setIsOpen(true)}
                    className="gap-2 rounded-full"
                    size="sm"
                >
                    <Maximize2 className="h-4 w-4" />
                    Comparer (2)
                </Button>
            </div>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="max-w-[90vw] h-[80vh] p-0 gap-0 bg-black border-neutral-800">
                    <DialogHeader className="absolute top-4 left-4 z-10">
                        <DialogTitle className="text-white drop-shadow-md">Comparaison</DialogTitle>
                    </DialogHeader>

                    <div className="h-full w-full flex items-center justify-center p-4">
                        <div className="relative w-full h-full max-h-full rounded-lg overflow-hidden border border-neutral-800">
                            <ReactCompareSlider
                                itemOne={
                                    <ReactCompareSliderImage
                                        src={images.left}
                                        alt="Image 1"
                                        className="object-contain w-full h-full bg-neutral-900"
                                    />
                                }
                                itemTwo={
                                    <ReactCompareSliderImage
                                        src={images.right}
                                        alt="Image 2"
                                        className="object-contain w-full h-full bg-neutral-900"
                                    />
                                }
                                className="w-full h-full"
                            />

                            {/* Labels */}
                            <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur px-2 py-1 rounded text-xs text-white pointer-events-none">
                                A
                            </div>
                            <div className="absolute bottom-4 right-4 bg-black/50 backdrop-blur px-2 py-1 rounded text-xs text-white pointer-events-none">
                                B
                            </div>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
