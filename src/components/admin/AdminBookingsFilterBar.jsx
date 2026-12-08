import { useState } from 'react'
import { BOOKING_STATUS_OPTIONS } from '../../lib/adminBookingsUrl.js'
import { fieldBase, labelText } from '../../lib/formStyles.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import { DateField, SelectField } from './FilterFields.jsx'

// Remount it (via key) when the URL filters or the event list change so the defaults stay in sync.
function AdminBookingsFilterBar({ filters, events, isFiltered, onApply, onClear }) {
  const [from, setFrom] = useState(filters.from)
  const [to, setTo] = useState(filters.to)

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onApply({
      search: String(form.get('search') ?? '').trim(),
      eventId: String(form.get('eventId') ?? ''),
      status: String(form.get('status') ?? ''),
      from: String(form.get('from') ?? ''),
      to: String(form.get('to') ?? ''),
    })
  }

  return (
    <form
      role="search"
      aria-label="Filter bookings"
      onSubmit={handleSubmit}
      className="grid grid-cols-1 items-end gap-4 rounded-xl border border-outline-variant bg-surface p-4 md:grid-cols-2 lg:grid-cols-12"
    >
      <label className="flex flex-col gap-1 md:col-span-2 lg:col-span-3">
        <span className={labelText}>Search client</span>
        <span className="relative flex items-center">
          <Icon name="search" className="pointer-events-none absolute left-3 text-[20px] text-muted" />
          <input
            type="search"
            name="search"
            defaultValue={filters.search}
            maxLength={100}
            placeholder="Name or email"
            className={`${fieldBase} pr-3 pl-10 placeholder:text-muted`}
          />
        </span>
      </label>

      <SelectField label="Event" name="eventId" defaultValue={filters.eventId} className="lg:col-span-3">
        <option value="">All events</option>
        {events.map(({ eventId, title }) => (
          <option key={eventId} value={String(eventId)}>
            {title}
          </option>
        ))}
      </SelectField>

      <SelectField label="Status" name="status" defaultValue={filters.status}>
        {BOOKING_STATUS_OPTIONS.map(({ value, label }) => (
          <option key={value || 'all'} value={value}>
            {label}
          </option>
        ))}
      </SelectField>

      <DateField label="Booked from" name="from" defaultValue={filters.from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
      <DateField label="Booked to" name="to" defaultValue={filters.to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />

      <div className="flex gap-2 md:col-span-2 lg:col-span-12 lg:justify-end">
        {isFiltered && (
          <Button onClick={onClear} className="flex-1 lg:flex-none">
            Clear
          </Button>
        )}
        <Button type="submit" variant="primary" className="flex-1 lg:flex-none lg:px-8">
          Apply
        </Button>
      </div>
    </form>
  )
}

export default AdminBookingsFilterBar
