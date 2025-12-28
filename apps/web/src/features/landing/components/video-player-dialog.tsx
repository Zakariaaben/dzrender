import { useState, type FC } from 'react';
import ReactPlayer from 'react-player';
import {
    Dialog,
    DialogContent,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface VideoPlayerDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    videoUrl: string;
}

export const VideoPlayerDialog: FC<VideoPlayerDialogProps> = ({
    open,
    onOpenChange,
    videoUrl,
}) => {
    const [isReady, setIsReady] = useState(false);

    const handleOpenChange = (newOpen: boolean) => {
        if (!newOpen) {
            setIsReady(false);
        }
        onOpenChange(newOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                className="sm:max-w-4xl p-0 overflow-hidden bg-black border-none"
                showCloseButton={true}
            >
                <div className="relative w-full aspect-video">
                    {!isReady && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black">
                            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}

                    <ReactPlayer
                        src={videoUrl}
                        width="100%"
                        height="100%"
                        playing={open}
                        controls
                        onReady={() => setIsReady(true)}
                        className={cn(
                            "transition-opacity duration-300",
                            isReady ? "opacity-100" : "opacity-0"
                        )}

                    />
                </div>
            </DialogContent>
        </Dialog>
    );
};
