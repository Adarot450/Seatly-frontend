import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import StatusPanel from '../ui/StatusPanel.jsx'
import EventCard, { EventCardSkeleton } from './EventCard.jsx'

const SKELETON_COUNT = 3

function buildCatalogLink(search, category) {
  const params = new URLSearchParams()
  if (search) params.set('q', search)
  if (category) params.set('category', category)
  const query = params.toString()
  return query ? `/events?${query}` : '/events'
}

function UpcomingEvents({
  sectionRef,
  data,
  error,
  isLoading,
  search,
  category,
  isAuthenticated,
  onRetry,
  onClearFilters,
}) {
  const events = data?.items ?? []
  const hasMore = data ? events.length < data.totalItems : false
  const isFiltered = Boolean(search || category)
  const heading = search ? 'Search results' : category ? category : 'Upcoming in Cairo & Beyond'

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
    content = isFiltered ? (
      <StatusPanel icon="search_off" title={search ? 'No events match your search' : `No upcoming ${category} events`}>
        <p className="text-sm text-muted">
          {search ? 'Try a different name or venue, or another category.' : 'Try another category, or check back soon.'}
        </p>
        <Button onClick={onClearFilters}>
          Clear filters
        </Button>
      </StatusPanel>
    ) : (
      <StatusPanel icon="calendar_month" title="No upcoming events yet">
        <p className="text-sm text-muted">New events are added regularly. Check back soon.</p>
      </StatusPanel>
    )
  } else {
    content = (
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
        {error && <p role="alert" className="mt-4 text-sm text-error">{error.message}</p>}
        {hasMore && (
          <div className="mt-8 flex justify-center">
            <Button to={buildCatalogLink(search, category)}>
              Show more events
              <Icon name="arrow_forward" className="text-[18px]" />
            </Button>
          </div>
        )}
      </>
    )
  }

  return (
    <section
      id="discover"
      ref={sectionRef}
      aria-labelledby="discover-heading"
      className="mx-auto max-w-[1280px] scroll-mt-[72px] px-4 py-12 sm:px-6"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="discover-heading"
            className="text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]"
          >
            {heading}
          </h2>
          <p className="text-sm text-muted">
            {isFiltered && data
              ? `${data.totalItems} ${data.totalItems === 1 ? 'event' : 'events'} found.`
              : isAuthenticated
                ? 'Browse live events across Egypt and pick your seats.'
                : 'Browse live events across Egypt. Sign in when you are ready to reserve.'}
          </p>
        </div>
        {isFiltered && (
          <Button onClick={onClearFilters}>
            Clear filters
          </Button>
        )}
      </div>
      <div aria-live="polite">{content}</div>
    </section>
  )
}

export default UpcomingEvents
