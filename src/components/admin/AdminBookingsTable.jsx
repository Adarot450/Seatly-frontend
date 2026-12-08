import { formatEventDate, formatEventDateLong, formatPrice } from '../../lib/format.js'
import { bookingCode, formatSeatList } from '../../lib/seats.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import BookingStatusBadge from './BookingStatusBadge.jsx'

const th = 'px-4 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted uppercase'
const td = 'px-4 py-3 align-middle'

function AdminBookingsTable({ bookings, onCancel }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-outline-variant bg-surface">
      <table className="w-full min-w-[1040px] text-sm">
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
                <td className={td}>
                  <p className="font-mono text-xs font-semibold text-espresso">#{bookingCode(booking.bookingId)}</p>
                  <p className="text-xs whitespace-nowrap text-muted">{formatEventDate(booking.bookingDate)}</p>
                </td>
                <td className={`${td} max-w-56`}>
                  <p className="truncate font-semibold text-espresso">{booking.clientName}</p>
                  <p className="truncate text-xs text-muted">{booking.clientEmail}</p>
                </td>
                <td className={`${td} max-w-64`}>
                  <p className="truncate font-semibold text-espresso">{booking.eventTitle}</p>
                  <p className="text-xs whitespace-nowrap text-muted">{formatEventDateLong(booking.eventDate)}</p>
                </td>
                <td className={td}>
                  <p className="font-mono text-xs">{formatSeatList(booking.seats)}</p>
                  <p className="text-xs text-muted">
                    {booking.seats.length} {booking.seats.length === 1 ? 'seat' : 'seats'}
                  </p>
                </td>
                <td className={`${td} text-right whitespace-nowrap tabular-nums`}>{formatPrice(booking.totalPrice)}</td>
                <td className={td}>
                  <BookingStatusBadge status={booking.status} />
                </td>
                <td className={`${td} text-right`}>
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
