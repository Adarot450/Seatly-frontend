import { useEffect, useMemo, useRef, useState } from 'react'
import { formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING } from '../../lib/seats.js'
import { buildSeatLayout } from '../../lib/seatLayout.js'
import Icon from '../ui/Icon.jsx'
import SeatMapCanvas from './SeatMapCanvas.jsx'

const ZOOM_LEVELS = [
  { label: '100%', widthClass: 'w-full min-w-[600px]' },
  { label: '130%', widthClass: 'w-[130%] min-w-[780px]' },
  { label: '170%', widthClass: 'w-[170%] min-w-[1020px]' },
]

const legendSwatch = {
  available: 'border border-outline-variant/40 bg-muted',
  selected: 'bg-brand-red ring-2 ring-white',
  booked: 'bg-white/5 ring-1 ring-white/15',
}

function SeatLegend({ counts }) {
  const items = [
    { state: 'available', label: 'Available' },
    { state: 'selected', label: 'Selected' },
    { state: 'booked', label: 'Booked' },
  ]
  return (
    <ul aria-label="Seat legend" className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {items.map(({ state, label }) => (
        <li key={state} className="flex items-center gap-2 text-xs leading-4 font-semibold tracking-[0.02em] text-outline-variant">
          <span aria-hidden="true" className={`size-4 rounded-md ${legendSwatch[state]}`} />
          {label}
          <span className="font-mono font-normal text-white/60 tabular-nums">{counts[state]}</span>
        </li>
      ))}
    </ul>
  )
}

function ZoomControls({ level, onLevelChange }) {
  const buttonClass =
    'flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-container hover:text-espresso focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:opacity-40'
  return (
    <div role="group" aria-label="Seat map zoom" className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-1">
      <button type="button" aria-label="Zoom out" className={buttonClass} disabled={level <= 0} onClick={() => onLevelChange(level - 1)}>
        <Icon name="zoom_out" className="text-[18px]" />
      </button>
      <span aria-live="polite" className="w-12 text-center font-mono text-xs text-muted tabular-nums">
        {ZOOM_LEVELS[level].label}
      </span>
      <button type="button" aria-label="Zoom in" className={buttonClass} disabled={level >= ZOOM_LEVELS.length - 1} onClick={() => onLevelChange(level + 1)}>
        <Icon name="zoom_in" className="text-[18px]" />
      </button>
      <button
        type="button"
        onClick={() => onLevelChange(0)}
        className="rounded-md px-2 py-1.5 text-xs font-semibold text-vermilion transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
      >
        Reset
      </button>
    </div>
  )
}

function LiveSelectionBar({ count, total, onClear }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-xl bg-surface-container-low px-4 py-3">
      <div role="status" aria-live="polite" className="flex items-center gap-4">
        <div className="flex items-baseline gap-2">
          <span key={count} className="inline-block animate-bump font-headline text-3xl leading-none font-bold text-vermilion tabular-nums motion-reduce:animate-none">
            {count}
          </span>
          <span className="text-sm leading-5 text-muted">{count === 1 ? 'seat selected' : 'seats selected'}</span>
        </div>
        <div aria-hidden="true" className="flex gap-1">
          {Array.from({ length: MAX_SEATS_PER_BOOKING }, (_, index) => (
            <span key={index} className={`h-1.5 w-3 rounded-full transition-colors duration-200 ${index < count ? 'bg-vermilion' : 'bg-outline-variant/60'}`} />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <span key={total} className="inline-block animate-bump font-headline text-xl leading-none font-bold text-espresso tabular-nums motion-reduce:animate-none">
          {formatPrice(total)}
        </span>
        <button
          type="button"
          onClick={onClear}
          disabled={count === 0}
          className="rounded-md px-2 py-1.5 text-xs font-semibold text-vermilion transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40"
        >
          Clear
        </button>
      </div>
    </div>
  )
}

function SeatMap({ seats, selectedIds, onToggle, onClear, price, eyebrow, title, screenLabel }) {
  const [zoomLevel, setZoomLevel] = useState(0)
  const scrollRef = useRef(null)
  const layout = useMemo(() => buildSeatLayout(seats), [seats])

  const counts = useMemo(() => {
    const booked = seats.filter((seat) => seat.isBooked).length
    const selected = seats.filter((seat) => !seat.isBooked && selectedIds.has(seat.seatId)).length
    return { booked, selected, available: seats.length - booked - selected }
  }, [seats, selectedIds])

  useEffect(() => {
    const node = scrollRef.current
    if (node) node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2
  }, [zoomLevel])

  return (
    <section aria-labelledby="seat-map-title" className="flex min-w-0 flex-col gap-4 rounded-xl border border-outline-variant bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">{eyebrow}</span>
          <h2 id="seat-map-title" className="font-sans text-2xl leading-[30px] font-bold tracking-[-0.01em]">
            {title}
          </h2>
        </div>
        <ZoomControls level={zoomLevel} onLevelChange={setZoomLevel} />
      </div>

      <div className="flex flex-col gap-4 rounded-xl bg-night p-4 sm:p-6">
        <SeatLegend counts={counts} />
        <div ref={scrollRef} className="overflow-x-auto pb-2">
          <div className={`mx-auto ${ZOOM_LEVELS[zoomLevel].widthClass}`}>
            <SeatMapCanvas layout={layout} selectedIds={selectedIds} onToggle={onToggle} price={formatPrice(price)} screenLabel={screenLabel} />
          </div>
        </div>
      </div>

      <LiveSelectionBar count={counts.selected} total={counts.selected * price} onClear={onClear} />
    </section>
  )
}

export function SeatMapSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-4 rounded-xl border border-outline-variant bg-white p-6">
      <div className="h-3 w-40 rounded bg-surface-container" />
      <div className="h-7 w-72 rounded bg-surface-container" />
      <div className="h-80 rounded-xl bg-surface-container" />
      <div className="h-14 rounded-xl bg-surface-container" />
    </div>
  )
}

export default SeatMap
