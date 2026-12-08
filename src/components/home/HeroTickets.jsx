import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatDateStamp, formatEventTime, formatPrice } from '../../lib/format.js'
import { categoryInk, isSellingFast } from '../../lib/homeEvents.js'

const hardShadow = 'shadow-[5px_6px_0_var(--color-espresso)]'

// Front ticket first. The third one is dropped on phones to keep the stack short.
const slots = [
  'top-24 left-0 z-30 rotate-1 sm:top-44',
  'top-0 left-0 z-20 -rotate-3 sm:top-20 sm:left-4',
  'top-0 left-3 z-10 rotate-3 max-sm:hidden',
]

const notch = 'absolute -left-[11px] size-5 rounded-full border border-espresso bg-paper'

function HeroTicket({ event, className }) {
  const stamp = formatDateStamp(event.eventDate)

  return (
    <Link
      to={`/events/${event.eventId}`}
      className={`absolute flex h-40 w-[calc(100%-1rem)] rounded-xl border border-espresso bg-surface focus-visible:ring-4 focus-visible:ring-vermilion/50 focus-visible:outline-none motion-safe:transition-[translate] motion-safe:duration-200 motion-safe:hover:-translate-y-1.5 ${hardShadow} ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:px-6">
        <div>
          <p className={`font-mono text-[11px] font-bold tracking-[0.08em] uppercase ${categoryInk(event.category).text}`}>
            {event.category}
          </p>
          <p className="line-clamp-2 font-display text-[28px] leading-[0.95] font-extrabold text-balance uppercase sm:text-[32px]">
            {event.title}
          </p>
        </div>
        <div>
          <p className="truncate text-xs text-muted">{event.location}</p>
          <p className={`font-mono text-xs font-bold tabular-nums ${categoryInk(event.category).text}`}>
            {formatPrice(event.ticketPrice)} · {formatEventTime(event.eventDate)}
          </p>
        </div>
      </div>
      <time
        dateTime={event.eventDate}
        className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-espresso sm:w-28"
      >
        <span className={`${notch} -top-[11px]`} aria-hidden="true" />
        <span className={`${notch} -bottom-[11px]`} aria-hidden="true" />
        <span className="font-mono text-xs font-bold tracking-widest uppercase">{stamp.weekday}</span>
        <span className="font-display text-5xl leading-none font-extrabold">{stamp.day}</span>
        <span className="font-mono text-xs font-bold tracking-widest uppercase">{stamp.month}</span>
      </time>
    </Link>
  )
}

function useNow(interval) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(timer)
  }, [interval])
  return now
}

function NextUpCountdown({ event }) {
  const now = useNow(15_000)
  const minutes = Math.max(0, Math.floor((Date.parse(event.eventDate) - now) / 60_000))
  const units = [
    ['Days', Math.floor(minutes / 1440)],
    ['Hrs', Math.floor(minutes / 60) % 24],
    ['Min', minutes % 60],
  ]

  return (
    <div className={`relative z-40 mx-2 flex items-center justify-between gap-3 rounded-xl border border-espresso bg-surface p-3 sm:mx-5 sm:px-4 ${hardShadow}`}>
      <div className="min-w-0">
        <p className="font-mono text-[10px] font-bold tracking-widest text-muted uppercase">Next up</p>
        <p className="line-clamp-2 font-display text-xl leading-none font-extrabold uppercase">{event.title}</p>
      </div>
      <dl className="flex shrink-0 gap-1.5">
        {units.map(([label, value]) => (
          <div key={label} className="flex w-14 flex-col-reverse items-center rounded-lg bg-espresso py-1.5 text-alabaster">
            <dt className="font-mono text-[9px] tracking-widest uppercase">{label}</dt>
            <dd className="font-mono text-2xl leading-7 font-bold tabular-nums">{String(value).padStart(2, '0')}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function HeroTickets({ events, isLoading }) {
  if (isLoading) {
    return <div aria-hidden="true" className="h-80 rounded-xl bg-espresso/10 motion-safe:animate-pulse sm:h-[420px]" />
  }
  if (events.length === 0) return null

  const hot = events.slice(0, slots.length).find(isSellingFast)

  return (
    <div className="mx-auto w-full max-w-lg">
      <div className="relative h-[17rem] sm:h-[22rem]">
        {events.slice(0, slots.length).map((event, i) => (
          <HeroTicket key={event.eventId} event={event} className={slots[i]} />
        ))}
        {hot && (
          <p className="absolute top-32 -right-1 z-40 flex size-20 -rotate-12 flex-col items-center justify-center rounded-full border-4 border-double border-vermilion bg-paper font-display leading-none font-extrabold text-vermilion uppercase">
            <span className="text-sm">Selling</span>
            <span className="text-2xl">fast</span>
            <span className="sr-only">: {hot.title}</span>
          </p>
        )}
      </div>
      <NextUpCountdown event={events[0]} />
    </div>
  )
}

export default HeroTickets
