import { useCallback, useState } from 'react'
import { groupSeatsByRow, seatLabel } from '../../lib/seats.js'
import Icon from '../ui/Icon.jsx'

const MIN_ZOOM = 0.7
const MAX_ZOOM = 1.3
const ZOOM_STEP = 0.15

const seatBase =
  'flex size-9 shrink-0 items-center justify-center rounded-md border font-mono text-xs leading-4 tabular-nums transition-colors duration-[120ms] focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-1 focus-visible:outline-none'

const seatStyles = {
  available: 'border-outline-variant bg-white text-espresso hover:border-vermilion hover:text-vermilion',
  selected: 'border-vermilion bg-vermilion font-semibold text-white hover:bg-brand-red',
  booked: 'cursor-not-allowed border-transparent bg-blush text-vermilion/50',
}

function getSeatState(seat, selectedIds) {
  if (seat.isBooked) return 'booked'
  return selectedIds.has(seat.seatId) ? 'selected' : 'available'
}

function Seat({ seat, state, onToggle, className = '' }) {
  const label = seatLabel(seat)

  return (
    <button
      type="button"
      disabled={state === 'booked'}
      aria-pressed={state === 'booked' ? undefined : state === 'selected'}
      aria-label={`Row ${seat.rowLabel}, seat ${seat.seatNumber}, ${state}`}
      title={label}
      onClick={() => onToggle(seat)}
      className={`${seatBase} ${seatStyles[state]} ${className}`}
    >
      {state === 'booked' ? <Icon name="close" className="text-[16px]" /> : state === 'selected' ? label : seat.seatNumber}
    </button>
  )
}

function SeatLegend() {
  const items = [
    { state: 'available', label: 'Available', content: '1' },
    { state: 'selected', label: 'Selected', content: <Icon name="check" className="text-[14px]" /> },
    { state: 'booked', label: 'Booked', content: <Icon name="close" className="text-[14px]" /> },
  ]
  return (
    <ul aria-label="Seat legend" className="flex flex-wrap items-center gap-6 border-b border-outline-variant pb-4">
      {items.map(({ state, label, content }) => (
        <li key={state} className="flex items-center gap-2 text-xs leading-4 font-semibold tracking-[0.02em]">
          <span aria-hidden="true" className={`${seatBase} size-6 text-[11px] ${seatStyles[state]} cursor-default`}>
            {content}
          </span>
          {label}
        </li>
      ))}
    </ul>
  )
}

function ZoomControls({ zoom, onZoomChange }) {
  const buttonClass =
    'flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-container hover:text-espresso focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:opacity-40'
  const step = (direction) =>
    onZoomChange(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(zoom + direction * ZOOM_STEP).toFixed(2))))

  return (
    <div role="group" aria-label="Seat map zoom" className="flex items-center gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-1">
      <button type="button" aria-label="Zoom out" className={buttonClass} disabled={zoom <= MIN_ZOOM} onClick={() => step(-1)}>
        <Icon name="zoom_out" className="text-[18px]" />
      </button>
      <span aria-live="polite" className="w-12 text-center font-mono text-xs text-muted tabular-nums">
        {Math.round(zoom * 100)}%
      </span>
      <button type="button" aria-label="Zoom in" className={buttonClass} disabled={zoom >= MAX_ZOOM} onClick={() => step(1)}>
        <Icon name="zoom_in" className="text-[18px]" />
      </button>
      <button
        type="button"
        onClick={() => onZoomChange(1)}
        className="rounded-md px-2 py-1.5 text-xs font-semibold text-vermilion transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
      >
        Reset
      </button>
    </div>
  )
}

function SeatRow({ row, aisleAfter, selectedIds, onToggle }) {
  const rowLabel = <span aria-hidden="true" className="w-6 shrink-0 text-center font-mono text-xs text-muted">{row.label}</span>
  return (
    <div role="group" aria-label={`Row ${row.label}`} className="flex items-center gap-2">
      {rowLabel}
      {row.seats.map((seat, index) => (
        <Seat
          key={seat.seatId}
          seat={seat}
          state={getSeatState(seat, selectedIds)}
          onToggle={onToggle}
          className={index === aisleAfter ? 'ml-6' : ''}
        />
      ))}
      {rowLabel}
    </div>
  )
}

function SeatMap({ seats, selectedIds, onToggle, eyebrow, title, screenLabel }) {
  const [zoom, setZoom] = useState(1)
  const rows = groupSeatsByRow(seats)
  const longestRow = Math.max(0, ...rows.map((row) => row.seats.length))
  const aisleAfter = longestRow >= 6 ? Math.ceil(longestRow / 2) : -1
  const centerOnMount = useCallback((node) => {
    if (node) node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2
  }, [])

  return (
    <section aria-labelledby="seat-map-title" className="flex min-w-0 flex-col gap-6 rounded-xl border border-outline-variant bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">{eyebrow}</span>
          <h2 id="seat-map-title" className="font-sans text-2xl leading-[30px] font-bold tracking-[-0.01em]">
            {title}
          </h2>
        </div>
        <ZoomControls zoom={zoom} onZoomChange={setZoom} />
      </div>

      <SeatLegend />

      <div ref={centerOnMount} className="overflow-x-auto pb-2">
        <div style={{ zoom }} className="mx-auto flex w-max flex-col items-center gap-3 px-2">
          <div className="mb-4 flex w-full flex-col items-center gap-2">
            <div aria-hidden="true" className="h-1.5 w-4/5 rounded-full bg-espresso" />
            <span className="text-[11px] leading-[14px] font-semibold tracking-[0.08em] text-muted uppercase">{screenLabel}</span>
          </div>
          {rows.map((row) => (
            <SeatRow key={row.label} row={row} aisleAfter={aisleAfter} selectedIds={selectedIds} onToggle={onToggle} />
          ))}
        </div>
      </div>
    </section>
  )
}

export function SeatMapSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-6 rounded-xl border border-outline-variant bg-white p-6">
      <div className="h-3 w-40 rounded bg-surface-container" />
      <div className="h-7 w-72 rounded bg-surface-container" />
      <div className="mx-auto mt-6 h-1.5 w-3/4 rounded-full bg-surface-container" />
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="mx-auto h-9 w-full max-w-md rounded bg-surface-container" />
      ))}
    </div>
  )
}

export default SeatMap
