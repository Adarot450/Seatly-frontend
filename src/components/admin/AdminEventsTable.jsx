import { formatEventDateLong, formatPrice } from '../../lib/format.js'
import EventImage from '../home/EventImage.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import EventStatusBadge from './EventStatusBadge.jsx'

const th = 'px-3 py-3 text-left text-xs font-semibold tracking-[0.08em] text-muted uppercase'
const td = 'px-3 py-3 align-middle'

function AdminEventsTable({ events, pendingId, onDeactivate, onReactivate }) {
  return (
    <div className="relative overflow-x-auto rounded-xl border border-outline-variant bg-surface">
      <table className="stack-table w-full text-sm">
        <caption className="sr-only">Events</caption>
        <thead className="border-b border-outline-variant bg-surface-container-low">
          <tr>
            <th scope="col" className={th}>Event</th>
            <th scope="col" className={th}>Date</th>
            <th scope="col" className={`${th} text-right`}>Price</th>
            <th scope="col" className={`${th} text-right`}>Seats booked</th>
            <th scope="col" className={th}>Status</th>
            <th scope="col" className={`${th} text-right`}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {events.map((event) => {
            const booked = event.totalSeats - event.availableSeats
            const isPending = pendingId === event.eventId
            return (
              <tr
                key={event.eventId}
                className={`transition-colors duration-[120ms] hover:bg-surface-container-low ${event.isActive ? '' : 'bg-surface-container-low/60'}`}
              >
                <td data-wide className={`${td} w-full max-w-0`}>
                  <div className="flex items-center gap-3">
                    <EventImage src={event.imageUrl} alt={event.title} className="h-12 w-16 shrink-0 rounded-lg" />
                    <div className="min-w-0">
                      <p className="font-semibold text-espresso xl:truncate">{event.title}</p>
                      <p className="text-xs text-muted xl:truncate">
                        {event.category} · {event.location}
                      </p>
                    </div>
                  </div>
                </td>
                <td data-label="Date" className={`${td} whitespace-nowrap text-muted`}>{formatEventDateLong(event.eventDate)}</td>
                <td data-label="Price" className={`${td} text-right whitespace-nowrap tabular-nums`}>{formatPrice(event.ticketPrice)}</td>
                <td data-label="Seats booked" className={`${td} text-right whitespace-nowrap tabular-nums`}>
                  {booked} / {event.totalSeats}
                </td>
                <td data-label="Status" className={td}>
                  <EventStatusBadge isActive={event.isActive} />
                </td>
                <td data-wide className={td}>
                  <div className="flex gap-2 *:flex-1 xl:justify-end xl:*:flex-none">
                    <Button size="sm" to={`/admin/events/${event.eventId}/edit`} aria-label={`Edit ${event.title}`}>
                      <Icon name="edit" className="text-[18px]" />
                      Edit
                    </Button>
                    {event.isActive ? (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => onDeactivate(event)}
                        disabled={isPending}
                        aria-label={`Deactivate ${event.title}`}
                      >
                        <Icon name="block" className="text-[18px]" />
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => onReactivate(event)}
                        disabled={isPending}
                        aria-label={`Reactivate ${event.title}`}
                      >
                        <Icon name="replay" className="text-[18px]" />
                        {isPending ? 'Reactivating…' : 'Reactivate'}
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function AdminTableSkeleton() {
  return (
    <div aria-hidden="true" className="flex skeleton flex-col gap-4 rounded-xl border border-outline-variant bg-surface p-4">
      {[0, 1, 2, 3].map((row) => (
        <div key={row} className="flex items-center gap-4">
          <div className="h-12 w-16 shrink-0 rounded-lg bg-surface-container" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-4 w-48 rounded bg-surface-container" />
            <div className="h-3 w-32 rounded bg-surface-container-low" />
          </div>
          <div className="h-4 w-28 rounded bg-surface-container-low" />
          <div className="h-8 w-40 rounded-lg bg-surface-container" />
        </div>
      ))}
    </div>
  )
}

export default AdminEventsTable
