import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useEntranceAnimation } from '../../../hooks/useMotion.js'
import ChartCard from './ChartCard.jsx'
import ChartTooltip from './ChartTooltip.jsx'
import { CHART_COLORS } from './chartTheme.js'

const share = (value, total) => `${Math.round((value / total) * 100)}%`

function BookingStatusChart({ confirmed, cancelled, className }) {
  const animation = useEntranceAnimation()
  const total = confirmed + cancelled
  const data = [
    { name: 'Confirmed', value: confirmed, color: CHART_COLORS.second, swatch: 'bg-nile-teal' },
    { name: 'Cancelled', value: cancelled, color: CHART_COLORS.lead, swatch: 'bg-vermilion' },
  ]

  return (
    <ChartCard
      id="status-chart"
      title="Booking status"
      description={total ? `${share(confirmed, total)} of bookings went ahead; ${cancelled} were cancelled.` : 'Confirmed and cancelled bookings.'}
      empty={total === 0 && <p>No bookings yet. The split appears after the first reservation.</p>}
      table={{ caption: 'Bookings by status', columns: ['Status', 'Bookings', 'Share'], rows: data.map((row) => [row.name, row.value, share(row.value, total)]) }}
      className={className}
    >
      <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center lg:flex-col xl:flex-row">
        <div className="relative size-52 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer={false}>
              <Pie data={data} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="100%" paddingAngle={2} stroke="none" animationDuration={700} {...animation}>
                {data.map((row) => (
                  <Cell key={row.name} fill={row.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip formatValue={(value) => `${value} bookings (${share(value, total)})`} />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-headline text-4xl leading-10 font-bold tabular-nums">{total}</span>
            <span className="text-xs text-muted">bookings</span>
          </div>
        </div>
        <ul className="flex flex-col gap-3 text-sm">
          {data.map((row) => (
            <li key={row.name} className="flex items-center gap-3">
              <span className={`size-3 rounded-sm ${row.swatch}`} />
              <span className="w-20">{row.name}</span>
              <span className="font-semibold tabular-nums">{row.value}</span>
              <span className="text-muted tabular-nums">{share(row.value, total)}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  )
}

export default BookingStatusChart
