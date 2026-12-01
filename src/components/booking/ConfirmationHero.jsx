import { bookingCode } from '../../lib/seats.js'
import Icon from '../ui/Icon.jsx'

const pillBase = 'rounded-full px-2.5 py-0.5 text-[11px] leading-[14px] font-semibold tracking-[0.03em] whitespace-nowrap'

function ConfirmationHero({ booking, holderName }) {
  const isCancelled = booking.status === 'Cancelled'
  const count = booking.seats.length

  return (
    <section aria-labelledby="confirmation-title" className="flex gap-5 rounded-xl border border-outline-variant bg-white p-6">
      <span
        className={`flex size-12 shrink-0 items-center justify-center rounded-full ${
          isCancelled ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'
        }`}
      >
        <Icon name={isCancelled ? 'event_busy' : 'check'} className="text-[24px]" />
      </span>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm leading-5 font-semibold text-vermilion">#{bookingCode(booking.bookingId)}</span>
          <span
            className={`${pillBase} ${
              isCancelled ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'
            }`}
          >
            Booking: {booking.status}
          </span>
        </div>
        <h1
          id="confirmation-title"
          className="text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]"
        >
          {isCancelled ? 'Reservation Cancelled' : 'Reservation Confirmed'}
        </h1>
        <p className="text-sm leading-5 text-muted">
          {isCancelled
            ? 'This reservation was cancelled and its seats were released. The ticket below is no longer valid.'
            : `Your digital ticket for ${count} ${count === 1 ? 'seat' : 'seats'} has been issued${holderName ? ` for ${holderName}` : ''}. Present the QR code at the ${booking.eventLocation} entrance.`}
        </p>
      </div>
    </section>
  )
}

export default ConfirmationHero
