import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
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

const chartConfig = {
    generations: {
        label: "Generations",
        color: "hsl(var(--chart-2))",
    },
} satisfies ChartConfig

export function UsageByModelChart({ startDate, endDate }: UsageByModelChartProps) {
    const trpc = useTRPC()
    const { data: usage, isLoading } = useQuery(
        trpc.metrics.getByModel.queryOptions({ startDate, endDate })
    )

    if (isLoading) {
        return (
            <Card className="col-span-1">
                <CardHeader>
                    <Skeleton className="h-5 w-[150px] mb-2" />
                    <Skeleton className="h-4 w-[250px]" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[250px] w-full" />
                </CardContent>
            </Card>
        )
    }

    if (!usage) return null

    const chartData = usage.map(item => ({
        model: item.modelId,
        generations: item.totalGenerations,
    })).sort((a, b) => b.generations - a.generations)

    return (
        <Card>
            <CardHeader>
                <CardTitle>Usage by Model</CardTitle>
                <CardDescription>
                    Number of generations per model
                </CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig}>
                    <BarChart accessibilityLayer data={chartData}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="model"
                            tickLine={false}
                            tickMargin={10}
                            axisLine={false}
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dashed" />}
                        />
                        <Bar
                            dataKey="generations"
                            fill="var(--color-generations)"
                            radius={4}
                        />
                    </BarChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
