import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
    CostOverTimeChart,
    MetricsDataTable,
    MetricsSummaryCards,
    UsageByModelChart,
} from '@/features/metrics'
import { Calendar } from '@/components/ui/calendar'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { Button } from '@/components/ui/button'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/dashboard/_navbar/admin/metrics')({
    component: MetricsPage,
})

function MetricsPage() {
    const [dateRange, setDateRange] = useState<{
        from: Date
        to: Date
    }>(() => {
        const to = new Date()
        const from = new Date()
        from.setDate(from.getDate() - 30)
        return { from, to }
    })

    const startDate = dateRange.from.toISOString().split('T')[0]
    const endDate = dateRange.to.toISOString().split('T')[0]

    return (
        <div className="flex flex-col gap-6 p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Metrics</h1>
                    <p className="text-muted-foreground">
                        Monitor AI generation usage, costs, and performance.
                    </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full sm:w-[280px] justify-start text-left font-normal",
                                    !dateRange && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateRange?.from ? (
                                    dateRange.to ? (
                                        <>
                                            {format(dateRange.from, "LLL dd, y")} -{" "}
                                            {format(dateRange.to, "LLL dd, y")}
                                        </>
                                    ) : (
                                        format(dateRange.from, "LLL dd, y")
                                    )
                                ) : (
                                    <span>Pick a date</span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="end">
                            <Calendar
                                autoFocus
                                mode="range"
                                defaultMonth={dateRange?.from}
                                selected={dateRange}
                                onSelect={(range) => {
                                    if (range?.from) {
                                        setDateRange({
                                            from: range.from,
                                            to: range.to || range.from
                                        })
                                    }
                                }}
                                numberOfMonths={2}
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>

            <MetricsSummaryCards startDate={startDate} endDate={endDate} />

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div className="col-span-4">
                    <CostOverTimeChart startDate={startDate} endDate={endDate} />
                </div>
                <div className="col-span-3">
                    <UsageByModelChart startDate={startDate} endDate={endDate} />
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <h2 className="text-xl font-semibold tracking-tight">Recent Generations</h2>
                    <p className="text-sm text-muted-foreground">
                        Detailed log of all AI generation requests.
                    </p>
                </div>
                <MetricsDataTable startDate={startDate} endDate={endDate} />
            </div>
        </div>
    )
}
