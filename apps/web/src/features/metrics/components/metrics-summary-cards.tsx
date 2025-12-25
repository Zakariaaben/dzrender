import { Card } from '@/components/ui/card'
import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Activity, DollarSign, Zap } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface MetricsSummaryCardsProps {
    startDate: string
    endDate: string
}

export function MetricsSummaryCards({ startDate, endDate }: MetricsSummaryCardsProps) {
    const trpc = useTRPC()
    const { data: summary, isLoading } = useQuery(
        trpc.metrics.getSummary.queryOptions({ startDate, endDate })
    )

    if (isLoading) {
        return (
            <div className="grid gap-4 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="p-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-8 w-20" />
                                <Skeleton className="h-3 w-32" />
                            </div>
                            <Skeleton className="h-12 w-12 rounded-full" />
                        </div>
                    </Card>
                ))}
            </div>
        )
    }

    if (!summary) return null

    const totalCostUSD = summary.totalCostCents / 100

    const getSuccessRateColor = (rate: number) => {
        if (rate >= 90) return 'text-emerald-600'
        if (rate >= 70) return 'text-amber-600'
        return 'text-red-600'
    }

    const getSuccessRateBg = (rate: number) => {
        if (rate >= 90) return 'bg-emerald-50 dark:bg-emerald-950/30'
        if (rate >= 70) return 'bg-amber-50 dark:bg-amber-950/30'
        return 'bg-red-50 dark:bg-red-950/30'
    }

    const cards = [
        {
            title: "Générations",
            value: summary.totalGenerations.toLocaleString(),
            icon: Zap,
            iconBg: "bg-blue-50 dark:bg-blue-950/30",
            iconColor: "text-blue-600",
            description: (
                <span>
                    <span className="text-emerald-600 font-medium">{summary.totalSuccess}</span>
                    {" réussies, "}
                    <span className="text-red-600 font-medium">{summary.totalFailed}</span>
                    {" échouées"}
                </span>
            ),
        },
        {
            title: "Coût API",
            value: `$${totalCostUSD.toFixed(2)}`,
            valueColor: "text-red-600",
            icon: DollarSign,
            iconBg: "bg-red-50 dark:bg-red-950/30",
            iconColor: "text-red-600",
            description: (
                <span>
                    {summary.totalCreditsSpent.toLocaleString()} crédits consommés
                </span>
            ),
        },
        {
            title: "Taux de Réussite",
            value: `${summary.successRate.toFixed(1)}%`,
            valueColor: getSuccessRateColor(summary.successRate),
            icon: Activity,
            iconBg: getSuccessRateBg(summary.successRate),
            iconColor: getSuccessRateColor(summary.successRate),
            description: (
                <span>
                    sur la période sélectionnée
                </span>
            ),
        },
    ]

    return (
        <div className="grid gap-4 md:grid-cols-3">
            {cards.map((card) => (
                <Card key={card.title} className="p-6">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-muted-foreground">
                                {card.title}
                            </p>
                            <p className={cn(
                                "text-3xl font-bold tracking-tight",
                                card.valueColor
                            )}>
                                {card.value}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {card.description}
                            </p>
                        </div>
                        <div className={cn(
                            "flex h-12 w-12 items-center justify-center rounded-full",
                            card.iconBg
                        )}>
                            <card.icon className={cn("h-6 w-6", card.iconColor)} />
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    )
}
