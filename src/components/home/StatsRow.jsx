import { useRef } from 'react'
import { useInView } from 'motion/react'
import { useCountUp } from '../../hooks/useMotion.js'
import Reveal from '../motion/Reveal.jsx'

function Counter({ value }) {
  const current = useCountUp(value, 1400)
  return Math.round(current).toLocaleString('en-EG')
}

function Stat({ value, label, delay }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })

  return (
    <Reveal delay={delay} className="px-4 py-2 text-center">
      <p ref={ref} className="font-headline text-5xl leading-none font-extrabold text-vermilion tabular-nums lg:text-6xl">
        {inView ? <Counter value={value} /> : 0}
      </p>
      <p className="mt-2 text-xs font-bold tracking-[0.14em] text-muted uppercase">{label}</p>
    </Reveal>
  )
}

// Every number is counted from the upcoming events the API returned.
function StatsRow({ events }) {
  if (events.length === 0) return null
  const stats = [
    ['Upcoming events', events.length],
    ['Venues', new Set(events.map((e) => e.location)).size],
    ['Seats open now', events.reduce((sum, e) => sum + e.availableSeats, 0)],
    ['Categories', new Set(events.map((e) => e.category)).size],
  ]

  return (
    <section aria-label="Seatly right now" className="border-b border-outline-variant bg-surface">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-y-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-outline-variant">
        {stats.map(([label, value], i) => (
          <Stat key={label} label={label} value={value} delay={i * 0.08} />
        ))}
      </div>
    </section>
  )
}

export default StatsRow
