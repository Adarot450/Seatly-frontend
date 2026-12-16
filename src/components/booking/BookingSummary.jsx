import { formatEventDate, formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING, seatLabel } from '../../lib/seats.js'
import EventImage from '../home/EventImage.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import HoldCountdown from './HoldCountdown.jsx'

function pluralSeats(count) {
  return `${count} ${count === 1 ? 'Seat' : 'Seats'}`
}

function BookingSummary({ event, selectedSeats, holdExpiresAt, onRemoveSeat, onClear, onReview }) {
  const count = selectedSeats.length
  const total = count * event.ticketPrice

  return (
    <aside
      aria-label="Reservation summary"
      className="hidden flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6 lg:sticky lg:top-[96px] lg:flex"
    >
      <div className="flex gap-4 border-b border-outline-variant pb-4">
        <EventImage src={event.imageUrl} alt={event.title} className="size-16 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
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
          {count > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="rounded-md px-2 py-1 text-xs leading-4 font-semibold text-vermilion transition-colors hover:bg-surface-container focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
            >
              Clear all
            </button>
          )}
        </div>
        {count === 0 ? (
          <p className="text-sm leading-5 text-muted">
            Choose up to {MAX_SEATS_PER_BOOKING} seats. Click a seat on the plan to select it.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {selectedSeats.map((seat) => (
              <li key={seat.seatId}>
                <button
                  type="button"
                  onClick={() => onRemoveSeat(seat)}
                  aria-label={`Remove row ${seat.rowLabel}, seat ${seat.seatNumber}`}
                  className="inline-flex items-center gap-1 rounded-md bg-surface-container px-2 py-1 font-mono text-[11px] max-sm:text-xs leading-4 text-espresso transition-colors hover:bg-blush focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
                >
                  {seatLabel(seat)}
                  <Icon name="close" className="text-[12px] text-muted" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {count > 0 && <HoldCountdown expiresAt={holdExpiresAt} />}

      <dl className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs leading-4 text-muted">
          <dt>
            {count} × {formatPrice(event.ticketPrice)}
          </dt>
          <dd className="font-mono font-semibold text-espresso tabular-nums">{formatPrice(total)}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="font-sans text-base font-semibold">Total</dt>
          <dd className="font-headline text-2xl leading-[30px] font-bold text-vermilion tabular-nums">{formatPrice(total)}</dd>
        </div>
      </dl>

      <Button variant="primary" className="w-full" disabled={count === 0} onClick={onReview}>
        {count === 0 ? 'Review seats' : `Review ${pluralSeats(count).toLowerCase()}`}
      </Button>

      <p className="text-center text-[11px] max-sm:text-xs leading-4 text-muted">
        Zero booking fees. One digital QR ticket covers all your seats.
      </p>
    </aside>
  )
}

export function BookingSummarySkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6">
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
