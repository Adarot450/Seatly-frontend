import { formatEventDate } from '../../lib/format.js'
import ConfirmDialog from './ConfirmDialog.jsx'

function DeactivateEventDialog({ event, onClose, onConfirm }) {
  const booked = event.totalSeats - event.availableSeats
  const bookingsNote =
    event.confirmedBookings > 0
      ? `Its ${event.confirmedBookings} confirmed ${event.confirmedBookings === 1 ? 'booking stays' : 'bookings stay'} valid.`
      : 'It has no confirmed bookings.'

  return (
    <ConfirmDialog
      title="Deactivate this event?"
      description={`It will be hidden from the public catalog and stop taking new bookings. ${bookingsNote} You can reactivate it at any time.`}
      cancelLabel="Keep Active"
      confirmLabel="Deactivate Event"
      pendingLabel="Deactivating…"
      onClose={onClose}
      onConfirm={() => onConfirm(event)}
    >
      <span className="text-base leading-6 font-semibold">{event.title}</span>
      <span className="text-sm leading-5 text-muted">
        {event.location} · {formatEventDate(event.eventDate)}
      </span>
      <span className="mt-1 font-mono text-xs font-semibold text-vermilion tabular-nums">
        {booked} of {event.totalSeats} seats booked
      </span>
    </ConfirmDialog>
  )
}

export default DeactivateEventDialog
