import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router'
import BookingHeader from '../components/booking/BookingHeader.jsx'
import { BookingClosed, BookingPageShell, EventLoadError, bookingGridClass } from '../components/booking/BookingPageStates.jsx'
import BookingSummary, { BookingSummarySkeleton } from '../components/booking/BookingSummary.jsx'
import MobileCheckoutBar from '../components/booking/MobileCheckoutBar.jsx'
import SeatMap, { SeatMapSkeleton } from '../components/booking/SeatMap.jsx'
import { useEventSeating } from '../hooks/useEventSeating.js'
import { useHoldSeats, useSeatHold } from '../hooks/useSeatHold.js'
import { formatEventDate } from '../lib/format.js'
import { MAX_SEATS_PER_BOOKING, bookingSeatsUrl, hasEventStarted, isSeatTaken, parseSeatIds, serializeSeatIds } from '../lib/seats.js'

const HOLD_EXPIRED_NOTICE = 'Your 5-minute hold ran out, so those seats were released. Pick seats again to start a new hold.'

function SeatSelectionPage() {
  const { eventId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { event, seats, error, isLoading, reload } = useEventSeating(eventId)
  const [notice, setNotice] = useState(() => (location.state?.holdExpired ? HOLD_EXPIRED_NOTICE : null))
  const [now] = useState(() => Date.now())

  const backTo = `/events/${eventId}`
  const requestedIds = parseSeatIds(searchParams.get('seats'))

  // Clicks that land before the URL re-renders build on the newest pending selection, so none are lost.
  const pendingIds = useRef(null)
  useEffect(() => {
    pendingIds.current = null
  }, [searchParams])

  const updateSelection = (change) => {
    const ids = change(pendingIds.current ?? requestedIds)
    pendingIds.current = ids
    const next = new URLSearchParams(searchParams)
    if (ids.length > 0) next.set('seats', serializeSeatIds(ids))
    else next.delete('seats')
    setSearchParams(next, { replace: true })
  }

  const { heldByOthers, expiresAt } = useSeatHold(eventId, () => {
    setNotice(HOLD_EXPIRED_NOTICE)
    updateSelection(() => [])
  })
  // Seats booked or held by someone else since the selection was made drop out automatically.
  const selectedSeats = (seats ?? []).filter((seat) => !isSeatTaken(seat, heldByOthers) && requestedIds.includes(seat.seatId))
  const selectedIds = new Set(selectedSeats.map((seat) => seat.seatId))
  useHoldSeats(eventId, seats ? [...selectedIds] : null)

  const toggleSeat = (seat) => {
    if (selectedIds.has(seat.seatId)) {
      setNotice(null)
      updateSelection((ids) => ids.filter((id) => id !== seat.seatId))
      return
    }
    if ((pendingIds.current ?? requestedIds).length >= MAX_SEATS_PER_BOOKING) {
      setNotice(`You can book up to ${MAX_SEATS_PER_BOOKING} seats at a time. Remove one of your seats to choose another.`)
      return
    }
    setNotice(null)
    updateSelection((ids) => (ids.includes(seat.seatId) ? ids : [...ids, seat.seatId]).slice(0, MAX_SEATS_PER_BOOKING))
  }

  const clearSelection = () => {
    setNotice(null)
    updateSelection(() => [])
  }

  const pickBestSeats = (ids, count) => {
    if (!ids) {
      setNotice(`There aren't ${count} free seats side by side right now. Try fewer seats, or choose them on the plan.`)
      return
    }
    setNotice(null)
    updateSelection(() => ids)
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
        className={`${bookingGridClass} pb-24 transition-opacity lg:pb-0 ${isLoading ? 'opacity-60' : ''}`}
      >
        <SeatMap
          seats={seats}
          category={event.category}
          location={event.location}
          selectedIds={selectedIds}
          heldIds={heldByOthers}
          onToggle={toggleSeat}
          onPickBest={pickBestSeats}
          notice={notice}
          price={event.ticketPrice}
        />
        <BookingSummary
          event={event}
          selectedSeats={selectedSeats}
          holdExpiresAt={expiresAt}
          onRemoveSeat={toggleSeat}
          onClear={clearSelection}
          onReview={goToReview}
        />
      </div>
      <MobileCheckoutBar selectedSeats={selectedSeats} price={event.ticketPrice} holdExpiresAt={expiresAt} onReview={goToReview} />
    </BookingPageShell>
  )
}

export default SeatSelectionPage
