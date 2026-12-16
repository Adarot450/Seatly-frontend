import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import StatusPanel from '../ui/StatusPanel.jsx'

export const bookingGridClass = 'grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]'

export function BookingPageShell({ header, children }) {
  return (
    <>
      {header}
      <div className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6 sm:py-8 lg:py-12">{children}</div>
    </>
  )
}

export function EventLoadError({ error, onRetry }) {
  const notFound = error.status === 404
  return (
    <StatusPanel icon={notFound ? 'event_busy' : 'error'} title={notFound ? "This event isn't available" : "We couldn't load this event"}>
      <p className="text-sm text-muted">{notFound ? 'It may have ended or been removed by the organiser.' : error.message}</p>
      {notFound ? (
        <Button to="/events">Browse events</Button>
      ) : (
        <Button onClick={onRetry}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      )}
    </StatusPanel>
  )
}

export function BookingClosed() {
  return (
    <StatusPanel icon="event_busy" title="Booking has closed">
      <p className="text-sm text-muted">This event has already started, so seats can no longer be reserved.</p>
      <Button to="/events">Browse events</Button>
    </StatusPanel>
  )
}
