import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { useMemo } from 'react'
import { TrendingDown } from 'lucide-react'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import {
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'

interface CostOverTimeChartProps {
    startDate: string
    endDate: string
}

const chartConfig = {
    cost: {
        label: "Coût",
        color: "hsl(0, 84%, 60%)",
    },
} satisfies ChartConfig

export function CostOverTimeChart({ startDate, endDate }: CostOverTimeChartProps) {
    const trpc = useTRPC()
    const { data: metrics, isLoading } = useQuery(
        trpc.metrics.getDailyMetrics.queryOptions({ startDate, endDate })
    )

    const chartData = useMemo(() => {
        if (!metrics) return []

        const dailyTotals = metrics.reduce((acc, curr) => {
            const date = curr.date
            const costUSD = curr.totalCostCents / 100

            if (acc[date]) {
                acc[date] += costUSD
            } else {
                acc[date] = costUSD
            }
            return acc
        }, {} as Record<string, number>)

        return Object.entries(dailyTotals)
            .map(([date, cost]) => ({ date, cost }))
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    }, [metrics])

    const totalCost = useMemo(() => {
        return chartData.reduce((sum, d) => sum + d.cost, 0)
    }, [chartData])

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-5 w-40 mb-2" />
                    <Skeleton className="h-4 w-56" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[300px] w-full" />
                </CardContent>
            </Card>
        )
    }

    if (!metrics || chartData.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingDown className="h-5 w-5 text-muted-foreground" />
                        Coûts API
                    </CardTitle>
                    <CardDescription>
                        Dépenses IA journalières en USD
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                        Aucune donnée pour cette période
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingDown className="h-5 w-5 text-red-500" />
                            Coûts API
                        </CardTitle>
                        <CardDescription>
                            Dépenses IA journalières en USD
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-red-600">
                            ${totalCost.toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">Total période</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <AreaChart
                        data={chartData}
                        margin={{ left: 0, right: 8, top: 8, bottom: 0 }}
                    >
                        <defs>
                            <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.4} />
                                <stop offset="100%" stopColor="hsl(0, 84%, 60%)" stopOpacity={0.05} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid 
                            strokeDasharray="3 3" 
                            vertical={false} 
                            stroke="hsl(var(--border))"
                            strokeOpacity={0.5}
                        />
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={12}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                            tickFormatter={(value) => {
                                const date = new Date(value)
                                return date.toLocaleDateString("fr-FR", {
                                    day: "numeric",
                                    month: "short",
                                })
                            }}
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                            tickFormatter={(value) => `$${value}`}
                            width={50}
                        />
                        <ChartTooltip
                            cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1, strokeDasharray: '4 4' }}
                            content={
                                <ChartTooltipContent
                                    formatter={(value) => [`$${Number(value).toFixed(2)}`, "Coût"]}
                                    labelFormatter={(label) => {
                                        const date = new Date(label)
                                        return date.toLocaleDateString("fr-FR", {
                                            weekday: "long",
                                            day: "numeric",
                                            month: "long",
                                        })
                                    }}
                                />
                            }
                        />
                        <Area
                            type="monotone"
                            dataKey="cost"
                            stroke="hsl(0, 84%, 60%)"
                            strokeWidth={2.5}
                            fill="url(#costGradient)"
                            dot={false}
                            activeDot={{
                                r: 5,
                                fill: "hsl(0, 84%, 60%)",
                                stroke: "white",
                                strokeWidth: 2,
                            }}
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
