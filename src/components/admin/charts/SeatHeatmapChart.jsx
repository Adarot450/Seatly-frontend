import { useMemo } from 'react'
import { useSeatRowOccupancy } from '../../../hooks/useSeatRowOccupancy.js'
import { formatRate } from '../../../lib/format.js'
import ChartCard from './ChartCard.jsx'

const MAX_EVENTS = 8

// Five steps of vermilion, from a faint wash to full colour. Empty rows stay paper-coloured.
const HEAT_STEPS = [
  { upTo: 0, className: 'bg-surface-container-low', label: '0%' },
  { upTo: 0.2, className: 'bg-vermilion/15', label: '1–20%' },
  { upTo: 0.4, className: 'bg-vermilion/35', label: '21–40%' },
  { upTo: 0.6, className: 'bg-vermilion/55', label: '41–60%' },
  { upTo: 0.8, className: 'bg-vermilion/75', label: '61–80%' },
  { upTo: 1, className: 'bg-vermilion', label: '81–100%' },
]

const rate = (row) => (row.total > 0 ? row.booked / row.total : 0)
const heatClass = (value) => (HEAT_STEPS.find((step) => value <= step.upTo) ?? HEAT_STEPS.at(-1)).className

function sumRows(rows) {
  const total = rows.reduce((sum, row) => sum + row.total, 0)
  return total > 0 ? rows.reduce((sum, row) => sum + row.booked, 0) / total : 0
}

// Compares the front third of every plan with the back third.
function takeaway(plans) {
  const front = plans.flatMap((rows) => rows.slice(0, Math.ceil(rows.length / 3)))
  const back = plans.flatMap((rows) => rows.slice(-Math.ceil(rows.length / 3)))
  const frontRate = sumRows(front)
  const backRate = sumRows(back)
  if (frontRate === 0 && backRate === 0) return 'No seats have been booked in these events yet.'
  if (Math.abs(frontRate - backRate) < 0.05) return `Seats sell evenly from front to back: about ${formatRate((frontRate + backRate) / 2)} booked either way.`
  return frontRate > backRate
    ? `Front rows sell first: the front third of rows is ${formatRate(frontRate)} booked, the back third ${formatRate(backRate)}.`
    : `The back is filling faster: the back third of rows is ${formatRate(backRate)} booked, the front third ${formatRate(frontRate)}.`
}

function Legend() {
  return (
    <ul aria-hidden="true" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
      {HEAT_STEPS.map((step) => (
        <li key={step.label} className="flex items-center gap-1.5">
          <span className={`size-3.5 rounded-sm border border-outline-variant/60 ${step.className}`} />
          {step.label}
        </li>
      ))}
    </ul>
  )
}

// Which rows sell: one strip per busy event, each cell a seat row from the stage outwards.
function SeatHeatmapChart({ events, className }) {
  const shown = useMemo(
    () =>
      events
        .filter((event) => event.isActive && event.totalSeats > 0)
        .sort((a, b) => b.occupancyRate - a.occupancyRate)
        .slice(0, MAX_EVENTS),
    [events],
  )
  const eventIds = useMemo(() => shown.map((event) => event.eventId), [shown])
  const { rows, error, isLoading, reload } = useSeatRowOccupancy(eventIds)

  const plans = rows ? shown.map((event) => rows.get(event.eventId) ?? []) : []
  const columnCount = Math.max(0, ...plans.map((plan) => plan.length))
  const headerLabels = plans.find((plan) => plan.length === columnCount)?.map((row) => row.label) ?? []

  return (
    <ChartCard
      id="seat-heatmap-heading"
      title="Where seats sell"
      description={rows ? takeaway(plans) : `Booked share of every seat row in the ${MAX_EVENTS} busiest active events.`}
      actions={rows && <Legend />}
      isLoading={isLoading}
      error={error}
      onRetry={reload}
      empty={shown.length === 0 ? 'No active events with seats yet.' : null}
      className={className}
      table={{
        caption: 'Booked share of each seat row, front to back',
        columns: ['Event', 'Rows, front to back'],
        rows: shown.map((event, index) => [
          event.title,
          (plans[index] ?? []).map((row) => `${row.label} ${formatRate(rate(row))}`).join(', '),
        ]),
      }}
    >
      <div className="overflow-x-auto">
        <div className="flex flex-col gap-3 sm:min-w-[560px] sm:gap-2">
          <div className="flex items-end gap-3 text-[11px] max-sm:text-xs font-semibold tracking-[0.04em] text-muted uppercase">
            <span className="w-56 shrink-0 max-sm:hidden">Event · stage side first</span>
            <div className="flex flex-1 gap-1">
              {headerLabels.map((label) => (
                <span key={label} className="min-w-3 flex-1 text-center font-mono">
                  {label}
                </span>
              ))}
            </div>
          </div>
          <ul className="flex flex-col gap-1.5">
            {shown.map((event, eventIndex) => (
              <li key={event.eventId} className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                <div className="min-w-0 sm:w-56 sm:shrink-0">
                  <p className="truncate text-sm font-semibold">{event.title}</p>
                  <p className="text-xs text-muted tabular-nums">{formatRate(event.occupancyRate)} booked</p>
                </div>
                <div className="flex gap-1 sm:flex-1">
                  {Array.from({ length: columnCount }, (_, index) => {
                    const row = plans[eventIndex][index]
                    if (!row) return <span key={index} className="h-8 min-w-3 flex-1" />
                    return (
                      <span
                        key={row.label}
                        title={`${event.title}, row ${row.label}: ${row.booked} of ${row.total} booked (${formatRate(rate(row))})`}
                        className={`h-8 min-w-3 flex-1 rounded-sm transition-colors duration-300 ${heatClass(rate(row))}`}
                      />
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ChartCard>
  )
}

export default SeatHeatmapChart
