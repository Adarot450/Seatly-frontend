import { Link } from 'react-router'
import { formatEventDateLong, formatPrice, formatRate } from '../../lib/format.js'
import EventStatusBadge from './EventStatusBadge.jsx'
import OccupancyBar from './OccupancyBar.jsx'

const th = 'px-4 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted uppercase'
const td = 'px-4 py-4 align-middle'

function EventBreakdownTable({ events }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-outline-variant bg-surface">
      <table className="stack-table w-full text-sm">
        <caption className="sr-only">Sales and occupancy per event</caption>
        <thead className="border-b border-outline-variant bg-surface-container-low">
          <tr>
            <th scope="col" className={th}>Event</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={th}>Occupancy</th>
            <th scope="col" className={`${th} text-right`}>Bookings</th>
            <th scope="col" className={`${th} text-right`}>Revenue</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {events.map((event) => (
            <tr key={event.eventId} className="transition-colors duration-[120ms] hover:bg-surface-container-low">
              <td data-wide className={td}>
                <Link
                  to={`/admin/events/${event.eventId}/edit`}
                  className="tap font-semibold text-espresso hover:text-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
                >
                  {event.title}
                </Link>
                <p className="mt-0.5 text-xs text-muted">{formatEventDateLong(event.eventDate)}</p>
              </td>
              <td data-label="Status" className={td}>
                <EventStatusBadge isActive={event.isActive} />
              </td>
              <td data-wide className={`${td} w-56`}>
                <div className="flex items-center justify-between gap-2 text-xs text-muted tabular-nums">
                  <span>
                    {event.bookedSeats} / {event.totalSeats} seats
                  </span>
                  <span className="font-semibold text-espresso">{formatRate(event.occupancyRate)}</span>
                </div>
                <OccupancyBar rate={event.occupancyRate} label={`${event.title} occupancy`} className="mt-1.5" />
              </td>
              <td data-label="Bookings" className={`${td} text-right tabular-nums`}>{event.confirmedBookings}</td>
              <td data-label="Revenue" className={`${td} text-right font-semibold tabular-nums`}>{formatPrice(event.revenue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function EventBreakdownSkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-6">
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex items-center gap-6">
          <div className="h-4 flex-1 rounded bg-surface-container" />
          <div className="h-4 w-16 rounded bg-surface-container-low" />
          <div className="h-2 w-40 rounded-full bg-surface-container" />
          <div className="h-4 w-20 rounded bg-surface-container-low" />
        </div>
      ))}
    </div>
  )
}

export default EventBreakdownTable
