import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useSpring, useTransform } from 'motion/react'
import { Link } from 'react-router'
import { formatDateStamp, formatEventTime, formatPrice } from '../../lib/format.js'
import { isSellingFast } from '../../lib/homeEvents.js'
import EventImage from './EventImage.jsx'

// Front ticket first. The third one is dropped on phones to keep the stack short.
const slots = [
  { className: 'top-24 left-0 z-30 sm:top-48', rotate: 1.5, depth: 34 },
  { className: 'top-6 left-4 z-20 sm:top-24', rotate: -4, depth: 20 },
  { className: 'top-0 left-8 z-10 max-sm:hidden', rotate: 5, depth: 8 },
]

const notch = 'absolute -left-2.5 size-5 rounded-full bg-night'

function HeroTicket({ event, slot, index, pointerX, pointerY }) {
  const stamp = formatDateStamp(event.eventDate)
  const x = useTransform(pointerX, (v) => v * slot.depth)
  const y = useTransform(pointerY, (v) => v * slot.depth)

  return (
    <motion.div style={{ x, y }} className={`absolute w-[calc(100%-2rem)] ${slot.className}`}>
      <motion.div
        initial={{ opacity: 0, y: 90, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: slot.rotate }}
        whileHover={{ y: -14, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 140, damping: 16, delay: 0.25 + (2 - index) * 0.12 }}
      >
        <Link
          to={`/events/${event.eventId}`}
          className="flex h-44 overflow-hidden rounded-2xl bg-surface text-espresso shadow-2xl shadow-black/50 focus-visible:ring-4 focus-visible:ring-vermilion/60 focus-visible:outline-none"
        >
          <EventImage src={event.imageUrl} alt="" className="h-full w-28 shrink-0 max-sm:hidden" />
          <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
            <div>
              <p className="text-[11px] font-bold tracking-[0.12em] text-vermilion uppercase">{event.category}</p>
              <p className="line-clamp-2 font-headline text-2xl leading-7 font-extrabold uppercase">{event.title}</p>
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
            className="relative flex w-24 shrink-0 flex-col items-center justify-center border-l-2 border-dashed border-outline-variant"
          >
            <span className={`${notch} -top-2.5`} aria-hidden="true" />
            <span className={`${notch} -bottom-2.5`} aria-hidden="true" />
            <span className="text-xs font-bold tracking-widest text-muted uppercase">{stamp.weekday}</span>
            <span className="font-headline text-5xl leading-none font-extrabold">{stamp.day}</span>
            <span className="text-xs font-bold tracking-widest text-vermilion uppercase">{stamp.month}</span>
          </time>
        </Link>
      </motion.div>
    </motion.div>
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

// Each new value rolls in from below, like a departures board.
function RollingNumber({ value }) {
  return (
    <span className="relative block h-8 w-full overflow-hidden text-center">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="block font-mono text-2xl leading-8 font-bold tabular-nums"
        >
          {String(value).padStart(2, '0')}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function NextUpCountdown({ event }) {
  const now = useNow(1000)
  const seconds = Math.max(0, Math.floor((Date.parse(event.eventDate) - now) / 1000))
  const units = [
    ['Days', Math.floor(seconds / 86_400)],
    ['Hrs', Math.floor(seconds / 3600) % 24],
    ['Min', Math.floor(seconds / 60) % 60],
    ['Sec', seconds % 60],
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7, type: 'spring', stiffness: 140, damping: 18 }}
      className="relative z-40 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 text-white shadow-2xl backdrop-blur-xl sm:px-5"
    >
      <div className="min-w-0 flex-1 basis-32">
        <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.12em] uppercase">
          <span className="size-2 rounded-full bg-brand-red motion-safe:animate-pulse" aria-hidden="true" />
          Next up
        </p>
        <p className="line-clamp-1 font-headline text-lg font-semibold">{event.title}</p>
      </div>
      <dl className="flex gap-1.5">
        {units.map(([label, value]) => (
          <div key={label} className="flex w-12 flex-col-reverse items-center rounded-lg bg-black/40 py-1.5">
            <dt className="text-[9px] tracking-widest text-white/70 uppercase">{label}</dt>
            <dd className="w-full">
              <RollingNumber value={value} />
            </dd>
          </div>
        ))}
      </dl>
    </motion.div>
  )
}

// `pointerX`/`pointerY` run from -0.5 to 0.5 across the hero.
function HeroTickets({ events, isLoading, pointerX, pointerY }) {
  const smoothX = useSpring(pointerX, { stiffness: 90, damping: 20 })
  const smoothY = useSpring(pointerY, { stiffness: 90, damping: 20 })
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-9, 9])
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [7, -7])

  if (isLoading) return <div aria-hidden="true" className="h-96 rounded-2xl bg-white/10 motion-safe:animate-pulse sm:h-[480px]" />
  if (events.length === 0) return null

  const stack = events.slice(0, slots.length)
  const hot = stack.find(isSellingFast)

  return (
    <div className="mx-auto w-full max-w-lg">
      <motion.div style={{ rotateX, rotateY, transformPerspective: 1100 }} className="relative h-[19rem] sm:h-[25rem]">
        {stack.map((event, i) => (
          <HeroTicket key={event.eventId} event={event} slot={slots[i]} index={i} pointerX={smoothX} pointerY={smoothY} />
        ))}
        <p className="absolute -top-3 right-0 z-40 rounded-full bg-vermilion px-4 py-2 text-xs font-bold text-on-accent shadow-xl motion-safe:animate-float">
          {hot ? `Selling fast: ${hot.title}` : `${events[0].availableSeats} seats left for the next show`}
        </p>
      </motion.div>
      <NextUpCountdown event={events[0]} />
    </div>
  )
}

export default HeroTickets
