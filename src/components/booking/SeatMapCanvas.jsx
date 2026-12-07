import { useId, useState } from 'react'

const seatFill = {
  available: 'fill-muted stroke-outline-variant/40 group-hover/seat:fill-blush group-hover/seat:stroke-white group-focus-visible/seat:fill-blush group-focus-visible/seat:stroke-white',
  selected: 'fill-brand-red stroke-white',
  booked: 'fill-white/5 stroke-transparent',
}

const seatMotion =
  'origin-center [transform-box:fill-box] transition-transform duration-150 ease-out motion-reduce:transition-none'

const seatScale = {
  available: 'group-hover/seat:scale-125 group-focus-visible/seat:scale-125',
  selected: 'scale-[1.12] animate-seat-pop group-hover/seat:scale-125 motion-reduce:animate-none',
  booked: '',
}

function getSeatState(seat, selectedIds) {
  if (seat.isBooked) return 'booked'
  return selectedIds.has(seat.seatId) ? 'selected' : 'available'
}

function SeatShape({ size, state }) {
  const half = size / 2
  const backHeight = size * 0.36
  const cushionTop = -half + size * 0.44
  return (
    <>
      <rect x={-half} y={-half} width={size} height={backHeight} rx={size * 0.18} className={`${seatFill[state]} opacity-80`} strokeWidth="1" />
      <rect x={-half} y={cushionTop} width={size} height={size * 0.56} rx={size * 0.2} className={seatFill[state]} strokeWidth="1" />
      {state === 'selected' && (
        <path
          d={`M ${-size * 0.2} ${cushionTop + size * 0.28} l ${size * 0.14} ${size * 0.14} l ${size * 0.26} ${-size * 0.28}`}
          className="fill-none stroke-white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {state === 'booked' && (
        <path
          d={`M ${-size * 0.18} ${cushionTop + size * 0.12} l ${size * 0.36} ${size * 0.32} m 0 ${-size * 0.32} l ${-size * 0.36} ${size * 0.32}`}
          className="fill-none stroke-white/25"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </>
  )
}

function Seat({ placed, size, state, onToggle, onHover }) {
  const { seat, x, y, rotation } = placed
  const interactive = state !== 'booked'
  const toggle = () => interactive && onToggle(seat)

  return (
    <g
      transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}
      role="button"
      tabIndex={interactive ? 0 : -1}
      aria-pressed={interactive ? state === 'selected' : undefined}
      aria-disabled={!interactive}
      aria-label={`Row ${seat.rowLabel}, seat ${seat.seatNumber}, ${state}`}
      className={`group/seat rounded-full outline-none ${interactive ? 'cursor-pointer' : 'cursor-not-allowed'}`}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          toggle()
        }
      }}
      onPointerEnter={() => onHover(placed)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(placed)}
      onBlur={() => onHover(null)}
    >
      <circle r={size * 0.85} className="fill-transparent" />
      <g transform={`rotate(${rotation.toFixed(2)})`}>
        <g className={`${seatMotion} ${seatScale[state]}`}>
          <SeatShape size={size} state={state} />
        </g>
      </g>
    </g>
  )
}

function SeatTooltip({ placed, size, state, price }) {
  const title = `Row ${placed.seat.rowLabel} · Seat ${placed.seat.seatNumber}`
  const detail = state === 'booked' ? 'Already booked' : price
  const width = Math.max(title.length, detail.length) * 6.6 + 22
  return (
    <g transform={`translate(${placed.x.toFixed(2)} ${(placed.y - size - 12).toFixed(2)})`} className="pointer-events-none" aria-hidden="true">
      <rect x={-width / 2} y={-36} width={width} height={34} rx={9} className="fill-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]" />
      <path d="M -6 -2.5 L 0 4 L 6 -2.5 Z" className="fill-white" />
      <text y={-23} textAnchor="middle" className="fill-espresso font-sans text-[11px] font-semibold">
        {title}
      </text>
      <text y={-10} textAnchor="middle" className={`font-mono text-[10px] ${state === 'booked' ? 'fill-muted' : 'fill-vermilion font-semibold'}`}>
        {detail}
      </text>
    </g>
  )
}

function SeatMapCanvas({ layout, selectedIds, onToggle, price, screenLabel }) {
  const gradientId = useId()
  const [hovered, setHovered] = useState(null)
  const hoveredState = hovered ? getSeatState(hovered.seat, selectedIds) : null

  return (
    <svg viewBox={layout.viewBox} role="group" aria-label="Venue seat map" className="mx-auto block h-auto w-full select-none">
      <defs>
        <radialGradient id={`${gradientId}-cone`} gradientUnits="userSpaceOnUse" cx="0" cy={layout.cone.cy} r={layout.cone.radius}>
          <stop offset="0" className="[stop-color:var(--color-brand-red)]" stopOpacity="0.45" />
          <stop offset={layout.cone.fadeEnd} className="[stop-color:var(--color-brand-red)]" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cy={layout.cone.cy} r={layout.cone.radius} fill={`url(#${gradientId}-cone)`} aria-hidden="true" />

      <g aria-hidden="true">
        <path d={layout.stage.path} strokeWidth={layout.stage.thickness} strokeLinecap="round" className="fill-none stroke-brand-red drop-shadow-[0_0_16px_rgba(184,51,36,0.85)]" />
        <path d={layout.stage.path} strokeWidth="2" className="fill-none stroke-white/40" />
        <text y={layout.stage.labelY} textAnchor="middle" className="fill-white font-sans text-[11px] font-semibold tracking-[0.3em] uppercase">
          {screenLabel}
        </text>
      </g>

      {layout.rows.map((row) => (
        <g key={row.label} role="group" aria-label={`Row ${row.label}`}>
          {row.labels.map((point, index) => (
            <text
              key={index}
              x={point.x}
              y={point.y}
              textAnchor="middle"
              dominantBaseline="central"
              aria-hidden="true"
              className="fill-outline-variant/70 font-mono text-[10px]"
            >
              {row.label}
            </text>
          ))}
          {row.seats.map((placed) => (
            <Seat
              key={placed.seat.seatId}
              placed={placed}
              size={layout.seatSize}
              state={getSeatState(placed.seat, selectedIds)}
              onToggle={onToggle}
              onHover={setHovered}
            />
          ))}
        </g>
      ))}

      {layout.sectionLabels.map((label) => (
        <text
          key={label.name}
          x={label.x}
          y={label.y}
          textAnchor="middle"
          dominantBaseline="central"
          aria-hidden="true"
          className="fill-outline-variant/60 font-sans text-[10px] font-semibold tracking-[0.25em] uppercase"
        >
          {label.name}
        </text>
      ))}

      {hovered && <SeatTooltip placed={hovered} size={layout.seatSize} state={hoveredState} price={price} />}
    </svg>
  )
}

export default SeatMapCanvas
