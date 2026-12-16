import { Link } from 'react-router'
import { formatDateStamp, formatEventDate, formatPrice } from '../../lib/format.js'
import EventImage from './EventImage.jsx'
import SeatAvailability from './SeatAvailability.jsx'
import SeatBar from './SeatBar.jsx'
import { isSellingFast } from '../../lib/homeEvents.js'

// Cards that know the hall size (home page) also get a stamped date and a seat bar.
function EventCard({ event }) {
  const stamp = event.totalSeats > 0 ? formatDateStamp(event.eventDate) : null

  return (
    <Link
      to={`/events/${event.eventId}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface transition-colors duration-[120ms] ease-out hover:border-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
    >
      <div className="relative">
        <div className="h-48 overflow-hidden">
          <EventImage
            src={event.imageUrl}
            alt={event.title}
            className="size-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-110"
          />
        </div>
        {stamp && (
          <span aria-hidden="true" className="absolute top-3 right-3 flex rotate-3 flex-col items-center rounded-lg border border-outline-variant bg-surface px-3 py-1 shadow-lg">
            <span className="font-headline text-2xl leading-6 font-bold">{stamp.day}</span>
            <span className="text-[10px] max-sm:text-xs font-semibold tracking-wider text-vermilion uppercase">{stamp.month}</span>
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
              {event.category}
            </span>
            {isSellingFast(event) ? (
              <span className="rounded-full bg-vermilion px-2.5 py-0.5 text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] whitespace-nowrap text-on-accent">
                Selling fast · {event.availableSeats} left
              </span>
            ) : (
              <SeatAvailability availableSeats={event.availableSeats} />
            )}
          </div>
          <h3 className="font-sans text-lg leading-[26px] font-semibold text-espresso transition-colors group-hover:text-vermilion">
            {event.title}
          </h3>
          <p className="text-xs leading-4 tracking-[0.01em] text-muted">{event.location}</p>
        </div>
        {stamp && <SeatBar availableSeats={event.availableSeats} totalSeats={event.totalSeats} />}
        <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2">
          <time dateTime={event.eventDate} className="text-xs leading-4 tracking-[0.01em] text-muted">
            {formatEventDate(event.eventDate)}
          </time>
          <span className="font-mono text-sm leading-5 font-semibold tracking-[0.02em] tabular-nums">
            {formatPrice(event.ticketPrice)}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function EventCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full skeleton flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface">
      <div className="h-48 w-full bg-surface-container" />
      <div className="flex flex-col gap-3 p-6">
        <div className="h-5 w-3/4 rounded bg-surface-container" />
        <div className="h-3 w-1/2 rounded bg-surface-container" />
        <div className="mt-4 h-3 w-full rounded bg-surface-container" />
      </div>
    </div>
  )
}

export default EventCard
