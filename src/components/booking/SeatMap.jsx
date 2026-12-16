import { useEffect, useMemo, useRef, useState } from 'react'
import { formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING, getSeatState, isSeatTaken } from '../../lib/seats.js'
import { buildSeatLayout, findBestBlock } from '../../lib/seatLayout.js'
import Icon from '../ui/Icon.jsx'
import SeatMapCanvas, { Chair } from './SeatMapCanvas.jsx'

// Below these widths the plan scrolls sideways instead of shrinking seats past a comfortable tap size.
const MIN_WIDTHS = [
  [480, 'min-w-[480px]'],
  [600, 'min-w-[600px]'],
  [760, 'min-w-[760px]'],
  [900, 'min-w-[900px]'],
]

function minWidthClass(layoutWidth) {
  const match = MIN_WIDTHS.find(([width]) => width >= layoutWidth * 0.9)
  return (match ?? MIN_WIDTHS[MIN_WIDTHS.length - 1])[1]
}

function pluralSeats(count) {
  return `${count} ${count === 1 ? 'seat' : 'seats'}`
}

function LegendItem({ state, label }) {
  return (
    <li className="flex items-center gap-2">
      <svg viewBox="-16 -16 32 32" aria-hidden="true" className="size-6">
        <Chair size={26} state={state} />
      </svg>
      {label}
    </li>
  )
}

function QuickPick({ onPick }) {
  const [count, setCount] = useState(2)
  const stepClass =
    'flex size-9 pointer-coarse:size-11 items-center justify-center rounded-md text-espresso transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:opacity-40'
  return (
    <div className="flex items-center gap-2">
      <div role="group" aria-label="Number of seats for best available" className="flex items-center rounded-lg border border-outline-variant">
        <button type="button" aria-label="Fewer seats" className={stepClass} disabled={count <= 1} onClick={() => setCount(count - 1)}>
          <Icon name="remove" className="text-[18px]" />
        </button>
        <span aria-live="polite" className="w-6 text-center text-sm font-semibold tabular-nums">
          {count}
        </span>
        <button
          type="button"
          aria-label="More seats"
          className={stepClass}
          disabled={count >= MAX_SEATS_PER_BOOKING}
          onClick={() => setCount(count + 1)}
        >
          <Icon name="add" className="text-[18px]" />
        </button>
      </div>
      <button
        type="button"
        onClick={() => onPick(count)}
        className="min-h-9 pointer-coarse:min-h-11 rounded-lg bg-espresso px-3 text-sm font-semibold text-alabaster transition-colors hover:bg-vermilion hover:text-on-accent focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        Find best {count === 1 ? 'seat' : 'seats'}
      </button>
    </div>
  )
}

function describeSeat(placed, selectedIds, heldIds, price) {
  const { seat } = placed
  const name = `Row ${seat.rowLabel}, seat ${seat.seatNumber}`
  const state = getSeatState(seat, selectedIds, heldIds)
  if (state === 'booked') return `${name} is already booked.`
  if (state === 'held') return `${name} is being held by another shopper. It frees up if they don't book in time.`
  if (state === 'selected') return `${name} is in your selection. Click to remove it.`
  return `${name} is free, ${formatPrice(price)}.`
}

function SeatMap({ seats, category, location, selectedIds, heldIds, onToggle, onPickBest, notice, price }) {
  const scrollRef = useRef(null)
  const [hovered, setHovered] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const layout = useMemo(() => buildSeatLayout(seats, category), [seats, category])
  const freeCount = seats.filter((seat) => !isSeatTaken(seat, heldIds)).length
  const selectedCount = selectedIds.size

  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2
  }, [layout])

  const announceTotal = (count) => `${pluralSeats(count)} selected, ${formatPrice(count * price)}.`

  const handleToggle = (seat) => {
    const wasSelected = selectedIds.has(seat.seatId)
    if (!wasSelected && selectedCount >= MAX_SEATS_PER_BOOKING) {
      onToggle(seat)
      return
    }
    const next = selectedCount + (wasSelected ? -1 : 1)
    setAnnouncement(`Row ${seat.rowLabel} seat ${seat.seatNumber} ${wasSelected ? 'removed' : 'selected'}. ${announceTotal(next)}`)
    onToggle(seat)
  }

  const handlePick = (count) => {
    const ids = findBestBlock(layout, count, (seat) => isSeatTaken(seat, heldIds))
    if (ids) setAnnouncement(`Best ${pluralSeats(count)} selected. ${announceTotal(count)}`)
    onPickBest(ids, count)
  }

  return (
    <section aria-labelledby="seat-map-title" className="flex min-w-0 flex-col gap-5 rounded-xl border border-outline-variant bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="seat-map-title" className="font-sans text-2xl leading-[30px] font-bold tracking-[-0.01em]">
            Choose your seats
          </h2>
          <p className="text-sm leading-5 text-muted">
            {location}. {formatPrice(price)} per seat, up to {MAX_SEATS_PER_BOOKING} seats per booking.
          </p>
        </div>
        <QuickPick onPick={handlePick} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-espresso">
        <ul aria-label="Seat legend" className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <LegendItem state="available" label="Available" />
          <LegendItem state="selected" label="Your seats" />
          <LegendItem state="held" label="Held by others" />
          <LegendItem state="booked" label="Booked" />
        </ul>
        <p className="text-muted tabular-nums">{freeCount} of {seats.length} seats left</p>
      </div>

      {notice && (
        <p role="alert" className="flex items-start gap-2 rounded-lg bg-warning-container px-3 py-2 text-sm leading-5 text-on-warning-container">
          <Icon name="info" className="mt-0.5 text-[18px]" />
          {notice}
        </p>
      )}

      <div ref={scrollRef} className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div className={`mx-auto max-w-[900px] ${minWidthClass(layout.width)}`}>
          <SeatMapCanvas
            layout={layout}
            selectedIds={selectedIds}
            heldIds={heldIds}
            onToggle={handleToggle}
            onHover={setHovered}
            label="Seat plan. Use the arrow keys to move between seats and Enter to select."
          />
        </div>
      </div>

      <p aria-hidden="true" className="hidden min-h-5 text-sm text-muted [@media(hover:hover)]:block">
        {hovered ? describeSeat(hovered, selectedIds, heldIds, price) : 'Point at a seat to see its row and number, or use the arrow keys.'}
      </p>
      <p className="text-sm text-muted [@media(hover:hover)]:hidden">Tap a seat to select it. Swipe sideways to see every seat.</p>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </section>
  )
}

export function SeatMapSkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6">
      <div className="h-7 w-56 rounded bg-surface-container" />
      <div className="h-4 w-80 rounded bg-surface-container" />
      <div className="h-96 rounded-xl bg-surface-container-low" />
    </div>
  )
}

export default SeatMap
