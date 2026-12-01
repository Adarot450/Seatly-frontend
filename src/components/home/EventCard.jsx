import { Link } from 'react-router'
import { formatEventDate, formatPrice } from '../../lib/format.js'
import EventImage from './EventImage.jsx'
import SeatAvailability from './SeatAvailability.jsx'

function EventCard({ event }) {
  return (
    <Link
      to={`/events/${event.eventId}/book`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-white transition-colors duration-[120ms] ease-out hover:border-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
    >
      <EventImage src={event.imageUrl} alt={event.title} className="h-48 w-full" />
      <div className="flex flex-1 flex-col justify-between gap-4 p-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
              {event.category}
            </span>
            <SeatAvailability availableSeats={event.availableSeats} />
          </div>
          <h3 className="font-sans text-lg leading-[26px] font-semibold text-espresso transition-colors group-hover:text-vermilion">
            {event.title}
          </h3>
          <p className="text-xs leading-4 tracking-[0.01em] text-muted">{event.location}</p>
        </div>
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
    <div aria-hidden="true" className="flex h-full animate-pulse flex-col overflow-hidden rounded-xl border border-outline-variant bg-white">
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
