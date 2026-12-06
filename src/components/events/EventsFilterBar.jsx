import { useState } from 'react'
import { categories } from '../../lib/categories.js'
import { CUSTOM_RANGE, CUSTOM_RANGE_OPTION, customRangeError } from '../../lib/dateRanges.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

const labelText = 'text-xs leading-4 font-semibold tracking-[0.02em] text-espresso'
const fieldBase =
  'min-h-11 w-full rounded-lg border border-outline-variant bg-white text-sm text-espresso focus:border-vermilion focus:ring-2 focus:ring-vermilion/40 focus:outline-none'

function SelectField({ label, name, defaultValue, onChange, children }) {
  return (
    <label className="flex flex-col gap-1 lg:col-span-3">
      <span className={labelText}>{label}</span>
      <span className="relative flex items-center">
        <select
          name={name}
          defaultValue={defaultValue}
          onChange={onChange}
          className={`${fieldBase} cursor-pointer appearance-none pr-10 pl-3`}
        >
          {children}
        </select>
        <Icon name="expand_more" className="pointer-events-none absolute right-3 text-[20px] text-muted" />
      </span>
    </label>
  )
}

function DateInput({ label, name, value, min, max, invalid, onChange }) {
  return (
    <label className="flex flex-col gap-1 lg:col-span-5">
      <span className={labelText}>{label}</span>
      <input
        type="date"
        name={name}
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={invalid ? 'date-range-error' : undefined}
        className={`${fieldBase} px-3 ${invalid ? 'border-error' : ''}`}
      />
    </label>
  )
}

// Remounted (via key) whenever the URL filters change, so local state starts from them.
function EventsFilterBar({ search, category, dateRange, from, to, dateRangeOptions, onApply }) {
  const [selectedRange, setSelectedRange] = useState(dateRange)
  const [customFrom, setCustomFrom] = useState(from)
  const [customTo, setCustomTo] = useState(to)
  const [rangeError, setRangeError] = useState(null)
  const isCustom = selectedRange === CUSTOM_RANGE
  const today = dateRangeOptions[0].startDate

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (isCustom) {
      const error = customRangeError(customFrom, customTo)
      if (error) {
        setRangeError(error)
        return
      }
    }
    onApply({
      search: String(form.get('search') ?? '').trim(),
      category: String(form.get('category') ?? ''),
      dateRange: selectedRange,
      from: isCustom ? customFrom : '',
      to: isCustom ? customTo : '',
    })
  }

  const updateFrom = (value) => {
    setCustomFrom(value)
    setRangeError(null)
  }

  const updateTo = (value) => {
    setCustomTo(value)
    setRangeError(null)
  }

  return (
    <form
      role="search"
      aria-label="Filter events"
      noValidate
      onSubmit={handleSubmit}
      className="grid grid-cols-1 items-end gap-4 rounded-xl border border-outline-variant bg-white p-4 md:grid-cols-2 lg:grid-cols-12"
    >
      <label className={`flex flex-col gap-1 md:col-span-2 ${isCustom ? 'lg:col-span-6' : 'lg:col-span-4'}`}>
        <span className={labelText}>Search title or venue</span>
        <span className="relative flex items-center">
          <Icon name="search" className="pointer-events-none absolute left-3 text-[20px] text-muted" />
          <input
            type="search"
            name="search"
            defaultValue={search}
            maxLength={100}
            placeholder="Cairo Opera, Cairokee, IMAX..."
            className={`${fieldBase} pr-3 pl-10 placeholder:text-muted`}
          />
        </span>
      </label>

      <SelectField label="Category" name="category" defaultValue={category}>
        <option value="">All Categories ({categories.length})</option>
        {categories.map(({ value }) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </SelectField>

      <SelectField
        label="Date range"
        name="dateRange"
        defaultValue={dateRange}
        onChange={(event) => {
          setSelectedRange(event.target.value)
          setRangeError(null)
        }}
      >
        {[...dateRangeOptions, CUSTOM_RANGE_OPTION].map(({ value, label }) => (
          <option key={value || 'any'} value={value}>
            {label}
          </option>
        ))}
      </SelectField>

      {isCustom && (
        <>
          <DateInput
            label="From"
            name="from"
            value={customFrom}
            min={today}
            max={customTo || undefined}
            invalid={Boolean(rangeError)}
            onChange={updateFrom}
          />
          <DateInput
            label="To"
            name="to"
            value={customTo}
            min={customFrom || today}
            invalid={Boolean(rangeError)}
            onChange={updateTo}
          />
          {rangeError && (
            <p id="date-range-error" role="alert" className="text-xs text-error md:col-span-2 lg:order-last lg:col-span-12">
              {rangeError}
            </p>
          )}
        </>
      )}

      <Button type="submit" variant="primary" className="w-full md:col-span-2 lg:col-span-2">
        Apply
      </Button>
    </form>
  )
}

export default EventsFilterBar
