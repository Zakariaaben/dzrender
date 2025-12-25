import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
    CostOverTimeChart,
    MetricsSummaryCards,
    RevenueOverTimeChart,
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
import { fr } from 'date-fns/locale'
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
        <div className="flex flex-col gap-6 p-6 md:p-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Métriques</h1>
                    <p className="text-sm text-muted-foreground">
                        Surveillez l'utilisation et les coûts de génération IA
                    </p>
                </div>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            className={cn(
                                "w-full sm:w-auto justify-start text-left font-normal",
                                !dateRange && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {dateRange?.from ? (
                                dateRange.to ? (
                                    <>
                                        {format(dateRange.from, "d MMM", { locale: fr })} -{" "}
                                        {format(dateRange.to, "d MMM yyyy", { locale: fr })}
                                    </>
                                ) : (
                                    format(dateRange.from, "d MMM yyyy", { locale: fr })
                                )
                            ) : (
                                <span>Sélectionner une période</span>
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

            <MetricsSummaryCards startDate={startDate} endDate={endDate} />

            <div className="grid gap-6 lg:grid-cols-2">
                <CostOverTimeChart startDate={startDate} endDate={endDate} />
                <RevenueOverTimeChart startDate={startDate} endDate={endDate} />
            </div>

            <UsageByModelChart startDate={startDate} endDate={endDate} />
        </div>
    )
}
