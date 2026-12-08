import { useEffect, useRef, useState } from 'react'
import { cancelBooking } from '../../api/bookings.js'
import { useAuth } from '../../hooks/useAuth.js'
import { formatEventDate, formatPrice } from '../../lib/format.js'
import { bookingCode, formatSeatList } from '../../lib/seats.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

// Rendered only while a booking is selected, so each open starts with fresh state.
function CancelBookingDialog({ booking, onClose, onCancelled, onStale }) {
  const { token, expireSession } = useAuth()
  const dialogRef = useRef(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  const handleConfirm = async () => {
    setIsSubmitting(true)
    setError(null)
    try {
      onCancelled(await cancelBooking(booking.bookingId, { token }))
    } catch (err) {
      if (err.status === 401) {
        expireSession(token)
        return
      }
      // 409: already cancelled elsewhere, so the list we're showing is out of date.
      if (err.status === 409) {
        onStale()
        return
      }
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  const handleCancelEvent = (event) => {
    event.preventDefault()
    if (!isSubmitting) onClose()
  }

  const count = booking.seats.length
  const code = bookingCode(booking.bookingId)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-title"
      aria-describedby="cancel-description"
      onCancel={handleCancelEvent}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-outline-variant bg-surface p-0 text-espresso shadow-2xl backdrop:bg-night/60"
    >
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-error-container text-on-error-container">
            <Icon name="warning" className="text-[24px]" />
          </span>
          <div className="flex flex-col gap-1">
            <span className="font-mono text-xs text-muted">#{code}</span>
            <h2 id="cancel-title" className="text-2xl leading-[30px] font-bold">
              Cancel this reservation?
            </h2>
            <p id="cancel-description" className="text-sm leading-5 text-muted">
              Cancelling will immediately release {formatSeatList(booking.seats)} and void the QR ticket for{' '}
              {count === 1 ? 'this seat' : `all ${count} seats`}. This can't be undone.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-container-low p-4">
          <span className="text-base leading-6 font-semibold">{booking.eventTitle}</span>
          <span className="text-sm leading-5 text-muted">
            {booking.eventLocation} · {formatEventDate(booking.eventDate)}
          </span>
          <span className="mt-1 font-mono text-xs font-semibold text-vermilion tabular-nums">
            Total Reserved: {formatPrice(booking.totalPrice)}
          </span>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-error-container px-4 py-3 text-sm text-on-error-container">
            <Icon name="error" className="mt-0.5 text-[18px]" />
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 border-t border-outline-variant pt-4 sm:flex-row">
          <Button onClick={onClose} disabled={isSubmitting} className="flex-1" autoFocus>
            Keep Reservation
          </Button>
          <Button variant="danger-solid" onClick={handleConfirm} disabled={isSubmitting} className="flex-1">
            {isSubmitting ? 'Cancelling…' : 'Confirm Cancellation'}
          </Button>
        </div>
      </div>
    </dialog>
  )
}

export default CancelBookingDialog
