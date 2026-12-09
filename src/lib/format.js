const EVENT_TIME_ZONE = 'Africa/Cairo'

const dayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: EVENT_TIME_ZONE,
})

const timeFormatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: EVENT_TIME_ZONE,
})

const priceFormatter = new Intl.NumberFormat('en-EG', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatEventDate(iso) {
  const date = new Date(iso)
  return `${dayFormatter.format(date)} · ${timeFormatter.format(date)}`
}

export function formatPrice(amount) {
  return `EGP ${priceFormatter.format(amount)}`
}

// Counted in Cairo calendar days: "Tonight", "Tomorrow", "In 5 days".
export function formatCountdown(iso, now = new Date()) {
  const days = Math.round((Date.parse(toDateParam(new Date(iso))) - Date.parse(toDateParam(now))) / 86_400_000)
  if (days <= 0) return 'Tonight'
  if (days === 1) return 'Tomorrow'
  return `In ${days} days`
}

// 0.0123 -> "1.2%"
export function formatRate(rate) {
  return `${Math.round(rate * 1000) / 10}%`
}

export function toDateParam(date) {
  return date.toLocaleDateString('en-CA', { timeZone: EVENT_TIME_ZONE })
}

const longDayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: EVENT_TIME_ZONE,
})

const monthYearFormatter = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  year: 'numeric',
  timeZone: EVENT_TIME_ZONE,
})

export function formatMonthYear(iso) {
  return monthYearFormatter.format(new Date(iso))
}

export function formatEventDateLong(iso) {
  const date = new Date(iso)
  return `${longDayFormatter.format(date)} · ${timeFormatter.format(date)}`
}

export function formatEventDay(iso) {
  return longDayFormatter.format(new Date(iso))
}

export function formatEventTime(iso) {
  return timeFormatter.format(new Date(iso))
}

// For "YYYY-MM-DD" day keys, which are already calendar days.
const dayKeyFormatter = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

export function formatDayKey(key) {
  return dayKeyFormatter.format(new Date(key))
}

const compactFormatter = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

export function formatCompact(value) {
  return compactFormatter.format(value)
}

const stampFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  timeZone: EVENT_TIME_ZONE,
})

// The parts of a stamped date: { weekday: 'Sat', day: '12', month: 'Dec' }.
export function formatDateStamp(iso) {
  return Object.fromEntries(stampFormatter.formatToParts(new Date(iso)).map(({ type, value }) => [type, value]))
}
