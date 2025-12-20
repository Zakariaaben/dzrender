import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Activity, DollarSign, Timer, Zap } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'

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
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="py-2">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                <Skeleton className="h-4 w-[100px]" />
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-8 w-[60px]" />
                            <Skeleton className="mt-2 h-3 w-[80px]" />
                        </CardContent>
                    </Card>
                ))}
            </div>
        )
    }

    if (!summary) return null

    const totalCostUSD = (summary.totalCostCents / 100).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
    })

    const cards = [
        {
            title: "Total Generations",
            value: summary.totalGenerations.toLocaleString(),
            icon: Zap,
            description: `${summary.totalSuccess} successful, ${summary.totalFailed} failed`,
        },
        {
            title: "Total Cost",
            value: totalCostUSD,
            icon: DollarSign,
            description: `${summary.totalCreditsSpent.toLocaleString()} credits used`,
        },
        {
            title: "Success Rate",
            value: `${summary.successRate.toFixed(1)}%`,
            icon: Activity,
            description: "Average success rate",
        },
        {
            title: "Avg Processing Time",
            value: `${(summary.avgProcessingTimeMs / 1000).toFixed(2)}s`,
            icon: Timer,
            description: "Per generation",
        },
    ]

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {cards.map((card) => (
                <Card key={card.title} className="py-2">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {card.title}
                        </CardTitle>
                        <card.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{card.value}</div>
                        <p className="text-xs text-muted-foreground">
                            {card.description}
                        </p>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
