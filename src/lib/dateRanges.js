import { toDateParam } from './format.js'

const DAY_MS = 24 * 60 * 60 * 1000
const FRIDAY = 5

const monthFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' })

function parseDateParam(param) {
  return new Date(`${param}T00:00:00Z`)
}

function toUtcParam(date) {
  return date.toISOString().slice(0, 10)
}

function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS)
}

// Dates are calculated on Cairo's calendar day; Egypt's weekend is Friday–Saturday.
export function getDateRangeOptions(now = new Date()) {
  const today = parseDateParam(toDateParam(now))
  const weekday = today.getUTCDay()
  const weekendStart = weekday === 6 ? today : addDays(today, (FRIDAY - weekday + 7) % 7)
  const weekendEnd = weekday === 6 ? today : addDays(weekendStart, 1)
  const monthEnd = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0))

  return [
    { value: '', label: 'Any upcoming date', startDate: toUtcParam(today) },
    { value: 'weekend', label: 'This weekend', startDate: toUtcParam(weekendStart), endDate: toUtcParam(weekendEnd) },
    { value: 'week', label: 'Next 7 days', startDate: toUtcParam(today), endDate: toUtcParam(addDays(today, 6)) },
    {
      value: 'month',
      label: `This month (${monthFormatter.format(today)})`,
      startDate: toUtcParam(today),
      endDate: toUtcParam(monthEnd),
    },
  ]
}

export function normalizeDateRange(value, options) {
  return options.some((option) => option.value === value) ? value : ''
}
