import { useState } from 'react'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { createBooking } from '../api/bookings.js'
import BookingHeader from '../components/booking/BookingHeader.jsx'
import { BookingClosed, BookingPageShell, EventLoadError, bookingGridClass } from '../components/booking/BookingPageStates.jsx'
import ReviewDetails, { ReviewDetailsSkeleton } from '../components/booking/ReviewDetails.jsx'
import ReviewSummary from '../components/booking/ReviewSummary.jsx'
import SeatConflictPanel from '../components/booking/SeatConflictPanel.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useEventSeating } from '../hooks/useEventSeating.js'
import { useHoldSeats, useSeatHold } from '../hooks/useSeatHold.js'
import { useToast } from '../hooks/useToast.js'
import { formatEventDate } from '../lib/format.js'
import { releaseHold } from '../lib/seatHolds.js'
import { bookingCode, bookingSeatsUrl, hasEventStarted, isSeatTaken, parseSeatIds } from '../lib/seats.js'

function ReservationReviewPage() {
  const { eventId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, token, expireSession } = useAuth()
  const toast = useToast()
  const { event, seats, error, isLoading, reload } = useEventSeating(eventId)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [conflictMessage, setConflictMessage] = useState(null)
  const [now] = useState(() => Date.now())

  const requestedIds = parseSeatIds(searchParams.get('seats'))
  // When the hold runs out the seats go back on sale, so the shopper starts again from the seat map.
  const { heldByOthers, expiresAt } = useSeatHold(eventId, () =>
    navigate(bookingSeatsUrl(eventId, []), { replace: true, state: { holdExpired: true } }),
  )
  const requestedSeats = (seats ?? []).filter((seat) => requestedIds.includes(seat.seatId))
  const availableSeats = requestedSeats.filter((seat) => !isSeatTaken(seat, heldByOthers))
  const unavailableSeats = requestedSeats.filter((seat) => isSeatTaken(seat, heldByOthers))
  const seatMapUrl = bookingSeatsUrl(eventId, availableSeats.map((seat) => seat.seatId))
  useHoldSeats(eventId, seats && !isSubmitting ? availableSeats.map((seat) => seat.seatId) : null)

  const confirm = async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const booking = await createBooking(
        { eventId: event.eventId, seatIds: availableSeats.map((seat) => seat.seatId) },
        { token },
      )
      releaseHold(eventId)
      toast.success(`#${bookingCode(booking.bookingId)} for "${event.title}" is confirmed.`, { title: 'Reservation confirmed' })
      navigate(`/bookings/${booking.bookingId}`, { replace: true, state: { booking } })
    } catch (requestError) {
      setIsSubmitting(false)
      toast.error(requestError.message, { title: "Couldn't complete reservation" })
      if (requestError.status === 401) {
        expireSession(token)
      } else if (requestError.status === 409) {
        setConflictMessage(requestError.message)
        reload()
      } else {
        setSubmitError(requestError.message)
      }
    }
  }

  if (requestedIds.length === 0) {
    return <Navigate to={bookingSeatsUrl(eventId, [])} replace />
  }

  if (error) {
    return (
      <BookingPageShell header={<BookingHeader backTo="/events" title="Reservation Review" currentStep={2} />}>
        <EventLoadError error={error} onRetry={reload} />
      </BookingPageShell>
    )
  }

  if (!event) {
    return (
      <BookingPageShell header={<BookingHeader backTo={seatMapUrl} backLabel="Edit Seats" title="Reservation Review" currentStep={2} />}>
        <div className={bookingGridClass}>
          <ReviewDetailsSkeleton />
          <div aria-hidden="true" className="h-72 skeleton rounded-xl border border-outline-variant bg-surface" />
        </div>
      </BookingPageShell>
    )
  }

  const hasConflict = Boolean(conflictMessage) || unavailableSeats.length > 0
  const header = (
    <BookingHeader
      backTo={seatMapUrl}
      backLabel={hasConflict ? 'Back to Seat Map' : 'Edit Seats'}
      title="Reservation Review"
      subtitle={`${event.title} · ${formatEventDate(event.eventDate)}`}
      currentStep={2}
    />
  )

  if (hasEventStarted(event, now)) {
    return (
      <BookingPageShell header={header}>
        <BookingClosed />
      </BookingPageShell>
    )
  }

  if (hasConflict) {
    return (
      <BookingPageShell header={header}>
        <SeatConflictPanel message={conflictMessage} unavailableSeats={unavailableSeats} seatMapUrl={seatMapUrl} />
      </BookingPageShell>
    )
  }

  // Ids in the link that don't belong to this event leave nothing to book.
  if (availableSeats.length === 0) {
    return <Navigate to={seatMapUrl} replace />
  }

  return (
    <BookingPageShell header={header}>
      <div className={`${bookingGridClass} transition-opacity ${isLoading ? 'opacity-60' : ''}`}>
        <ReviewDetails event={event} seats={availableSeats} user={user} />
        <ReviewSummary
          ticketPrice={event.ticketPrice}
          seatCount={availableSeats.length}
          holdExpiresAt={expiresAt}
          isSubmitting={isSubmitting || isLoading}
          error={submitError}
          onConfirm={confirm}
        />
      </div>
    </BookingPageShell>
  )
}

export default ReservationReviewPage
