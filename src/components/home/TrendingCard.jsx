import { useState } from 'react'
import { Link } from 'react-router'
import { formatDateStamp, formatEventTime, formatPrice } from '../../lib/format.js'
import { categoryInk, isSellingFast } from '../../lib/homeEvents.js'
import Icon from '../ui/Icon.jsx'

const SEGMENTS = 24

// Filled squares are seats still free. A hall with any booking never looks completely full of free seats.
function SeatBar({ availableSeats, totalSeats }) {
  if (!totalSeats) return null
  let free = Math.ceil((availableSeats / totalSeats) * SEGMENTS)
  if (availableSeats < totalSeats) free = Math.min(free, SEGMENTS - 1)

  return (
    <div aria-hidden="true" className="flex gap-0.5">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} className={`h-2.5 flex-1 border border-espresso ${i < free ? 'bg-espresso' : ''}`} />
      ))}
    </div>
  )
}

function TrendingCard({ event }) {
  const [imageFailed, setImageFailed] = useState(false)
  const stamp = formatDateStamp(event.eventDate)

  return (
    <Link
      to={`/events/${event.eventId}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-espresso bg-surface shadow-[5px_6px_0_var(--color-espresso)] focus-visible:ring-4 focus-visible:ring-vermilion/50 focus-visible:outline-none motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:hover:-translate-y-1"
    >
      <div className={`relative h-40 overflow-hidden ${categoryInk(event.category).bg}`}>
        {event.imageUrl && !imageFailed && (
          <img
            src={event.imageUrl}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="size-full object-cover opacity-50 mix-blend-multiply"
          />
        )}
        <span aria-hidden="true" className="absolute -bottom-3 left-3 font-display text-6xl leading-none font-extrabold text-white/35 uppercase">
          {event.category}
        </span>
        <span className="absolute top-3 left-3 rounded bg-black/35 px-2 py-1 font-mono text-[10px] font-bold tracking-widest text-white uppercase">
          {event.category}
        </span>
        <time
          dateTime={event.eventDate}
          className="absolute top-3 right-3 flex rotate-3 flex-col items-center rounded-md border border-espresso bg-surface px-2.5 py-1"
        >
          <span className="font-display text-2xl leading-none font-extrabold">{stamp.day}</span>
          <span className="font-mono text-[10px] font-bold tracking-widest uppercase">{stamp.month}</span>
        </time>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="line-clamp-2 font-display text-2xl leading-none font-extrabold uppercase">{event.title}</h3>
          <p className="mt-1.5 truncate text-xs text-muted">
            {event.location} · {stamp.weekday} {formatEventTime(event.eventDate)}
          </p>
        </div>
        <div className="mt-auto flex flex-col gap-1.5">
          <div className="flex min-h-6 items-end justify-between gap-2">
            <p className="font-mono text-xs tabular-nums">
              {event.availableSeats}
              {event.totalSeats ? ` of ${event.totalSeats}` : ''} seats left
            </p>
            {isSellingFast(event) && (
              <span className="rounded bg-vermilion px-2 py-1 font-mono text-[10px] font-bold tracking-widest text-on-accent uppercase">
                Selling fast
              </span>
            )}
          </div>
          <SeatBar availableSeats={event.availableSeats} totalSeats={event.totalSeats} />
        </div>
        <div className="flex items-center justify-between gap-2 border-t border-dashed border-espresso pt-3">
          <span className="font-mono font-bold tabular-nums">{formatPrice(event.ticketPrice)}</span>
          <span className="flex items-center gap-1 text-sm font-semibold text-vermilion">
            Pick seats
            <Icon name="arrow_forward" className="text-[18px] motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  )
}

export default TrendingCard
