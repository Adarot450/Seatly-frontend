import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING, getSeatState, isSeatTaken } from '../../lib/seats.js'
import { buildSeatLayout, findBestBlock } from '../../lib/seatLayout.js'
import Icon from '../ui/Icon.jsx'
import SeatMapCanvas, { Chair } from './SeatMapCanvas.jsx'

// The width at which every seat is a comfortable tap target. Narrower screens start on the whole hall and zoom in.
const DETAIL_WIDTHS = [480, 600, 760, 900]
// Zoom steps as multiples of that width; 0 means "fit the whole hall".
const ZOOMS = [0, 1, 1.35]
// Seats drawn closer together than this, in pixels, are too small to pick by finger.
const MIN_TAP_PITCH = 24

function detailWidth(layoutWidth) {
  return DETAIL_WIDTHS.find((width) => width >= layoutWidth * 0.9) ?? DETAIL_WIDTHS[DETAIL_WIDTHS.length - 1]
}

// Keeps the zoom state and the scroll position so the spot you tapped stays under your finger.
function useSeatZoom(layout) {
  const scrollRef = useRef(null)
  const planRef = useRef(null)
  const anchor = useRef(null)
  const [viewWidth, setViewWidth] = useState(0)
  const [level, setLevel] = useState(0)
  const detail = detailWidth(layout.width)
  const canZoom = viewWidth > 0 && viewWidth < detail
  const zoom = canZoom ? ZOOMS[level] : 0

  useLayoutEffect(() => {
    const node = scrollRef.current
    const measure = () => {
      const style = getComputedStyle(node)
      setViewWidth(node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const node = scrollRef.current
    const { fx = 0.5, fy, y } = anchor.current ?? {}
    anchor.current = null
    node.scrollLeft = fx * planRef.current.offsetWidth - node.clientWidth / 2
    if (y !== undefined) {
      const rect = planRef.current.getBoundingClientRect()
      window.scrollBy({ top: rect.top + fy * rect.height - y, behavior: 'instant' })
    }
  }, [zoom, layout])

  const zoomTo = (next, point) => {
    const rect = planRef.current.getBoundingClientRect()
    const view = scrollRef.current.getBoundingClientRect()
    anchor.current =
      point?.clientX !== undefined
        ? { fx: (point.clientX - rect.left) / rect.width, fy: (point.clientY - rect.top) / rect.height, y: point.clientY }
        : { fx: (view.left + view.width / 2 - rect.left) / rect.width }
    setLevel(next)
  }

  // Runs before the seat's own handler. Keyboard clicks (detail 0) always reach the seat.
  const handleClickCapture = (event) => {
    if (!canZoom || level !== 0 || event.detail === 0) return
    const pitch = (layout.pitch * planRef.current.offsetWidth) / layout.width
    if (pitch >= MIN_TAP_PITCH) return
    event.stopPropagation()
    zoomTo(1, event)
  }

  return { scrollRef, planRef, canZoom, level, zoomTo, handleClickCapture, planStyle: zoom ? { width: detail * zoom } : undefined }
}

function ZoomControls({ level, onZoom }) {
  const buttonClass =
    'flex size-10 items-center justify-center rounded-md text-espresso transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:opacity-40 pointer-coarse:size-11'
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-muted">{level === 0 ? 'Tap an area to zoom in.' : 'Drag to look around.'}</p>
      <div role="group" aria-label="Zoom the seat plan" className="flex shrink-0 items-center rounded-lg border border-outline-variant">
        <button type="button" aria-label="Zoom out" className={buttonClass} disabled={level === 0} onClick={() => onZoom(level - 1)}>
          <Icon name="zoom_out" className="text-[20px]" />
        </button>
        <button type="button" className="min-h-10 px-2 text-sm font-semibold disabled:opacity-40 pointer-coarse:min-h-11" disabled={level === 0} onClick={() => onZoom(0)}>
          Whole hall
        </button>
        <button type="button" aria-label="Zoom in" className={buttonClass} disabled={level === ZOOMS.length - 1} onClick={() => onZoom(level + 1)}>
          <Icon name="zoom_in" className="text-[20px]" />
        </button>
      </div>
    </div>
  )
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
  const [hovered, setHovered] = useState(null)
  const [announcement, setAnnouncement] = useState('')
  const layout = useMemo(() => buildSeatLayout(seats, category), [seats, category])
  const freeCount = seats.filter((seat) => !isSeatTaken(seat, heldIds)).length
  const selectedCount = selectedIds.size

  const { scrollRef, planRef, canZoom, level, zoomTo, handleClickCapture, planStyle } = useSeatZoom(layout)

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
    <section aria-labelledby="seat-map-title" className="flex min-w-0 flex-col gap-3 sm:gap-5 rounded-xl border border-outline-variant bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="seat-map-title" className="font-sans text-xl leading-7 sm:text-2xl sm:leading-[30px] font-bold tracking-[-0.01em]">
            Choose your seats
          </h2>
          <p className="text-sm leading-5 text-muted">
            <span className="max-sm:hidden">{location}. </span>
            {formatPrice(price)} per seat, up to {MAX_SEATS_PER_BOOKING} seats per booking.
          </p>
        </div>
        <QuickPick onPick={handlePick} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-xs text-espresso sm:text-sm">
        <ul aria-label="Seat legend" className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5 sm:gap-y-2">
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

      {canZoom && <ZoomControls level={level} onZoom={zoomTo} />}

      <div ref={scrollRef} className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <div ref={planRef} onClickCapture={handleClickCapture} style={planStyle} className={`mx-auto ${planStyle ? '' : 'max-w-[900px]'}`}>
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
      <p className="text-sm text-muted [@media(hover:hover)]:hidden">Tap a seat to select it.</p>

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
