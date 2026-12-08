import { Link } from 'react-router'
import { formatCountdown, formatEventDate, formatPrice } from '../../lib/format.js'
import Icon from '../ui/Icon.jsx'
import SeatAvailability from './SeatAvailability.jsx'

const panel = 'rounded-2xl border border-white/15 bg-night/60 p-4 shadow-2xl backdrop-blur-md sm:p-5'

// The hero shows the featured event's photo behind this panel, so the panel itself stays text-only.
function FeaturedEventCard({ event, isLoading }) {
  if (isLoading) {
    return (
      <div aria-hidden="true" className={`${panel} flex animate-pulse flex-col gap-3`}>
        <div className="h-4 w-24 rounded-full bg-white/15" />
        <div className="h-6 w-3/4 rounded bg-white/15" />
        <div className="h-4 w-1/2 rounded bg-white/10" />
        <div className="mt-2 h-11 w-full rounded-lg bg-white/10" />
      </div>
    )
  }

  if (!event) return null

  const countdown = formatCountdown(event.eventDate)

  return (
    <article aria-labelledby="featured-event-title" className={`${panel} flex flex-col gap-3 text-blush`}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-[11px] leading-[14px] font-semibold tracking-[0.08em] text-white uppercase">
          <span className="size-2 rounded-full bg-vermilion" aria-hidden="true" />
          {countdown === 'Tonight' ? 'Featured tonight' : 'Next up'}
        </span>
        <SeatAvailability availableSeats={event.availableSeats} />
      </div>

      <div>
        <h2 id="featured-event-title" className="text-lg leading-6 font-semibold text-white sm:text-[22px] sm:leading-7">
          {event.title}
        </h2>
        <p className="mt-1 flex items-center gap-1 text-sm text-blush/80">
          <Icon name="location_on" className="text-[16px]" />
          <span className="truncate">{event.location}</span>
        </p>
      </div>

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="flex items-center gap-1">
          <Icon name="event" className="text-[16px]" />
          <time dateTime={event.eventDate}>{formatEventDate(event.eventDate)}</time>
        </span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs font-semibold text-white">{countdown}</span>
      </p>

      <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-3">
        <p className="text-xs text-blush/80">
          From{' '}
          <span className="block font-mono text-base font-semibold text-white tabular-nums">{formatPrice(event.ticketPrice)}</span>
        </p>
        <Link
          to={`/events/${event.eventId}`}
          className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-vermilion px-5 text-sm font-semibold tracking-[0.01em] whitespace-nowrap text-on-accent transition-colors duration-[120ms] ease-out hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-night focus-visible:outline-none"
        >
          Book Seats
          <Icon name="arrow_forward" className="text-[18px]" />
        </Link>
      </div>
    </article>
  )
}

export default FeaturedEventCard
