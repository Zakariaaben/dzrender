import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpirationWarningProps {
    expiresAt: Date | string | null;
    className?: string;
}

export function ExpirationWarning({ expiresAt, className }: ExpirationWarningProps) {
    if (!expiresAt) return null;

    const expirationDate = new Date(expiresAt);
    const now = new Date();
    
    if (expirationDate.getTime() < now.getTime()) return null;

    const daysRemaining = Math.ceil((expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    let variant: "destructive" | "default" | "secondary" | "outline" = "outline";
    let icon = <Clock className="h-3 w-3 mr-1" />;
    let textColor = "text-muted-foreground";
    let borderColor = "";
    let bgColor = "";

    if (daysRemaining <= 3) {
        variant = "destructive";
        icon = <AlertTriangle className="h-3 w-3 mr-1" />;
        textColor = "text-destructive-foreground";
    } else if (daysRemaining <= 7) {
        variant = "outline";
        icon = <Clock className="h-3 w-3 mr-1" />;
        textColor = "text-yellow-600 dark:text-yellow-500";
        borderColor = "border-yellow-600/20 dark:border-yellow-500/20";
        bgColor = "bg-yellow-500/10";
    } else {
        variant = "outline";
        textColor = "text-muted-foreground";
    }

    const label = daysRemaining === 1 ? "1 jour restant" : `${daysRemaining} jours restants`;

    return (
        <Badge 
            variant={variant === "destructive" ? "destructive" : "outline"} 
            className={cn("h-6 font-normal", textColor, borderColor, bgColor, className)}
        >
            {icon}
            {label}
        </Badge>
    );
}
