import { formatEventDate, formatPrice } from '../../lib/format.js'
import EventImage from '../home/EventImage.jsx'

function describeSeats(seats) {
  const rows = new Map()
  for (const seat of seats) {
    if (!rows.has(seat.rowLabel)) rows.set(seat.rowLabel, [])
    rows.get(seat.rowLabel).push(seat.seatNumber)
  }
  return [...rows].map(([row, numbers]) => `Row ${row} · ${numbers.join(', ')}`)
}

function Detail({ label, children, valueClass = '' }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-muted uppercase">{label}</dt>
      <dd className={`text-sm leading-5 font-semibold ${valueClass}`}>{children}</dd>
    </div>
  )
}

function BookingDetailsCard({ booking }) {
  return (
    <section
      aria-labelledby="booking-event-title"
      className="flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-white sm:flex-row"
    >
      <EventImage src={booking.eventImageUrl} alt={booking.eventTitle} className="h-48 w-full shrink-0 sm:h-auto sm:w-56" />
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-6">
        <div className="flex flex-col gap-1 border-b border-outline-variant pb-4">
          <span className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">
            {booking.eventCategory} · Reserved seating
          </span>
          <h2 id="booking-event-title" className="font-sans text-xl leading-7 font-bold">
            {booking.eventTitle}
          </h2>
          <p className="text-sm leading-5 text-muted">{booking.eventLocation}</p>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          <Detail label="Date & Time">
            <time dateTime={booking.eventDate}>{formatEventDate(booking.eventDate)}</time>
          </Detail>
          <Detail label={`Seats (${booking.seats.length})`} valueClass="font-mono">
            {describeSeats(booking.seats).map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </Detail>
          <Detail label="Total Reserved" valueClass="font-mono text-vermilion tabular-nums">
            {formatPrice(booking.totalPrice)}
          </Detail>
          <Detail label="Booking Fees" valueClass="font-mono text-nile-teal tabular-nums">
            {formatPrice(0)}
          </Detail>
        </dl>
      </div>
    </section>
  )
}

export default BookingDetailsCard
