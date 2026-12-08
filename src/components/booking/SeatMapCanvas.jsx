import { memo, useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getSeatState, isSeatTaken } from '../../lib/seats.js'

const chairTone = {
  available: {
    frame: 'fill-nile-teal group-hover/seat:fill-espresso group-focus-visible/seat:fill-espresso',
    cushion:
      'fill-secondary-container stroke-nile-teal group-hover/seat:fill-secondary-light group-focus-visible/seat:fill-secondary-light',
    text: 'fill-on-secondary-container',
  },
  selected: {
    frame: 'fill-espresso',
    cushion: 'fill-vermilion stroke-vermilion',
    text: 'fill-on-accent',
  },
  held: {
    frame: 'fill-on-warning-container/45',
    cushion: 'fill-warning-container stroke-on-warning-container/40',
    text: 'fill-on-warning-container',
  },
  booked: {
    frame: 'fill-outline-variant/70',
    cushion: 'fill-surface-container stroke-outline-variant',
    text: 'fill-muted',
  },
}

const toneMotion = 'transition-colors duration-150 motion-reduce:transition-none'

// A chair seen from above: cushion toward the stage, backrest and armrests behind and beside it.
export function Chair({ size, state, number, rotation = 0 }) {
  const s = size
  const tone = chairTone[state]
  const glyphY = -s * 0.15
  return (
    <>
      <rect x={-s / 2} y={-s * 0.3} width={s * 0.13} height={s * 0.62} rx={s * 0.065} className={`${tone.frame} ${toneMotion}`} />
      <rect x={s * 0.37} y={-s * 0.3} width={s * 0.13} height={s * 0.62} rx={s * 0.065} className={`${tone.frame} ${toneMotion}`} />
      <rect x={-s / 2} y={s * 0.2} width={s} height={s * 0.28} rx={s * 0.12} className={`${tone.frame} ${toneMotion}`} />
      <rect
        x={-s * 0.36}
        y={-s * 0.48}
        width={s * 0.72}
        height={s * 0.66}
        rx={s * 0.18}
        strokeWidth={s * 0.04}
        className={`${tone.cushion} ${toneMotion}`}
      />
      {state === 'available' && number !== undefined && (
        <text
          y={glyphY}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={s * (String(number).length > 2 ? 0.3 : 0.38)}
          transform={`rotate(${(-rotation).toFixed(2)} 0 ${glyphY.toFixed(2)})`}
          className={`${tone.text} pointer-events-none font-sans font-semibold select-none`}
        >
          {number}
        </text>
      )}
      {state === 'selected' && (
        <path
          d={`M ${-s * 0.16} ${glyphY} l ${s * 0.11} ${s * 0.11} l ${s * 0.21} ${-s * 0.22}`}
          strokeWidth={s * 0.09}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="fill-none stroke-on-accent"
        />
      )}
      {state === 'held' && (
        <g strokeWidth={s * 0.05} strokeLinecap="round" className="fill-none stroke-on-warning-container">
          <circle cy={glyphY} r={s * 0.17} />
          <path d={`M 0 ${glyphY - s * 0.1} V ${glyphY} l ${s * 0.07} ${s * 0.05}`} />
        </g>
      )}
      {state === 'booked' && (
        <path
          d={`M ${-s * 0.13} ${glyphY - s * 0.13} l ${s * 0.26} ${s * 0.26} m 0 ${-s * 0.26} l ${-s * 0.26} ${s * 0.26}`}
          strokeWidth={s * 0.06}
          strokeLinecap="round"
          className="fill-none stroke-muted/60"
        />
      )}
    </>
  )
}

