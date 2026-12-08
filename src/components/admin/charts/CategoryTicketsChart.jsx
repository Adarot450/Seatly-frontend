import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useEntranceAnimation } from '../../../hooks/useMotion.js'
import { ticketsByCategory } from '../../../lib/dashboardData.js'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { AXIS_TICK, CHART_COLORS } from './chartTheme.js'

const tickets = (value) => `${value} ${value === 1 ? 'ticket' : 'tickets'}`

function CategoryTicketsChart({ bookings, isLoading, error, onRetry, className }) {
  const animation = useEntranceAnimation()
  const data = useMemo(() => (bookings ? ticketsByCategory(bookings) : []), [bookings])
  const total = data.reduce((sum, row) => sum + row.tickets, 0)
  const leader = data[0]

  return (
    <ChartCard
      id="category-chart"
      title="Tickets sold by category"
      description={leader ? `${leader.category} leads with ${leader.tickets} of ${total} tickets sold.` : 'Seats in confirmed bookings, by event category.'}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      empty={data.length === 0 && <p>No tickets sold yet. Categories appear here after the first confirmed booking.</p>}
      table={{ caption: 'Tickets sold by category', columns: ['Category', 'Tickets'], rows: data.map((row) => [row.category, row.tickets]) }}
      className={className}
    >
      <ResponsiveContainer width="100%" height={Math.max(160, data.length * 40)}>
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 40, bottom: 0, left: 0 }} accessibilityLayer={false}>
          <CartesianGrid horizontal={false} stroke={CHART_COLORS.grid} />
          <XAxis type="number" allowDecimals={false} tick={AXIS_TICK} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="category" tick={AXIS_TICK} tickLine={false} axisLine={false} width={92} />
          <Tooltip cursor={{ fill: CHART_COLORS.cursor }} content={<ChartTooltip formatValue={tickets} />} />
          <Bar dataKey="tickets" fill={CHART_COLORS.second} radius={[0, 4, 4, 0]} barSize={18} animationDuration={700} {...animation}>
            <LabelList dataKey="tickets" position="right" fontSize={12} fill={CHART_COLORS.axis} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  )
}

export default CategoryTicketsChart
