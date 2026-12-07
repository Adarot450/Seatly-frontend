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

export const CUSTOM_RANGE = 'custom'

export const CUSTOM_RANGE_OPTION = { value: CUSTOM_RANGE, label: 'Custom range…' }

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

// A yyyy-mm-dd value that is a real calendar date, or ''.
export function normalizeDateParam(value) {
  if (!value || !DATE_PATTERN.test(value)) return ''
  return toUtcParam(parseDateParam(value)) === value ? value : ''
}

// Why a custom range can't be used, or null when it's fine.
export function customRangeError(from, to) {
  if (!from && !to) return 'Choose a start date, an end date, or both.'
  if (from && to && from > to) return 'The start date must be on or before the end date.'
  return null
}

// A custom range needs valid dates from the URL; anything else falls back to the default preset.
export function normalizeDateRange(value, options, from = '', to = '') {
  if (value === CUSTOM_RANGE) return customRangeError(from, to) ? '' : CUSTOM_RANGE
  return options.some((option) => option.value === value) ? value : ''
}

// The API dates for the chosen range. The catalog only lists upcoming events, so a custom
// range never starts before today.
export function resolveDateRange(dateRange, options, from = '', to = '') {
  if (dateRange !== CUSTOM_RANGE) {
    const { startDate, endDate } = options.find((option) => option.value === dateRange) ?? options[0]
    return { startDate, endDate }
  }
  const today = options[0].startDate
  return { startDate: from && from > today ? from : today, endDate: to || undefined }
}
