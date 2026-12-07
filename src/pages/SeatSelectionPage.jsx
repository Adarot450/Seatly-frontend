import { useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import BookingHeader from '../components/booking/BookingHeader.jsx'
import { BookingClosed, BookingPageShell, EventLoadError, bookingGridClass } from '../components/booking/BookingPageStates.jsx'
import BookingSummary, { BookingSummarySkeleton } from '../components/booking/BookingSummary.jsx'
import SeatMap, { SeatMapSkeleton } from '../components/booking/SeatMap.jsx'
import { useEventSeating } from '../hooks/useEventSeating.js'
import { formatEventDate } from '../lib/format.js'
import { MAX_SEATS_PER_BOOKING, bookingSeatsUrl, hasEventStarted, parseSeatIds, serializeSeatIds } from '../lib/seats.js'

function SeatSelectionPage() {
  const { eventId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { event, seats, error, isLoading, reload } = useEventSeating(eventId)
  const [notice, setNotice] = useState(null)
  const [now] = useState(() => Date.now())

  const backTo = `/events/${eventId}`
  const requestedIds = parseSeatIds(searchParams.get('seats'))
  // Seats booked by someone else since the selection was made drop out automatically.
  const selectedSeats = (seats ?? []).filter((seat) => !seat.isBooked && requestedIds.includes(seat.seatId))
  const selectedIds = new Set(selectedSeats.map((seat) => seat.seatId))

  const updateSelection = (ids) => {
    const next = new URLSearchParams(searchParams)
    if (ids.length > 0) next.set('seats', serializeSeatIds(ids))
    else next.delete('seats')
    setSearchParams(next, { replace: true })
  }

  const toggleSeat = (seat) => {
    if (selectedIds.has(seat.seatId)) {
      setNotice(null)
      updateSelection([...selectedIds].filter((id) => id !== seat.seatId))
      return
    }
    if (selectedIds.size >= MAX_SEATS_PER_BOOKING) {
      setNotice(`You can book up to ${MAX_SEATS_PER_BOOKING} seats at a time.`)
      return
    }
    setNotice(null)
    updateSelection([...selectedIds, seat.seatId])
  }

  const clearSelection = () => {
    setNotice(null)
    updateSelection([])
  }

  const goToReview = () => {
    navigate(bookingSeatsUrl(eventId, [...selectedIds], 'review'))
  }

  if (error) {
    return (
      <BookingPageShell header={<BookingHeader backTo={backTo} title="Seat selection" currentStep={1} />}>
        <EventLoadError error={error} onRetry={reload} />
      </BookingPageShell>
    )
  }

  if (isLoading && !event) {
    return (
      <BookingPageShell header={<BookingHeader backTo={backTo} title="Loading event…" currentStep={1} />}>
        <div className={bookingGridClass}>
          <SeatMapSkeleton />
          <BookingSummarySkeleton />
        </div>
      </BookingPageShell>
    )
  }

  const header = (
    <BookingHeader
      backTo={backTo}
      title={event.title}
      subtitle={`${event.location} · ${formatEventDate(event.eventDate)}`}
      currentStep={1}
    />
  )

  if (hasEventStarted(event, now)) {
    return (
      <BookingPageShell header={header}>
        <BookingClosed />
      </BookingPageShell>
    )
  }

  return (
    <BookingPageShell header={header}>
      <div
        aria-busy={isLoading}
        className={`${bookingGridClass} transition-opacity ${isLoading ? 'opacity-60' : ''}`}
      >
        <SeatMap
          seats={seats}
          selectedIds={selectedIds}
          onToggle={toggleSeat}
          onClear={clearSelection}
          price={event.ticketPrice}
          eyebrow="Adaptive booking · Reserved seating"
          title={event.location}
          screenLabel={event.category === 'Cinema' ? 'Screen' : 'Stage'}
        />
        <BookingSummary
          event={event}
          selectedSeats={selectedSeats}
          notice={notice}
          onRemoveSeat={toggleSeat}
          onReview={goToReview}
        />
      </div>
    </BookingPageShell>
  )
}

export default SeatSelectionPage
