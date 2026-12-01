import { formatEventDate, formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING } from '../../lib/seats.js'
import EventImage from '../home/EventImage.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

function pluralSeats(count) {
  return `${count} ${count === 1 ? 'Seat' : 'Seats'}`
}

function BookingSummary({ event, selectedSeats, notice, onRemoveSeat, onReview }) {
  const count = selectedSeats.length
  const total = count * event.ticketPrice

  return (
    <aside
      aria-label="Reservation summary"
      className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-white p-6 lg:sticky lg:top-[96px]"
    >
      <div className="flex gap-4 border-b border-outline-variant pb-4">
        <EventImage src={event.imageUrl} alt={event.title} className="size-16 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
            {event.category}
          </span>
          <h2 className="truncate font-sans text-base leading-6 font-semibold">{event.title}</h2>
          <p className="text-xs leading-4 tracking-[0.01em] text-muted">
            <time dateTime={event.eventDate}>{formatEventDate(event.eventDate)}</time> · {event.location}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-outline-variant pb-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-sans text-sm leading-5 font-semibold">Selected Seats</h3>
          <span aria-live="polite" className="text-xs leading-4 font-semibold text-vermilion tabular-nums">
            {pluralSeats(count)}
          </span>
        </div>
        {count === 0 ? (
          <p className="text-xs leading-4 text-muted">Pick up to {MAX_SEATS_PER_BOOKING} seats on the map.</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {selectedSeats.map((seat) => (
              <li key={seat.seatId}>
                <button
                  type="button"
                  onClick={() => onRemoveSeat(seat)}
                  aria-label={`Remove row ${seat.rowLabel}, seat ${seat.seatNumber}`}
                  className="inline-flex items-center gap-1 rounded-md bg-surface-container px-2 py-1 font-mono text-[11px] leading-4 text-espresso transition-colors hover:bg-blush focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
                >
                  Row {seat.rowLabel} · Seat {seat.seatNumber}
                  <Icon name="close" className="text-[12px] text-muted" />
                </button>
              </li>
            ))}
          </ul>
        )}
        {notice && (
          <p role="status" className="text-xs leading-4 font-medium text-on-warning-container">
            {notice}
          </p>
        )}
      </div>

      <dl className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs leading-4 text-muted">
          <dt>
            {count} × Standard Seat ({formatPrice(event.ticketPrice)})
          </dt>
          <dd className="font-mono font-semibold text-espresso tabular-nums">{formatPrice(total)}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="font-sans text-base font-semibold">Total</dt>
          <dd className="font-headline text-2xl leading-[30px] font-bold text-vermilion tabular-nums">{formatPrice(total)}</dd>
        </div>
      </dl>

      <Button variant="primary" className="w-full" disabled={count === 0} onClick={onReview}>
        {count === 0 ? 'Select seats to continue' : `Review ${pluralSeats(count)} · ${formatPrice(total)}`}
      </Button>

      <p className="text-center text-[11px] leading-4 text-muted">
        Zero booking fees. One digital QR ticket covers all your seats.
      </p>
    </aside>
  )
}

export function BookingSummarySkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-4 rounded-xl border border-outline-variant bg-white p-6">
      <div className="flex gap-4">
        <div className="size-16 rounded-lg bg-surface-container" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-3 w-1/3 rounded bg-surface-container" />
          <div className="h-4 w-2/3 rounded bg-surface-container" />
        </div>
      </div>
      <div className="h-16 rounded bg-surface-container" />
      <div className="h-11 rounded-lg bg-surface-container" />
    </div>
  )
}

export default BookingSummary
