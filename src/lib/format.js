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
