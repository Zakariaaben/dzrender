import { Button } from "@/components/ui/button";
import { DialogFooter as ShadcnDialogFooter, DialogClose } from "@/components/ui/dialog";
import { Sparkles, Loader2 } from "lucide-react";

interface DialogFooterProps {
    cost: number;
    userCredits: number;
    isSubmitting: boolean;
    onSubmit: () => void;
}

export function DialogFooter({ cost, userCredits, isSubmitting, onSubmit }: DialogFooterProps) {
    const hasEnoughCredits = userCredits >= cost;

    return (
        <ShadcnDialogFooter className="shrink-0 flex items-center justify-between border-t pt-4 px-6 pb-4">
            <div className="flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1">
                    <Sparkles className="h-4 w-4" />
                    Coût: <strong>{cost}</strong> crédit{cost > 1 ? "s" : ""}
                </span>
                <span className="text-muted-foreground">
                    Solde: {userCredits} crédits
                </span>
            </div>
            <div className="flex gap-2">
                <DialogClose asChild>
                    <Button variant="outline">
                        Annuler
                    </Button>
                </DialogClose>

                <Button
                    onClick={onSubmit}
                    disabled={!hasEnoughCredits || isSubmitting}
                >
                    {isSubmitting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                        <Sparkles className="h-4 w-4 mr-2" />
                    )}
                    Générer
                </Button>
            </div>
        </ShadcnDialogFooter>
    );
}
