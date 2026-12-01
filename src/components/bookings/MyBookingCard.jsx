import { formatEventDate, formatPrice } from '../../lib/format.js'
import { bookingCode, formatSeatList } from '../../lib/seats.js'
import EventImage from '../home/EventImage.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

const pillBase = 'rounded-full px-2.5 py-0.5 text-[11px] leading-[14px] font-semibold tracking-[0.03em] whitespace-nowrap'

const pillTone = {
  Confirmed: 'bg-secondary-container text-on-secondary-container',
  Cancelled: 'bg-error-container text-on-error-container',
  Past: 'bg-surface-container text-muted',
}

function MyBookingCard({ booking, isPast, onCancel }) {
  const isCancelled = booking.status === 'Cancelled'
  const canCancel = !isCancelled && !isPast
  const count = booking.seats.length
  const titleId = `booking-${booking.bookingId}-title`

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col justify-between gap-6 rounded-xl border border-outline-variant bg-white p-6 md:flex-row md:items-center"
    >
      <div className="flex min-w-0 items-center gap-4">
        <EventImage src={booking.eventImageUrl} alt={booking.eventTitle} className="h-24 w-20 shrink-0 rounded-lg" />
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`${pillBase} ${pillTone[booking.status] ?? pillTone.Past}`}>Booking: {booking.status}</span>
            {isPast && !isCancelled && <span className={`${pillBase} ${pillTone.Past}`}>Event Ended</span>}
            <span className="font-mono text-xs text-muted">#{bookingCode(booking.bookingId)}</span>
          </div>
          <h2 id={titleId} className="font-sans text-lg leading-6 font-semibold">
            {booking.eventTitle}
          </h2>
          <p className="text-sm leading-5 text-muted">
            {booking.eventLocation} · <time dateTime={booking.eventDate}>{formatEventDate(booking.eventDate)}</time>
          </p>
          <p className="font-mono text-xs leading-5 text-balance tabular-nums">
            {formatSeatList(booking.seats)} · {formatPrice(booking.totalPrice)} · Admits {count}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {isCancelled ? (
          <Button to={`/bookings/${booking.bookingId}`}>View Booking</Button>
        ) : (
          <Button variant="primary" to={`/bookings/${booking.bookingId}`}>
            <Icon name="qr_code_2" className="text-[18px]" />
            View QR Ticket
          </Button>
        )}
        {canCancel && (
          <Button variant="danger" onClick={() => onCancel(booking)}>
            Cancel
          </Button>
        )}
      </div>
    </article>
  )
}

export function MyBookingCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse items-center gap-4 rounded-xl border border-outline-variant bg-white p-6">
      <div className="h-24 w-20 shrink-0 rounded-lg bg-surface-container" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="h-4 w-48 rounded bg-surface-container" />
        <div className="h-5 w-64 max-w-full rounded bg-surface-container" />
        <div className="h-4 w-56 max-w-full rounded bg-surface-container-low" />
      </div>
    </div>
  )
}

export default MyBookingCard
