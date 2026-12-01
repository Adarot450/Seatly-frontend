import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import StatusPanel from '../ui/StatusPanel.jsx'
import EventCard, { EventCardSkeleton } from './EventCard.jsx'

const SKELETON_COUNT = 3

function UpcomingEvents({ data, error, isLoading, isAuthenticated, onRetry }) {
  const events = data?.items ?? []
  const hasMore = data ? events.length < data.totalItems : false

  let content
  if (error && events.length === 0) {
    content = (
      <StatusPanel icon="error" title="We couldn't load events">
        <p className="text-sm text-muted">{error.message}</p>
        <Button onClick={onRetry}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else if (isLoading && !data) {
    content = (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <EventCardSkeleton key={i} />
        ))}
      </div>
    )
  } else if (events.length === 0) {
    content = (
      <StatusPanel icon="calendar_month" title="No upcoming events yet">
        <p className="text-sm text-muted">New events are added regularly. Check back soon.</p>
      </StatusPanel>
    )
  } else {
    content = (
      <>
        <ul className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <li key={event.eventId}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
        {error && <p role="alert" className="mt-4 text-sm text-error">{error.message}</p>}
        {hasMore && (
          <div className="mt-8 flex justify-center">
            <Button to="/events">
              Show more events
              <Icon name="arrow_forward" className="text-[18px]" />
            </Button>
          </div>
        )}
      </>
    )
  }

  return (
    <section aria-labelledby="discover-heading" className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
      <div className="mb-6">
        <h2
          id="discover-heading"
          className="text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]"
        >
          Upcoming in Cairo &amp; Beyond
        </h2>
        <p className="text-sm text-muted">
          {isAuthenticated
            ? 'Browse live events across Egypt and pick your seats.'
            : 'Browse live events across Egypt. Sign in when you are ready to reserve.'}
        </p>
      </div>
      <div aria-live="polite">{content}</div>
    </section>
  )
}

export default UpcomingEvents
