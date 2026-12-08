import { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router'
import ConfirmationHero from '../components/booking/ConfirmationHero.jsx'
import Ticket, { TicketSkeleton } from '../components/booking/Ticket.jsx'
import TicketActions from '../components/booking/TicketActions.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useBooking } from '../hooks/useBooking.js'
import { ticketState } from '../lib/bookings.js'

const pageClass = 'mx-auto flex max-w-[920px] flex-col gap-8 px-4 py-8 sm:px-6 lg:py-12'

function BookingLoadError({ error, onRetry }) {
  if (error.status === 404 || error.status === 403) {
    return (
      <StatusPanel icon="find_in_page" title="We couldn't find this booking">
        <p className="text-sm text-muted">It may not exist, or it belongs to a different account.</p>
        <Button to="/events">Browse events</Button>
      </StatusPanel>
    )
  }
  return (
    <StatusPanel icon="error" title="We couldn't load this booking">
      <p className="text-sm text-muted">{error.message}</p>
      <Button onClick={onRetry}>
        <Icon name="refresh" className="text-[18px]" />
        Try again
      </Button>
    </StatusPanel>
  )
}

function BookingConfirmationPage() {
  const { bookingId } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const { booking, error, isLoading, reload } = useBooking(bookingId, location.state?.booking)

  const ticketRef = useRef(null)
  const [now] = useState(() => Date.now())
  // A freshly booked ticket arrives face down and turns over, like one handed across the box office counter.
  const isNew = Boolean(location.state?.booking)
  const [flipped, setFlipped] = useState(isNew)
  useEffect(() => {
    if (!isNew) return undefined
    const timer = setTimeout(() => setFlipped(false), 650)
    return () => clearTimeout(timer)
  }, [isNew])

  let content
  if (error) {
    content = <BookingLoadError error={error} onRetry={reload} />
  } else if (isLoading || !booking) {
    content = <TicketSkeleton />
  } else {
    const state = ticketState(booking, now)
    const holderName = user?.role === 'Admin' ? null : user?.fullName
    content = (
      <>
        <ConfirmationHero booking={booking} state={state} isNew={isNew} holderName={holderName} />
        <Ticket ref={ticketRef} booking={booking} state={state} holderName={holderName} flipped={flipped} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TicketActions
            booking={booking}
            ticketRef={ticketRef}
            canAddToCalendar={state === 'valid'}
            flipped={flipped}
            onFlip={() => setFlipped((side) => !side)}
          />
          <div className="flex flex-wrap gap-3">
            <Button to="/bookings">
              <Icon name="confirmation_number" className="text-[18px]" />
              My Bookings
            </Button>
            <Button to="/events">Browse events</Button>
          </div>
        </div>
      </>
    )
  }

  return <div className={pageClass}>{content}</div>
}

export default BookingConfirmationPage
