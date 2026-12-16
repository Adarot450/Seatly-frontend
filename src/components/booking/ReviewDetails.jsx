import { formatEventDate } from '../../lib/format.js'
import { seatLabel } from '../../lib/seats.js'
import EventImage from '../home/EventImage.jsx'

const cardClass = 'flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6'
const eyebrowClass = 'text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] text-vermilion uppercase'

export function SeatChips({ seats, tone = 'default' }) {
  const toneClass = tone === 'unavailable' ? 'bg-error-container text-on-error-container line-through' : 'bg-surface-container text-espresso'
  return (
    <ul className="flex flex-wrap gap-2">
      {seats.map((seat) => (
        <li key={seat.seatId} className={`rounded-md px-2 py-1 font-mono text-[11px] max-sm:text-xs leading-4 ${toneClass}`}>
          {seatLabel(seat)}
        </li>
      ))}
    </ul>
  )
}

function DetailField({ label, value }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs leading-4 tracking-[0.01em] text-muted">{label}</dt>
      <dd className="truncate text-sm leading-5 font-semibold">{value}</dd>
    </div>
  )
}

function ReviewDetails({ event, seats, user }) {
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <section aria-labelledby="review-event-title" className={cardClass}>
        <div className="flex flex-col gap-4 sm:flex-row">
          <EventImage src={event.imageUrl} alt={event.title} className="h-40 w-full shrink-0 rounded-lg sm:h-28 sm:w-40" />
          <div className="flex min-w-0 flex-col gap-1">
            <span className={eyebrowClass}>{event.category} · Reserved seating</span>
            <h2 id="review-event-title" className="font-sans text-2xl leading-[30px] font-bold tracking-[-0.01em]">
              {event.title}
            </h2>
            <p className="text-sm leading-5 text-muted">{event.location}</p>
            <p className="text-sm leading-5 text-muted">
              <time dateTime={event.eventDate}>{formatEventDate(event.eventDate)}</time>
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
          <h3 className="font-sans text-sm leading-5 font-semibold">Selected Seats ({seats.length})</h3>
          <SeatChips seats={seats} />
        </div>
      </section>

      <section aria-labelledby="ticket-holder-title" className={cardClass}>
        <h2 id="ticket-holder-title" className="font-sans text-lg leading-[26px] font-semibold">
          Ticket Holder Details
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailField label="Full Name" value={user.fullName} />
          <DetailField label="Email" value={user.email} />
        </dl>
      </section>
    </div>
  )
}

export function ReviewDetailsSkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-6">
      <div className="flex gap-4 rounded-xl border border-outline-variant bg-surface p-6">
        <div className="h-28 w-40 rounded-lg bg-surface-container" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-3 w-1/3 rounded bg-surface-container" />
          <div className="h-6 w-2/3 rounded bg-surface-container" />
          <div className="h-3 w-1/2 rounded bg-surface-container" />
        </div>
      </div>
      <div className="h-32 rounded-xl border border-outline-variant bg-surface" />
    </div>
  )
}

export default ReviewDetails
