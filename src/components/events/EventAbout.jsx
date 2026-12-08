import { Link } from 'react-router'
import { eventGuide } from '../../lib/eventGuide.js'
import { formatPrice } from '../../lib/format.js'
import { MAX_SEATS_PER_BOOKING } from '../../lib/seats.js'
import Reveal from '../motion/Reveal.jsx'
import Icon from '../ui/Icon.jsx'

const card = 'rounded-xl border border-outline-variant bg-surface p-5'
const heading = 'text-xl leading-7 font-semibold'

function EventAbout({ event }) {
  const guide = eventGuide(event.category)
  const description = event.description?.trim()
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.location)}`
  const needs = [
    ['schedule', 'Arrive', guide.arrive],
    ['event', 'Usual length', guide.length],
    ['group', 'Age guidance', guide.age],
    ['accessible', 'Accessibility', 'Ask the venue about step-free access before booking'],
  ]
  const policies = [
    `${formatPrice(event.ticketPrice)} per seat with no booking fee, up to ${MAX_SEATS_PER_BOOKING} seats per booking.`,
    'One QR ticket per booking. Show it on your phone or print it.',
    'Cancel from My Bookings any time before the event starts, and the seats are released.',
  ]

  return (
    <div className="flex flex-col gap-8">
      <Reveal as="section" aria-labelledby="about-event" className="flex flex-col gap-3">
        <h2 id="about-event" className={heading}>
          About this event
        </h2>
        {description && <p className="text-base leading-6 whitespace-pre-line">{description}</p>}
        <p className="text-base leading-6 text-muted">
          {guide.intro} <strong className="font-semibold text-espresso">{event.title}</strong> takes place at {event.location}, in a
          hall of {event.totalSeats} numbered seats.
        </p>
      </Reveal>

      <Reveal as="section" aria-labelledby="expect-heading" className="flex flex-col gap-3">
        <h2 id="expect-heading" className={heading}>
          What to expect
        </h2>
        <ul className="flex flex-col gap-2">
          {guide.expect.map((line) => (
            <li key={line} className="flex items-start gap-2 text-sm">
              <Icon name="check_circle" className="mt-0.5 text-[18px] text-vermilion" />
              {line}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal as="section" aria-labelledby="know-heading" className="flex flex-col gap-3">
        <h2 id="know-heading" className={heading}>
          Good to know
        </h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {needs.map(([icon, label, text]) => (
            <div key={label} className={`${card} flex gap-3`}>
              <Icon name={icon} className="text-[22px] text-vermilion" />
              <div>
                <dt className="text-xs text-muted">{label}</dt>
                <dd className="text-sm font-semibold">{text}</dd>
              </div>
            </div>
          ))}
        </dl>
        <p className="text-xs text-muted">Typical guidance for {event.category.toLowerCase()} events. The venue’s own rules apply on the day.</p>
      </Reveal>

      <Reveal as="section" aria-labelledby="venue-heading" className="flex flex-col gap-3">
        <h2 id="venue-heading" className={heading}>
          Venue
        </h2>
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface">
          {/* A drawn street grid, not a real map: the link below opens the real one. */}
          <div
            aria-hidden="true"
            className="flex h-36 items-center justify-center bg-surface-container-low bg-[linear-gradient(var(--color-outline-variant)_1px,transparent_1px),linear-gradient(90deg,var(--color-outline-variant)_1px,transparent_1px)] bg-size-[28px_28px]"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-vermilion text-on-accent shadow-lg">
              <Icon name="location_on" className="text-[26px]" />
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-sm font-semibold">{event.location}</p>
            <a href={mapUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-vermilion hover:text-brand-red">
              <Icon name="map" className="text-[18px]" />
              Open in Google Maps
            </a>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" aria-labelledby="policy-heading" className={`${card} flex flex-col gap-3`}>
        <h2 id="policy-heading" className={heading}>
          Tickets and cancellation
        </h2>
        <ul className="flex list-disc flex-col gap-1.5 pl-5 text-sm text-muted">
          {policies.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <Link to="/help" className="self-start text-sm font-semibold text-vermilion hover:text-brand-red">
          More questions? Read the help page
        </Link>
      </Reveal>
    </div>
  )
}

export default EventAbout
