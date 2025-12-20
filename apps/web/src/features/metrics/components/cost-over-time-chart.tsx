import { useTRPC } from '@/utils/trpc'
import { useQuery } from '@tanstack/react-query'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { useState, useMemo, useEffect } from 'react'
import { Filter } from 'lucide-react'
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
    ChartLegend,
    ChartLegendContent,
} from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'

interface CostOverTimeChartProps {
    startDate: string
    endDate: string
}

export function CostOverTimeChart({ startDate, endDate }: CostOverTimeChartProps) {
    const trpc = useTRPC()
    const { data: metrics, isLoading } = useQuery(
        trpc.metrics.getDailyMetrics.queryOptions({ startDate, endDate })
    )

    const [selectedModels, setSelectedModels] = useState<string[]>([])

    const allModels = useMemo(() => {
        if (!metrics) return []
        const models = new Set(metrics.map(m => m.modelId))
        return Array.from(models).sort()
    }, [metrics])

    useEffect(() => {
        if (allModels.length > 0 && selectedModels.length === 0) {
            setSelectedModels(allModels)
        }
    }, [allModels])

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

    if (!metrics) return null

    const chartData = metrics.reduce((acc, curr) => {
        const date = curr.date
        const existing = acc.find(item => item.date === date)
        const costUSD = curr.totalCostCents / 100

        if (existing) {
            existing[curr.modelId] = (existing[curr.modelId] as number || 0) + costUSD
        } else {
            const newItem: any = { date }
            allModels.forEach(model => {
                newItem[model] = 0
            })
            newItem[curr.modelId] = costUSD
            acc.push(newItem)
        }
        return acc
    }, [] as any[])
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

    const chartConfig = allModels.reduce((config, model, index) => {
        config[model] = {
            label: model,
            color: `hsl(var(--chart-${(index % 5) + 1}))`,
        }
        return config
    }, {} as ChartConfig)

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-7">
                <div className="space-y-1">
                    <CardTitle>Daily Cost by Model</CardTitle>
                    <CardDescription>
                        Generation costs breakdown
                    </CardDescription>
                </div>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="ml-auto h-8 lg:flex">
                            <Filter className="mr-2 h-4 w-4" />
                            Models ({selectedModels.length}/{allModels.length})
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-2" align="end">
                        <div className="grid gap-2">
                            <div className="flex items-center justify-between p-2 pb-0">
                                <span className="font-medium text-sm">Filter Models</span>
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="h-auto p-0 text-xs text-muted-foreground hover:text-primary"
                                    onClick={() => setSelectedModels(selectedModels.length === allModels.length ? [] : allModels)}
                                >
                                    {selectedModels.length === allModels.length ? 'Deselect All' : 'Select All'}
                                </Button>
                            </div>
                            <div className="grid gap-1 max-h-[300px] overflow-y-auto">
                                {allModels.map((model) => (
                                    <div
                                        key={model}
                                        className="flex items-start space-x-2 rounded-md p-2 hover:bg-accent hover:text-accent-foreground"
                                    >
                                        <Checkbox
                                            id={model}
                                            checked={selectedModels.includes(model)}
                                            onCheckedChange={(checked) => {
                                                if (checked) {
                                                    setSelectedModels([...selectedModels, model])
                                                } else {
                                                    setSelectedModels(
                                                        selectedModels.filter((m) => m !== model)
                                                    )
                                                }
                                            }}
                                        />
                                        <label
                                            htmlFor={model}
                                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 break-all cursor-pointer"
                                        >
                                            {model}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>
            </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig}>
                    <AreaChart
                        data={chartData}
                        margin={{
                            left: 12,
                            right: 12,
                        }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => {
                                const date = new Date(value)
                                return date.toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                })
                            }}
                        />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => `$${value}`}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent indicator="dot" />}
                        />
                        <ChartLegend content={<ChartLegendContent />} />
                        {selectedModels.map((modelId) => (
                            <Area
                                key={modelId}
                                dataKey={modelId}
                                type="natural"
                                fill={`var(--color-${modelId})`}
                                stroke={`var(--color-${modelId})`}
                                stackId="1"
                                fillOpacity={0.6}
                            />
                        ))}
                    </AreaChart>
                </ChartContainer>
            </CardContent>
        </Card>
    )
}
