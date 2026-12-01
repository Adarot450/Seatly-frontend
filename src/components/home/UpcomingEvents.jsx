import Icon from '../ui/Icon.jsx'
import EventCard, { EventCardSkeleton } from './EventCard.jsx'

const SKELETON_COUNT = 3

function StatusPanel({ icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-white px-6 py-12 text-center">
      <Icon name={icon} className="text-[32px] text-vermilion" />
      <p className="text-lg leading-[26px] font-semibold">{title}</p>
      {children}
    </div>
  )
}

const secondaryButton =
  'inline-flex min-h-11 items-center justify-center gap-1 rounded-lg border border-outline-variant bg-white px-4 text-sm font-semibold tracking-[0.01em] text-espresso transition-colors duration-[120ms] ease-out hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70'

function UpcomingEvents({
  sectionRef,
  data,
  canShowMore,
  error,
  isLoading,
  search,
  category,
  isAuthenticated,
  onRetry,
  onClearFilters,
  onShowMore,
}) {
  const events = data?.items ?? []
  const hasMore = canShowMore && data ? events.length < data.totalItems : false
  const isFiltered = Boolean(search || category)
  const heading = search ? 'Search results' : category ? category : 'Upcoming in Cairo & Beyond'

  let content
  if (error && events.length === 0) {
    content = (
      <StatusPanel icon="error" title="We couldn't load events">
        <p className="text-sm text-muted">{error.message}</p>
        <button type="button" onClick={onRetry} className={secondaryButton}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </button>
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
        <button type="button" onClick={onClearFilters} className={secondaryButton}>
          Clear filters
        </button>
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
            <button type="button" onClick={onShowMore} disabled={isLoading} className={secondaryButton}>
              {isLoading ? 'Loading…' : 'Show more events'}
            </button>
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
          <button type="button" onClick={onClearFilters} className={secondaryButton}>
            Clear filters
          </button>
        )}
      </div>
      <div aria-live="polite">{content}</div>
    </section>
  )
}

export default UpcomingEvents
