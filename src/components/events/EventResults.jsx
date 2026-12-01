import EventCard, { EventCardSkeleton } from '../home/EventCard.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import StatusPanel from '../ui/StatusPanel.jsx'
import Pagination from './Pagination.jsx'

// Paginated event grid with loading, error, out-of-range and empty states.
function EventResults({ data, error, isLoading, page, skeletonCount, emptyState, onRetry, onPageChange }) {
  const events = data?.items ?? []
  const totalItems = data?.totalItems ?? 0
  const totalPages = data?.totalPages ?? 0

  if (error && events.length === 0) {
    return (
      <StatusPanel icon="error" title="We couldn't load events">
        <p className="text-sm text-muted">{error.message}</p>
        <Button onClick={onRetry}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  }

  if (isLoading && !data) {
    return (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <EventCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (events.length === 0 && totalItems > 0) {
    return (
      <StatusPanel icon="find_in_page" title="This page doesn't exist">
        <p className="text-sm text-muted">
          There {totalPages === 1 ? 'is only 1 page' : `are only ${totalPages} pages`} of results.
        </p>
        <Button onClick={() => onPageChange(1)}>Back to first page</Button>
      </StatusPanel>
    )
  }

  if (events.length === 0) return emptyState

  return (
    <>
      <ul
        aria-busy={isLoading}
        className={`grid grid-cols-1 items-stretch gap-6 transition-opacity md:grid-cols-2 lg:grid-cols-3 ${isLoading ? 'opacity-60' : ''}`}
      >
        {events.map((event) => (
          <li key={event.eventId}>
            <EventCard event={event} />
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-4 text-sm text-error">
          {error.message}
        </p>
      )}
      <Pagination currentPage={page} totalPages={totalPages} disabled={isLoading} onPageChange={onPageChange} />
    </>
  )
}

export default EventResults
