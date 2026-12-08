import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { formatDateStamp, formatEventTime, formatPrice } from '../../lib/format.js'
import { isSellingFast } from '../../lib/homeEvents.js'

const panel = 'rounded-xl border border-outline-variant bg-surface'

// Front ticket first. The third one is dropped on phones to keep the stack short.
const slots = [
  'top-20 left-0 z-30 rotate-1 sm:top-40',
  'top-0 left-3 z-20 -rotate-2 sm:top-20',
  'top-0 left-4 z-10 rotate-2 max-sm:hidden',
]

// The punched holes where the stub tears off, filled with the hero's own background.
const notch = 'absolute -left-[9px] size-4 rounded-full border border-outline-variant bg-surface-container-low'

function HeroTicket({ event, className }) {
  const stamp = formatDateStamp(event.eventDate)

  return (
    <Link
      to={`/events/${event.eventId}`}
      className={`absolute flex h-40 w-[calc(100%-1.5rem)] shadow-lg transition-colors duration-[120ms] ease-out hover:border-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${panel} ${className}`}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:px-6">
        <div>
          <p className="text-[11px] leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase">{event.category}</p>
          <p className="line-clamp-2 font-headline text-2xl leading-7 font-bold uppercase">{event.title}</p>
        </div>
        <div>
          <p className="truncate text-xs text-muted">{event.location}</p>
          <p className="font-mono text-xs font-semibold tabular-nums">
            {formatPrice(event.ticketPrice)} · {formatEventTime(event.eventDate)}
          </p>
        </div>
      </div>
      <time
        dateTime={event.eventDate}
        className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l border-dashed border-outline-variant sm:w-28"
      >
        <span className={`${notch} -top-[9px]`} aria-hidden="true" />
        <span className={`${notch} -bottom-[9px]`} aria-hidden="true" />
        <span className="text-xs font-semibold tracking-wider text-muted uppercase">{stamp.weekday}</span>
        <span className="font-headline text-4xl leading-none font-bold">{stamp.day}</span>
        <span className="text-xs font-semibold tracking-wider text-muted uppercase">{stamp.month}</span>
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
    <div className={`relative z-40 flex items-center justify-between gap-3 p-3 shadow-lg sm:px-4 ${panel}`}>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-[0.03em] text-vermilion uppercase">Next up</p>
        <p className="line-clamp-2 font-headline text-lg leading-6 font-semibold">{event.title}</p>
      </div>
      <dl className="flex shrink-0 gap-1.5">
        {units.map(([label, value]) => (
          <div key={label} className="flex w-14 flex-col-reverse items-center rounded-lg bg-espresso py-1.5 text-alabaster">
            <dt className="text-[10px] tracking-wider uppercase">{label}</dt>
            <dd className="font-mono text-2xl leading-7 font-bold tabular-nums">{String(value).padStart(2, '0')}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function HeroTickets({ events, isLoading }) {
  if (isLoading) {
    return <div aria-hidden="true" className="h-80 rounded-xl bg-surface-container motion-safe:animate-pulse sm:h-[420px]" />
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
          <p className="absolute top-16 right-0 z-40 rounded-full bg-vermilion px-3 py-1 text-xs font-semibold text-on-accent sm:top-36">
            Selling fast<span className="sr-only">: {hot.title}</span>
          </p>
        )}
      </div>
      <NextUpCountdown event={events[0]} />
    </div>
  )
}

export default HeroTickets
