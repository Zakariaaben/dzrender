import { Button, Modal } from "@heroui/react";
import { Sparkles } from "lucide-react";

interface DialogFooterProps {
    cost: number;
    userCredits: number;
    isSubmitting: boolean;
    onSubmit: () => void;
}

export function DialogFooter({ cost, userCredits, isSubmitting, onSubmit }: DialogFooterProps) {
    const hasEnoughCredits = userCredits >= cost;

    return (
        <Modal.Footer className="shrink-0 flex items-center justify-between border-t pt-4">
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
                <Button variant="danger-soft">
                    Annuler
                </Button>
               
                <Button
                    onPress={onSubmit}
                    isDisabled={!hasEnoughCredits || isSubmitting}
                    isPending={isSubmitting}
                >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Générer
                </Button>
            </div>
        </Modal.Footer>
    );
}
