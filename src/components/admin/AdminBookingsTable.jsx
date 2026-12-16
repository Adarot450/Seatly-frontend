import { formatEventDate, formatEventDateLong, formatPrice } from '../../lib/format.js'
import { bookingCode, formatSeatList } from '../../lib/seats.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import BookingStatusBadge from './BookingStatusBadge.jsx'

const th = 'px-3 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted uppercase'
const td = 'px-3 py-3 align-middle'

function AdminBookingsTable({ bookings, onCancel }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-outline-variant bg-surface">
      <table className="stack-table w-full text-sm">
        <caption className="sr-only">Bookings</caption>
        <thead className="border-b border-outline-variant bg-surface-container-low">
          <tr>
            <th scope="col" className={th}>Booking</th>
            <th scope="col" className={th}>Client</th>
            <th scope="col" className={th}>Event</th>
            <th scope="col" className={th}>Seats</th>
            <th scope="col" className={`${th} text-right`}>Total</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={`${th} text-right`}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {bookings.map((booking) => {
            const isCancelled = booking.status !== 'Confirmed'
            return (
              <tr
                key={booking.bookingId}
                className={`transition-colors duration-[120ms] hover:bg-surface-container-low ${isCancelled ? 'bg-surface-container-low/60' : ''}`}
              >
                <td className={`${td} max-xl:order-1`}>
                  <p className="font-mono text-xs font-semibold text-espresso">#{bookingCode(booking.bookingId)}</p>
                  <p className="text-xs whitespace-nowrap text-muted">{formatEventDate(booking.bookingDate)}</p>
                </td>
                <td data-label="Client" data-wide className={`${td} max-w-44 max-xl:order-3`}>
                  <p className="font-semibold text-espresso xl:truncate">{booking.clientName}</p>
                  <p className="text-xs text-muted xl:truncate">{booking.clientEmail}</p>
                </td>
                <td data-label="Event" data-wide className={`${td} max-w-56 max-xl:order-4`}>
                  <p className="font-semibold text-espresso xl:truncate">{booking.eventTitle}</p>
                  <p className="text-xs whitespace-nowrap text-muted">{formatEventDateLong(booking.eventDate)}</p>
                </td>
                <td data-label="Seats" className={`${td} max-xl:order-5`}>
                  <p className="font-mono text-xs">{formatSeatList(booking.seats)}</p>
                  <p className="text-xs text-muted">
                    {booking.seats.length} {booking.seats.length === 1 ? 'seat' : 'seats'}
                  </p>
                </td>
                <td data-label="Total" className={`${td} text-right whitespace-nowrap tabular-nums max-xl:order-6`}>{formatPrice(booking.totalPrice)}</td>
                <td className={`${td} max-xl:order-2 max-xl:justify-self-end`}>
                  <BookingStatusBadge status={booking.status} />
                </td>
                <td data-wide className={`${td} text-right *:w-full max-xl:order-7 max-xl:empty:hidden xl:*:w-auto`}>
                  {!isCancelled && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => onCancel(booking)}
                      aria-label={`Cancel booking ${bookingCode(booking.bookingId)}`}
                    >
                      <Icon name="event_busy" className="text-[18px]" />
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default AdminBookingsTable
