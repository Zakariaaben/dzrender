import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, XAxis, YAxis, Cell, LabelList } from 'recharts'
import { BarChart3 } from 'lucide-react'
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

interface UsageByModelChartProps {
    startDate: string
    endDate: string
}

const COLORS = [
    'hsl(221, 83%, 53%)',
    'hsl(262, 83%, 58%)',
    'hsl(316, 73%, 52%)',
    'hsl(25, 95%, 53%)',
    'hsl(142, 76%, 36%)',
    'hsl(199, 89%, 48%)',
]

const chartConfig = {
    generations: {
        label: "Générations",
    },
} satisfies ChartConfig

export function UsageByModelChart({ startDate, endDate }: UsageByModelChartProps) {
    const trpc = useTRPC()
    const { data: usage, isLoading } = useQuery(
        trpc.metrics.getByModel.queryOptions({ startDate, endDate })
    )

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

    if (!usage || usage.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-muted-foreground" />
                        Utilisation par Modèle
                    </CardTitle>
                    <CardDescription>
                        Répartition des générations par modèle IA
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

    const chartData = usage
        .map((item, index) => ({
            model: item.modelId.split('/').pop() || item.modelId,
            fullModel: item.modelId,
            generations: item.totalGenerations,
            fill: COLORS[index % COLORS.length],
        }))
        .sort((a, b) => b.generations - a.generations)
        .slice(0, 6)

    const totalGenerations = chartData.reduce((sum, d) => sum + d.generations, 0)

    return (
        <Card>
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-blue-600" />
                            Utilisation par Modèle
                        </CardTitle>
                        <CardDescription>
                            Répartition des générations par modèle IA
                        </CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">
                            {totalGenerations.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">Total générations</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[300px] w-full">
                    <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ left: 0, right: 50, top: 8, bottom: 0 }}
                    >
                        <XAxis
                            type="number"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                        />
                        <YAxis
                            type="category"
                            dataKey="model"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11 }}
                            width={100}
                        />
                        <ChartTooltip
                            cursor={{ fill: 'hsl(var(--muted))', opacity: 0.3 }}
                            content={
                                <ChartTooltipContent
                                    formatter={(value, _name, props) => [
                                        `${Number(value).toLocaleString()} générations`,
                                        props.payload.fullModel
                                    ]}
                                />
                            }
                        />
                        <Bar
                            dataKey="generations"
                            radius={[0, 4, 4, 0]}
                            maxBarSize={32}
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                            <LabelList
                                dataKey="generations"
                                position="right"
                                fill="hsl(var(--foreground))"
                                fontSize={12}
                                fontWeight={500}
                                formatter={(value: number) => value.toLocaleString()}
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
