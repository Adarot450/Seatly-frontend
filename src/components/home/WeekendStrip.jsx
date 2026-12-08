import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useLocation } from 'react-router'
import { formatDateStamp, formatEventTime, formatPrice, toDateParam } from '../../lib/format.js'
import { weekendDays } from '../../lib/homeEvents.js'
import EventImage from './EventImage.jsx'

const FALLBACK_COUNT = 4

function WeekendTicket({ event }) {
  const stamp = formatDateStamp(event.eventDate)

  return (
    <Link
      to={`/events/${event.eventId}`}
      className="flex h-full overflow-hidden rounded-xl border border-outline-variant bg-surface shadow-black/10 transition duration-300 ease-out hover:border-vermilion hover:shadow-xl motion-safe:hover:-translate-y-1.5 focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
    >
      <time
        dateTime={event.eventDate}
        className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-dashed border-outline-variant py-3 text-xs font-semibold tracking-wider text-muted uppercase"
      >
        {stamp.weekday}
        <span className="font-headline text-3xl leading-none font-bold text-espresso">{stamp.day}</span>
        {stamp.month}
      </time>
      <div className="min-w-0 flex-1 p-4">
        <h3 className="line-clamp-2 font-sans text-base leading-5 font-semibold">{event.title}</h3>
        <p className="mt-1 truncate text-xs text-muted">{event.location}</p>
        <p className="text-xs">
          {formatEventTime(event.eventDate)} · from {formatPrice(event.ticketPrice)}
        </p>
      </div>
      <EventImage src={event.imageUrl} alt="" className="w-24 shrink-0 max-lg:hidden" />
    </Link>
  )
}

// Thu to Sun in Cairo; when nothing is on, the strip says so and shows what comes next instead.
function WeekendStrip({ events }) {
  const [selectedDay, setSelectedDay] = useState(null)
  const section = useRef(null)
  const { hash, key } = useLocation()
  const ready = events.length > 0

  // The navbar's "This weekend" link may arrive before the events do, so scroll once the strip exists.
  useEffect(() => {
    if (ready && hash === '#weekend') section.current.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [ready, hash, key])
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
    <section id="weekend" ref={section} aria-labelledby="weekend-heading" className="scroll-mt-18 border-b border-outline-variant bg-surface-container-low">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="weekend-heading" className="text-4xl leading-none font-extrabold tracking-[-0.02em] lg:text-5xl">
              Happening this weekend
            </h2>
            <p className="text-sm text-muted">
              {weekend.length > 0 ? 'Plans for the days ahead' : 'Quiet weekend, next on the calendar'}
            </p>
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
                  className={`min-h-10 rounded-full border px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none disabled:opacity-40 ${isSelected ? 'border-vermilion bg-vermilion text-on-accent' : 'border-outline-variant bg-surface'}`}
                >
                  {day.label}
                </button>
              )
            })}
          </div>
        </div>
        <ul className="-mx-4 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 py-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {shown.map((event, i) => (
              <motion.li
                key={event.eventId}
                layout
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 140, damping: 20, delay: i * 0.07 }}
                className="w-80 shrink-0 snap-start sm:w-auto"
              >
                <WeekendTicket event={event} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}

export default WeekendStrip