// Memoised so a hover or a single selection only re-renders the seats whose state changed.
const Seat = memo(function Seat({ placed, layout, state, isActive, onToggle, onHover, onKeyDown, onFocusSeat, registerRef }) {
  const { seat, x, y, rotation } = placed
  const interactive = state === 'available' || state === 'selected'
  const s = layout.seatSize
  const statusText = { available: 'available', selected: 'selected', held: 'held by another shopper', booked: 'already booked' }[state]

  return (
    <g
      ref={(node) => registerRef(seat.seatId, node)}
      transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}
      role="button"
      tabIndex={isActive ? 0 : -1}
      aria-pressed={interactive ? state === 'selected' : undefined}
      aria-disabled={!interactive}
      aria-label={`Row ${seat.rowLabel}, seat ${seat.seatNumber}, ${statusText}`}
      className={`group/seat outline-none ${interactive ? 'cursor-pointer' : 'cursor-not-allowed'}`}
      onClick={() => interactive && onToggle(seat)}
      onKeyDown={(event) => onKeyDown(event, placed)}
      onPointerEnter={(event) => event.pointerType === 'mouse' && onHover(placed)}
      onPointerLeave={(event) => event.pointerType === 'mouse' && onHover(null)}
      onFocus={() => onFocusSeat(placed)}
      onBlur={() => onHover(null)}
    >
      <g transform={`rotate(${rotation.toFixed(2)})`}>
        <rect x={-layout.pitch / 2} y={-layout.rowGap / 2} width={layout.pitch} height={layout.rowGap} className="fill-transparent" />
        <rect
          x={-s * 0.66}
          y={-s * 0.66}
          width={s * 1.32}
          height={s * 1.32}
          rx={s * 0.3}
          strokeWidth="2.5"
          className="fill-none stroke-transparent group-focus-visible/seat:stroke-aegean-blue"
        />
        <g
          className={`origin-center transition-[scale] duration-150 ease-out [transform-box:fill-box] motion-reduce:transition-none ${
            interactive ? 'group-hover/seat:scale-110 group-focus-visible/seat:scale-110' : ''
          }`}
        >
          <Chair size={s} state={state} number={seat.seatNumber} rotation={rotation} />
        </g>
        {state === 'selected' && (
          <circle
            r={s * 0.62}
            strokeWidth="2"
            className="pointer-events-none origin-center animate-seat-settle fill-none stroke-vermilion opacity-0 [transform-box:fill-box] motion-reduce:hidden"
          />
        )}
      </g>
    </g>
  )
})

function Venue({ venue, beamId }) {
  if (venue.kind === 'screen') {
    return (
      <g aria-hidden="true">
        <polygon points={venue.beam} fill={`url(#${beamId})`} />
        <path d={venue.path} strokeWidth="9" strokeLinecap="round" className="fill-none stroke-espresso" />
        <path d={venue.path} strokeWidth="3" strokeLinecap="round" className="fill-none stroke-blush" />
        <text y={venue.labelY} textAnchor="middle" className="fill-muted font-sans text-[14px] font-semibold">
          {venue.label}
        </text>
      </g>
    )
  }

  if (venue.kind === 'pitch') {
    const { x, y, width, height } = venue.pitch
    const midY = y + height / 2
    const stripe = width / 10
    return (
      <g aria-hidden="true">
        <rect x={x} y={y} width={width} height={height} rx="8" className="fill-nile-teal" />
        {Array.from({ length: 5 }, (_, index) => (
          <rect key={index} x={x + stripe * (index * 2 + 1)} y={y} width={stripe} height={height} className="fill-white/[0.06]" />
        ))}
        <g strokeWidth="2" className="fill-none stroke-white/75">
          <rect x={x + 8} y={y + 8} width={width - 16} height={height - 16} rx="2" />
          <line x1="0" y1={y + 8} x2="0" y2={y + height - 8} />
          <circle cx="0" cy={midY} r="22" />
          <rect x={x + 8} y={midY - 32} width="32" height="64" />
          <rect x={x + width - 40} y={midY - 32} width="32" height="64" />
        </g>
        <circle cx="0" cy={midY} r="2.5" className="fill-white/75" />
      </g>
    )
  }

  return (
    <g aria-hidden="true">
      <path d={venue.path} className="fill-vermilion" />
      <text y={venue.labelY} textAnchor="middle" dominantBaseline="central" className="fill-on-accent font-sans text-[16px] font-semibold">
        {venue.label}
      </text>
    </g>
  )
}

function nearestSeat(row, x) {
  if (!row) return null
  return row.seats.reduce((best, placed) => (Math.abs(placed.x - x) < Math.abs(best.x - x) ? placed : best))
}

function defaultFocusSeat(layout, heldIds) {
  const row = layout.rows[layout.idealRow] ?? layout.rows[0]
  if (!row) return null
  const free = row.seats.filter((placed) => !isSeatTaken(placed.seat, heldIds))
  return nearestSeat({ seats: free.length > 0 ? free : row.seats }, 0)
}

