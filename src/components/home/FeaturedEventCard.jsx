import { Link } from 'react-router'
import { formatEventDate, formatPrice, toDateParam } from '../../lib/format.js'
import Icon from '../ui/Icon.jsx'
import EventImage from './EventImage.jsx'
import SeatAvailability from './SeatAvailability.jsx'

function isTonight(iso) {
  return toDateParam(new Date(iso)) === toDateParam(new Date())
}

function FeaturedEventCard({ event, isLoading }) {
  if (isLoading) {
    return (
      <div aria-hidden="true" className="animate-pulse overflow-hidden rounded-xl border border-outline-variant bg-white shadow-xl">
        <div className="aspect-[16/9] w-full bg-surface-container" />
        <div className="flex flex-col gap-4 p-6">
          <div className="h-5 w-32 rounded-full bg-surface-container" />
          <div className="h-7 w-3/4 rounded bg-surface-container" />
          <div className="h-4 w-1/2 rounded bg-surface-container" />
          <div className="mt-2 h-11 w-full rounded bg-surface-container" />
        </div>
      </div>
    )
  }

  if (!event) return null

  return (
    <article className="overflow-hidden rounded-xl border border-outline-variant bg-white text-espresso shadow-xl">
      <EventImage src={event.imageUrl} alt={event.title} className="aspect-[16/9] w-full" />
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-surface-container px-3 py-1 text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
            {isTonight(event.eventDate) ? 'Featured Tonight' : 'Next Up'}
          </span>
          <SeatAvailability availableSeats={event.availableSeats} />
        </div>
        <div>
          <h2 className="text-[22px] leading-7 font-semibold tracking-[-0.005em]">{event.title}</h2>
          <p className="mt-1 text-sm text-muted">
            {event.category} · {event.location}
          </p>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-outline-variant pt-4">
          <div>
            <time dateTime={event.eventDate} className="block text-xs leading-4 tracking-[0.01em] text-muted">
              {formatEventDate(event.eventDate)}
            </time>
            <span className="font-mono text-sm leading-5 font-semibold tracking-[0.02em] tabular-nums">
              {formatPrice(event.ticketPrice)}
            </span>
          </div>
          <Link
            to={`/events/${event.eventId}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-vermilion px-6 text-sm font-semibold tracking-[0.01em] whitespace-nowrap text-white transition-colors duration-[120ms] ease-out hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            View Event
            <Icon name="arrow_forward" className="text-[18px]" />
          </Link>
        </div>
      </div>
    </article>
  )
}

export default FeaturedEventCard
