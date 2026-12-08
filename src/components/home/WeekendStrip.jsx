import { useState } from 'react'
import { Link } from 'react-router'
import { formatDateStamp, formatEventTime, formatPrice, toDateParam } from '../../lib/format.js'
import { categoryInk, weekendDays } from '../../lib/homeEvents.js'

const FALLBACK_COUNT = 4

function WeekendTicket({ event }) {
  const stamp = formatDateStamp(event.eventDate)

  return (
    <Link
      to={`/events/${event.eventId}`}
      className="theme-paper flex h-full overflow-hidden rounded-lg border border-espresso bg-alabaster text-espresso focus-visible:ring-4 focus-visible:ring-vermilion/50 focus-visible:outline-none motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:hover:-translate-y-1"
    >
      <time
        dateTime={event.eventDate}
        className={`flex w-20 shrink-0 flex-col items-center justify-center border-r-2 border-dashed border-espresso py-3 font-mono text-xs font-bold tracking-widest uppercase ${categoryInk(event.category).text}`}
      >
        {stamp.weekday}
        <span className="font-display text-4xl leading-none font-extrabold text-espresso">{stamp.day}</span>
        {stamp.month}
      </time>
      <div className="min-w-0 flex-1 p-3">
        <h3 className="line-clamp-2 font-display text-xl leading-none font-extrabold uppercase">{event.title}</h3>
        <p className="mt-1 truncate text-xs text-muted">{event.location}</p>
        <p className="text-xs">
          {formatEventTime(event.eventDate)} · from {formatPrice(event.ticketPrice)}
        </p>
      </div>
    </Link>
  )
}

// Thu to Sun in Cairo; when nothing is on, the strip says so and shows what comes next instead.
function WeekendStrip({ events }) {
  const [selectedDay, setSelectedDay] = useState(null)
  const days = weekendDays()
  const dayOf = (event) => toDateParam(new Date(event.eventDate))
  const weekend = events.filter((event) => days.some((day) => day.key === dayOf(event)))
  const shown = selectedDay
    ? weekend.filter((event) => dayOf(event) === selectedDay)
    : weekend.length > 0
      ? weekend
      : events.slice(0, FALLBACK_COUNT)

  if (events.length === 0) return null

  return (
    <section aria-labelledby="weekend-heading" className="bg-espresso text-alabaster">
      <div className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 flex items-center gap-3 font-mono text-xs font-bold tracking-[0.2em] uppercase">
              <span className="h-0.5 w-7 bg-vermilion" aria-hidden="true" />
              {weekend.length > 0 ? 'Plans for the days ahead' : 'Quiet weekend, next on the calendar'}
            </p>
            <h2 id="weekend-heading" className="font-display text-4xl leading-none font-extrabold uppercase lg:text-5xl">
              Happening this weekend
            </h2>
          </div>
          <div role="group" aria-label="Filter by day" className="flex gap-2">
            {days.map((day) => {
              const isSelected = selectedDay === day.key
              return (
                <button
                  key={day.key}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={day.isPast || !weekend.some((event) => dayOf(event) === day.key)}
                  onClick={() => setSelectedDay(isSelected ? null : day.key)}
                  className={`min-h-10 rounded-full border border-alabaster px-4 font-mono text-xs font-bold tracking-widest uppercase focus-visible:ring-4 focus-visible:ring-vermilion/50 focus-visible:outline-none disabled:opacity-40 ${isSelected ? 'bg-alabaster text-espresso' : ''}`}
                >
                  {day.label}
                </button>
              )
            })}
          </div>
        </div>
        <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 py-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {shown.map((event) => (
            <li key={event.eventId} className="w-72 shrink-0 snap-start sm:w-auto">
              <WeekendTicket event={event} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default WeekendStrip
