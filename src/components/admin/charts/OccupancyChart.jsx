import { useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useEntranceAnimation } from '../../../hooks/useMotion.js'
import { topOccupancy } from '../../../lib/dashboardData.js'
import { formatRate } from '../../../lib/format.js'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { AXIS_TICK, CHART_COLORS } from './chartTheme.js'

const shorten = (title, max) => (title.length > max ? `${title.slice(0, max - 1)}…` : title)

function OccupancyChart({ events, overallRate, className }) {
  const animation = useEntranceAnimation()
  // Phones get shorter event names so the bars keep most of the width.
  const [isNarrow] = useState(() => window.matchMedia('(max-width: 639px)').matches)
  const data = useMemo(() => topOccupancy(events), [events])
  const fullest = data[0]

  return (
    <ChartCard
      id="occupancy-chart"
      title="Fullest events"
      description={
        fullest
          ? `${fullest.title} is the fullest at ${formatRate(fullest.occupancyRate)}. Across all events, ${formatRate(overallRate)} of seats are booked.`
          : 'Booked seats as a share of each event’s capacity.'
      }
      empty={data.length === 0 && <p>No seats booked yet. Events appear here once they start selling.</p>}
      table={{
        caption: 'Occupancy per event',
        columns: ['Event', 'Booked seats', 'Occupancy'],
        rows: data.map((event) => [event.title, `${event.bookedSeats} of ${event.totalSeats}`, formatRate(event.occupancyRate)]),
      }}
      className={className}
    >
      <ResponsiveContainer width="100%" height={Math.max(160, data.length * 40)}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 48, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
          <XAxis type="number" tickFormatter={formatRate} tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="title" tickFormatter={(title) => shorten(title, isNarrow ? 14 : 26)} tick={AXIS_TICK} tickLine={false} axisLine={false} width={isNarrow ? 104 : 190} />
          <Tooltip
            cursor={{ fill: CHART_COLORS.cursor }}
            content={
              <ChartTooltip
                formatLabel={(title) => title}
                formatValue={(rate, event) => `${formatRate(rate)} · ${event.bookedSeats} of ${event.totalSeats} seats`}
              />
            }
          />
          <Bar dataKey="occupancyRate" fill={CHART_COLORS.lead} radius={[0, 4, 4, 0]} barSize={18} animationDuration={700} {...animation}>
            <LabelList dataKey="occupancyRate" position="right" formatter={formatRate} fontSize={12} fill={CHART_COLORS.axis} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export default OccupancyChart
