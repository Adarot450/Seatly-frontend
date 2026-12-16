import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { BookingPageShell, EventLoadError, bookingGridClass } from '../components/booking/BookingPageStates.jsx'
import EventAbout from '../components/events/EventAbout.jsx'
import EventTicketPanel, { EventTicketPanelSkeleton } from '../components/events/EventTicketPanel.jsx'
import EventImage from '../components/home/EventImage.jsx'
import Icon from '../components/ui/Icon.jsx'
import { useEvent } from '../hooks/useEvent.js'
import { categories } from '../lib/categories.js'
import { formatEventDateLong, formatPrice } from '../lib/format.js'
import { hasEventStarted } from '../lib/seats.js'

function BackButton({ className = '' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const hasHistory = location.key !== 'default'

  return (
    <button
      type="button"
      onClick={() => (hasHistory ? navigate(-1) : navigate('/events'))}
      className={`tap inline-flex items-center gap-1 self-start rounded text-sm font-semibold tracking-[0.01em] text-muted transition-colors duration-120 hover:text-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${className}`}
    >
      <Icon name="arrow_back" className="text-[18px]" />
      Back
    </button>
  )
}

function Fact({ icon, label, children }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-vermilion">
        <Icon name={icon} className="text-[20px]" />
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-xs leading-4 tracking-[0.01em] text-muted">{label}</dt>
        <dd className="text-sm leading-5 font-semibold text-espresso">{children}</dd>
      </div>
    </div>
  )
}

function EventDetails({ event }) {
  const categoryIcon = categories.find((category) => category.value === event.category)?.icon ?? 'confirmation_number'

  return (
    <article className="flex min-w-0 flex-col gap-8">
      <EventImage
        src={event.imageUrl}
        alt={event.title}
        className="h-[240px] w-full rounded-xl border border-outline-variant sm:h-[360px]"
      />

      <header className="flex flex-col gap-3">
        <span className="inline-flex items-center gap-1 self-start rounded-full bg-surface-container px-3 py-1 text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
          <Icon name={categoryIcon} className="text-[14px]" />
          {event.category}
        </span>
        <h1 className="text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]">
          {event.title}
        </h1>
      </header>

      <dl className="grid grid-cols-1 gap-4 rounded-xl border border-outline-variant bg-surface p-6 sm:grid-cols-3">
        <Fact icon="calendar_month" label="Date & time">
          <time dateTime={event.eventDate}>{formatEventDateLong(event.eventDate)}</time>
        </Fact>
        <Fact icon="location_on" label="Venue">
          {event.location}
        </Fact>
        <Fact icon="event_seat" label="Seating">
          <span className="tabular-nums">
            {event.totalRows} rows × {event.seatsPerRow} seats
          </span>
        </Fact>
        <Fact icon="payments" label="Price per seat">
          {formatPrice(event.ticketPrice)}
        </Fact>
        <Fact icon="confirmation_number" label="Seats left">
          <span className="tabular-nums">
            {event.availableSeats} of {event.totalSeats}
          </span>
        </Fact>
        <Fact icon={categoryIcon} label="Category">
          {event.category}
        </Fact>
      </dl>

      <EventAbout event={event} />
    </article>
  )
}

function EventDetailsSkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-8">
      <div className="h-[240px] w-full rounded-xl bg-surface-container sm:h-[360px]" />
      <div className="flex flex-col gap-3">
        <div className="h-5 w-24 rounded-full bg-surface-container" />
        <div className="h-9 w-2/3 rounded bg-surface-container" />
      </div>
      <div className="h-24 rounded-xl bg-surface-container" />
      <div className="flex flex-col gap-2">
        <div className="h-4 w-full rounded bg-surface-container" />
        <div className="h-4 w-5/6 rounded bg-surface-container" />
      </div>
    </div>
  )
}

function EventDetailsPage() {
  const { eventId } = useParams()
  const { event, error, isLoading, reload } = useEvent(eventId)
  const [now] = useState(() => Date.now())

  if (error) {
    return (
      <BookingPageShell>
        <BackButton className="mb-4" />
        <EventLoadError error={error} onRetry={reload} />
      </BookingPageShell>
    )
  }

  if (isLoading) {
    return (
      <BookingPageShell>
        <div className={bookingGridClass}>
          <EventDetailsSkeleton />
          <EventTicketPanelSkeleton />
        </div>
      </BookingPageShell>
    )
  }

  return (
    <BookingPageShell>
      <BackButton className="mb-4" />
      <div className={bookingGridClass}>
        <EventDetails event={event} />
        <EventTicketPanel event={event} hasStarted={hasEventStarted(event, now)} />
      </div>
    </BookingPageShell>
  )
}

export default EventDetailsPage
