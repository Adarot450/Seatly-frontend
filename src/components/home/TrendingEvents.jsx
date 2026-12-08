import { trendingEvents } from '../../lib/homeEvents.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import StatusPanel from '../ui/StatusPanel.jsx'
import { EventCardSkeleton } from './EventCard.jsx'
import TrendingCard from './TrendingCard.jsx'

const CARD_COUNT = 6

const grid = 'grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'

function TrendingEvents({ events, error, isLoading, onRetry }) {
  const trending = trendingEvents(events, CARD_COUNT)

  let content
  if (error) {
    content = (
      <StatusPanel icon="error" title="We couldn't load events">
        <p className="text-sm text-muted">{error.message}</p>
        <Button onClick={onRetry}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else if (isLoading) {
    content = (
      <div className={grid}>
        {Array.from({ length: 3 }, (_, i) => (
          <EventCardSkeleton key={i} />
        ))}
      </div>
    )
  } else if (trending.length === 0) {
    content = (
      <StatusPanel icon="calendar_month" title="No upcoming events yet">
        <p className="text-sm text-muted">New events are added regularly. Check back soon.</p>
      </StatusPanel>
    )
  } else {
    content = (
      <ul className={grid}>
        {trending.map((event) => (
          <li key={event.eventId}>
            <TrendingCard event={event} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="trending-heading" className="bg-paper">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 id="trending-heading" className="font-display text-4xl leading-none font-extrabold uppercase lg:text-5xl">
            Trending now
          </h2>
          <Button to="/events">
            Show all events
            <Icon name="arrow_forward" className="text-[18px]" />
          </Button>
        </div>
        <div aria-live="polite">{content}</div>
      </div>
    </section>
  )
}

export default TrendingEvents
