import { formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING } from '../../lib/seats.js'
import SeatAvailability from '../home/SeatAvailability.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

function bookingState(event, hasStarted) {
  if (hasStarted) return { label: 'Booking closed', note: 'This event has already started, so seats can no longer be reserved.' }
  if (event.availableSeats <= 0) return { label: 'Sold out', note: 'Every seat has been booked. Check back in case of cancellations.' }
  return null
}

function EventTicketPanel({ event, hasStarted }) {
  const closed = bookingState(event, hasStarted)
  const availablePercent = event.totalSeats > 0 ? Math.round((event.availableSeats / event.totalSeats) * 100) : 0

  return (
    <aside
      aria-label="Tickets"
      className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6 lg:sticky lg:top-[96px]"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs leading-4 tracking-[0.01em] text-muted">Tickets from</span>
          <span className="font-headline text-2xl leading-[30px] font-bold text-vermilion tabular-nums">
            {formatPrice(event.ticketPrice)}
          </span>
          <span className="text-xs leading-4 tracking-[0.01em] text-muted">per seat · reserved seating</span>
        </div>
        {!hasStarted && <SeatAvailability availableSeats={event.availableSeats} />}
      </div>

      <div className="flex flex-col gap-2 border-y border-outline-variant py-4">
        <div className="flex items-center justify-between gap-2 text-xs leading-4 text-muted">
          <span>Seats left</span>
          <span className="font-mono font-semibold text-espresso tabular-nums">
            {event.availableSeats} / {event.totalSeats}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Seats left"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={availablePercent}
          className="h-2 overflow-hidden rounded-full bg-surface-container"
        >
          <div className="h-full rounded-full bg-vermilion" style={{ width: `${availablePercent}%` }} />
        </div>
      </div>

      {closed ? (
        <div className="flex flex-col gap-3">
          <Button variant="primary" className="w-full" disabled>
            {closed.label}
          </Button>
          <p className="text-center text-xs leading-4 text-muted">{closed.note}</p>
          <Button to="/events" className="w-full">
            Browse other events
          </Button>
        </div>
      ) : (
        <>
          <Button variant="primary" to={`/events/${event.eventId}/book`} className="w-full">
            Select Seats
            <Icon name="arrow_forward" className="text-[18px]" />
          </Button>
          <p className="text-center text-[11px] max-sm:text-xs leading-4 text-muted">
            Zero booking fees. Up to {MAX_SEATS_PER_BOOKING} seats per booking, one digital QR ticket.
          </p>
        </>
      )}
    </aside>
  )
}

export function EventTicketPanelSkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6">
      <div className="h-3 w-1/4 rounded bg-surface-container" />
      <div className="h-7 w-1/2 rounded bg-surface-container" />
      <div className="h-10 rounded bg-surface-container" />
      <div className="h-11 rounded-lg bg-surface-container" />
    </div>
  )
}

export default EventTicketPanel
