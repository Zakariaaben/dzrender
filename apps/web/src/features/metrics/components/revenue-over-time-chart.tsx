import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { useMemo } from 'react'
import { TrendingUp } from 'lucide-react'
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

interface RevenueOverTimeChartProps {
    startDate: string
    endDate: string
}

const chartConfig = {
    revenue: {
        label: "Revenu",
        color: "hsl(142, 76%, 36%)",
    },
} satisfies ChartConfig

export function RevenueOverTimeChart({ startDate, endDate }: RevenueOverTimeChartProps) {
    const trpc = useTRPC()
    const { data: revenue, isLoading } = useQuery(
        trpc.metrics.getDailyRevenue.queryOptions({ startDate, endDate })
    )

    const chartData = useMemo(() => {
        if (!revenue) return []

        return revenue.map((r) => ({
            date: r.date,
            revenue: r.totalRevenue,
        }))
    }, [revenue])

    const totalRevenue = useMemo(() => {
        return chartData.reduce((sum, d) => sum + d.revenue, 0)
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

    if (!revenue || chartData.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-muted-foreground" />
                        Revenus Chargily
                    </CardTitle>
                    <CardDescription>
                        Achats de crédits journaliers en DA
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex h-[300px] items-center justify-center text-muted-foreground">
                        Aucune transaction pour cette période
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
                            <TrendingUp className="h-5 w-5 text-emerald-500" />
                            Revenus Chargily
                        </CardTitle>
                        <CardDescription>
                            Achats de crédits journaliers en DA
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-emerald-600">
                            {totalRevenue.toLocaleString()} DA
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
                            <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.4} />
                                <stop offset="100%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.05} />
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
                            tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                            width={50}
                        />
                        <ChartTooltip
                            cursor={{ stroke: 'hsl(var(--muted-foreground))', strokeWidth: 1, strokeDasharray: '4 4' }}
                            content={
                                <ChartTooltipContent
                                    formatter={(value) => [`${Number(value).toLocaleString()} DA`, "Revenu"]}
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
                            dataKey="revenue"
                            stroke="hsl(142, 76%, 36%)"
                            strokeWidth={2.5}
                            fill="url(#revenueGradient)"
                            dot={false}
                            activeDot={{
                                r: 5,
                                fill: "hsl(142, 76%, 36%)",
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
