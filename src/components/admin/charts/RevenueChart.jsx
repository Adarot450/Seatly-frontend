import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useEntranceAnimation } from '../../../hooks/useMotion.js'
import { REVENUE_RANGES, revenueByDay } from '../../../lib/dashboardData.js'
import { formatCompact, formatDayKey, formatPrice } from '../../../lib/format.js'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { AXIS_TICK, CHART_COLORS } from './chartTheme.js'

function RangePicker({ value, onChange }) {
  return (
    <div role="group" aria-label="Date range" className="flex rounded-lg border border-outline-variant p-0.5">
      {REVENUE_RANGES.map((range) => (
        <button
          key={range.id}
          type="button"
          aria-pressed={range.id === value}
          onClick={() => onChange(range.id)}
          className={`rounded-md px-3 py-1.5 pointer-coarse:min-h-11 text-xs font-semibold transition-colors duration-[120ms] focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${
            range.id === value ? 'bg-espresso text-alabaster' : 'text-muted hover:text-espresso'
          }`}
        >
          {range.label}
        </button>
      ))}
    </div>
  )
}

function describe(series, range) {
  const total = series.reduce((sum, point) => sum + point.revenue, 0)
  const best = series.reduce((top, point) => (point.revenue > top.revenue ? point : top), series[0])
  const period = range.days ? `in the last ${range.days} days` : 'to date'
  return `${formatPrice(total)} from confirmed bookings ${period}. Best day: ${formatDayKey(best.day)} (${formatPrice(best.revenue)}).`
}

function RevenueChart({ bookings, isLoading, error, onRetry, className }) {
  const [rangeId, setRangeId] = useState('30d')
  const [now] = useState(() => Date.now())
  const animation = useEntranceAnimation()
  const range = REVENUE_RANGES.find((item) => item.id === rangeId)
  const series = useMemo(() => (bookings ? revenueByDay(bookings, range.days, now) : []), [bookings, range.days, now])
  const hasSales = series.some((point) => point.revenue > 0)

  return (
    <ChartCard
      id="revenue-chart"
      title="Revenue over time"
      description={hasSales ? describe(series, range) : 'Daily revenue from confirmed bookings, by booking date.'}
      actions={<RangePicker value={rangeId} onChange={setRangeId} />}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      empty={!hasSales && <p>No confirmed sales in this period. Pick a longer range to see earlier bookings.</p>}
      table={{
        caption: 'Revenue per day',
        columns: ['Day', 'Revenue'],
        rows: series.filter((point) => point.revenue > 0).map((point) => [formatDayKey(point.day), formatPrice(point.revenue)]),
      }}
      className={className}
    >
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
          <XAxis dataKey="day" tickFormatter={formatDayKey} tick={AXIS_TICK} tickLine={false} axisLine={false} minTickGap={28} />
          <YAxis tickFormatter={formatCompact} tick={AXIS_TICK} tickLine={false} axisLine={false} width={44} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: CHART_COLORS.axis, strokeDasharray: '3 3' }}
            content={<ChartTooltip formatLabel={formatDayKey} formatValue={formatPrice} />}
          />
          <Area
            type="linear"
            dataKey="revenue"
            stroke={CHART_COLORS.lead}
            strokeWidth={2}
            fill={CHART_COLORS.lead}
            fillOpacity={0.08}
            activeDot={{ r: 4, fill: CHART_COLORS.lead, stroke: CHART_COLORS.surface, strokeWidth: 2 }}
            animationDuration={700}
            {...animation}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export default RevenueChart