function SeatMapCanvas({ layout, selectedIds, heldIds, onToggle, onHover, label }) {
  const beamId = useId()
  const seatRefs = useRef(new Map())
  const [focusId, setFocusId] = useState(null)

  const positions = useMemo(() => {
    const map = new Map()
    layout.rows.forEach((row, rowIndex) => row.seats.forEach((placed, index) => map.set(placed.seat.seatId, { rowIndex, index })))
    return map
  }, [layout])

  const activeId = positions.has(focusId) ? focusId : defaultFocusSeat(layout, heldIds)?.seat.seatId

  // Seats get stable callbacks that read the latest props, so memoised seats stay untouched between renders.
  const latest = useRef({ layout, positions, heldIds, onToggle, onHover })
  useLayoutEffect(() => {
    latest.current = { layout, positions, heldIds, onToggle, onHover }
  })

  const registerRef = useCallback((seatId, node) => {
    seatRefs.current.set(seatId, node)
    return () => seatRefs.current.delete(seatId)
  }, [])

  const toggle = useCallback((seat) => latest.current.onToggle(seat), [])
  const hover = useCallback((placed) => latest.current.onHover(placed), [])

  const focusSeat = useCallback((placed) => {
    setFocusId(placed.seat.seatId)
    latest.current.onHover(placed)
  }, [])

  // Roving focus: one tab stop for the whole map, arrows move between seats.
  const handleKeyDown = useCallback((event, placed) => {
    const { layout, positions, heldIds, onToggle } = latest.current
    const { rowIndex, index } = positions.get(placed.seat.seatId)
    const row = layout.rows[rowIndex]
    let target = null
    switch (event.key) {
      case 'ArrowRight':
        target = row.seats[index + 1]
        break
      case 'ArrowLeft':
        target = row.seats[index - 1]
        break
      case 'ArrowDown':
        target = nearestSeat(layout.rows[rowIndex + 1], placed.x)
        break
      case 'ArrowUp':
        target = nearestSeat(layout.rows[rowIndex - 1], placed.x)
        break
      case 'Home':
        target = row.seats[0]
        break
      case 'End':
        target = row.seats[row.seats.length - 1]
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (!isSeatTaken(placed.seat, heldIds)) onToggle(placed.seat)
        return
      case 'Escape':
        event.currentTarget.blur()
        return
      default:
        return
    }
    event.preventDefault()
    if (!target) return
    setFocusId(target.seat.seatId)
    seatRefs.current.get(target.seat.seatId)?.focus()
  }, [])

  return (
    <svg viewBox={layout.viewBox} role="group" aria-label={label} className="block h-auto w-full touch-pan-x touch-pan-y select-none">
      <defs>
        <linearGradient id={beamId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="[stop-color:var(--color-vermilion)]" stopOpacity="0.16" />
          <stop offset="1" className="[stop-color:var(--color-vermilion)]" stopOpacity="0" />
        </linearGradient>
      </defs>

      <Venue venue={layout.venue} beamId={beamId} />

      {layout.rows.map((row) => (
        <g key={row.label} role="group" aria-label={`Row ${row.label}`}>
          {row.band && (
            <path d={row.band} strokeWidth={layout.rowGap - 6} strokeLinecap="round" aria-hidden="true" className="fill-none stroke-surface-container-low" />
          )}
          {row.labels.map((point, index) => (
            <text
              key={index}
              x={point.x}
              y={point.y}
              textAnchor="middle"
              dominantBaseline="central"
              aria-hidden="true"
              className="fill-muted font-sans text-[13px] font-semibold"
            >
              {row.label}
            </text>
          ))}
          {row.seats.map((placed) => (
            <Seat
              key={placed.seat.seatId}
              placed={placed}
              layout={layout}
              state={getSeatState(placed.seat, selectedIds, heldIds)}
              isActive={placed.seat.seatId === activeId}
              onToggle={toggle}
              onHover={hover}
              onKeyDown={handleKeyDown}
              onFocusSeat={focusSeat}
              registerRef={registerRef}
            />
          ))}
        </g>
      ))}

      {layout.sectionLabels.map((section) => (
        <text
          key={section.name}
          x={section.x}
          y={section.y}
          textAnchor="middle"
          dominantBaseline="central"
          aria-hidden="true"
          className="fill-muted/80 font-sans text-[13px]"
        >
          {section.name}
        </text>
      ))}
    </svg>
  )
}

export default SeatMapCanvas
