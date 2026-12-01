import { useLocation, useParams } from 'react-router'
import BookingDetailsCard from '../components/booking/BookingDetailsCard.jsx'
import ConfirmationHero from '../components/booking/ConfirmationHero.jsx'
import BookingTicketPanel from '../components/booking/BookingTicketPanel.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useBooking } from '../hooks/useBooking.js'

const pageClass = 'mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:py-12'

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

function ConfirmationSkeleton() {
  return (
    <div aria-hidden="true" className="grid animate-pulse grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex flex-col gap-6">
        <div className="h-36 rounded-xl border border-outline-variant bg-white" />
        <div className="h-48 rounded-xl border border-outline-variant bg-white" />
      </div>
      <div className="h-96 rounded-xl border border-outline-variant bg-white" />
    </div>
  )
}

function BookingConfirmationPage() {
  const { bookingId } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const { booking, error, isLoading, reload } = useBooking(bookingId, location.state?.booking)

  let content
  if (error) {
    content = <BookingLoadError error={error} onRetry={reload} />
  } else if (isLoading || !booking) {
    content = <ConfirmationSkeleton />
  } else {
    content = (
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-6">
          <ConfirmationHero booking={booking} holderName={user?.role === 'Admin' ? null : user?.fullName} />
          <BookingDetailsCard booking={booking} />
          <div className="flex flex-wrap gap-3">
            <Button to="/bookings">
              <Icon name="confirmation_number" className="text-[18px]" />
              Go to My Bookings
            </Button>
            <Button to="/events">Browse More Events</Button>
          </div>
        </div>
        <BookingTicketPanel booking={booking} />
      </div>
    )
  }

  return <div className={pageClass}>{content}</div>
}

export default BookingConfirmationPage
