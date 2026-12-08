import { useState } from 'react'
import { STATUS_OPTIONS } from '../../lib/adminEventsUrl.js'
import { categories } from '../../lib/categories.js'
import { fieldBase, labelText } from '../../lib/formStyles.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import { DateField, SelectField } from './FilterFields.jsx'

// Remount it (via key) when the URL filters change so the defaults stay in sync.
function AdminEventsFilterBar({ filters, isFiltered, onApply, onClear }) {
  const [from, setFrom] = useState(filters.from)
  const [to, setTo] = useState(filters.to)

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onApply({
      search: String(form.get('search') ?? '').trim(),
      category: String(form.get('category') ?? ''),
      status: String(form.get('status') ?? ''),
      from: String(form.get('from') ?? ''),
      to: String(form.get('to') ?? ''),
    })
  }

  return (
    <form
      role="search"
      aria-label="Filter events"
      onSubmit={handleSubmit}
      className="grid grid-cols-1 items-end gap-4 rounded-xl border border-outline-variant bg-surface p-4 md:grid-cols-2 lg:grid-cols-12"
    >
      <label className="flex flex-col gap-1 md:col-span-2 lg:col-span-4">
        <span className={labelText}>Search title or venue</span>
        <span className="relative flex items-center">
          <Icon name="search" className="pointer-events-none absolute left-3 text-[20px] text-muted" />
          <input
            type="search"
            name="search"
            defaultValue={filters.search}
            maxLength={100}
            placeholder="Event title or venue"
            className={`${fieldBase} pr-3 pl-10 placeholder:text-muted`}
          />
        </span>
      </label>

      <SelectField label="Category" name="category" defaultValue={filters.category}>
        <option value="">All categories</option>
        {categories.map(({ value }) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </SelectField>

      <SelectField label="Status" name="status" defaultValue={filters.status}>
        {STATUS_OPTIONS.map(({ value, label }) => (
          <option key={value || 'all'} value={value}>
            {label}
          </option>
        ))}
      </SelectField>

      <DateField label="From" name="from" defaultValue={filters.from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
      <DateField label="To" name="to" defaultValue={filters.to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />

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

export default AdminEventsFilterBar
