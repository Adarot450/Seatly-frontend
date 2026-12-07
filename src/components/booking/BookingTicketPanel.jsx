import { formatPrice } from '../../lib/format.js'
import { bookingCode, ticketPayload } from '../../lib/seats.js'
import QrCode from '../ui/QrCode.jsx'
import { SeatChips } from './ReviewDetails.jsx'

const labelClass = 'text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-muted uppercase'

function BookingTicketPanel({ booking }) {
  const isCancelled = booking.status === 'Cancelled'
  const count = booking.seats.length

  return (
    <section aria-labelledby="ticket-title" className="overflow-hidden rounded-xl border border-outline-variant bg-white lg:sticky lg:top-[96px]">
      <div className="flex items-center justify-between gap-2 bg-vermilion px-6 py-4 text-white">
        <h2 id="ticket-title" className="font-sans text-base leading-6 font-semibold">
          Digital Ticket
        </h2>
        <span className="font-mono text-xs tabular-nums">
          Admits {count} {count === 1 ? 'guest' : 'guests'}
        </span>
      </div>

      <div className="flex flex-col gap-4 p-6">
        <dl className="flex flex-col gap-1">
          <dt className={labelClass}>Booking Code</dt>
          <dd className="font-mono text-sm font-semibold">#{bookingCode(booking.bookingId)}</dd>
        </dl>

        <div className="relative mx-auto rounded-xl border border-outline-variant p-3">
          <QrCode
            value={ticketPayload(booking.bookingId)}
            label={`QR ticket for booking ${bookingCode(booking.bookingId)}`}
            className={`size-48 ${isCancelled ? 'opacity-20' : ''}`}
          />
          {isCancelled && (
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tracking-[0.08em] text-error uppercase">
              Void
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className={labelClass}>Assigned Seats ({count})</h3>
          <SeatChips seats={booking.seats} />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-3">
          <span className="text-xs text-muted">Show this code at the entrance for all seats</span>
          <span className="font-mono text-xs font-semibold tabular-nums">{formatPrice(booking.totalPrice)}</span>
        </div>
      </div>
    </section>
  )
}

export default BookingTicketPanel
