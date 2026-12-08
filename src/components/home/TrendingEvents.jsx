import { toDateParam } from '../../lib/format.js'
import { trendingEvents, weekendDays } from '../../lib/homeEvents.js'
import Reveal from '../motion/Reveal.jsx'
import Tilt from '../motion/Tilt.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import StatusPanel from '../ui/StatusPanel.jsx'
import EventCard, { EventCardSkeleton } from './EventCard.jsx'

const CARD_COUNT = 6

// Phones show three, so the page doesn't turn into one long column of cards.
const grid = 'grid grid-cols-1 gap-6 max-md:[&>*:nth-child(n+4)]:hidden md:grid-cols-2 lg:grid-cols-3'

function TrendingEvents({ events, error, isLoading, onRetry }) {
  // This weekend's events have their own strip just above, so they aren't repeated here.
  const weekend = new Set(weekendDays().map((day) => day.key))
  const later = events.filter((event) => !weekend.has(toDateParam(new Date(event.eventDate))))
  const trending = trendingEvents(later, CARD_COUNT)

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
        {trending.map((event, i) => (
          <Reveal as="li" key={event.eventId} delay={(i % 3) * 0.1}>
            <Tilt className="h-full rounded-xl shadow-black/20 transition-shadow duration-300 hover:shadow-2xl">
              <EventCard event={event} />
            </Tilt>
          </Reveal>
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="trending-heading">
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:py-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 id="trending-heading" className="text-4xl leading-none font-extrabold tracking-[-0.02em] lg:text-6xl">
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
