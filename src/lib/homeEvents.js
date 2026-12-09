import { toDateParam } from './format.js'

const DAY = 86_400_000
const SELLING_FAST_SHARE = 0.7

function bookedShare({ availableSeats, totalSeats }) {
  return totalSeats > 0 ? 1 - availableSeats / totalSeats : 0
}

export function isSellingFast(event) {
  return event.availableSeats > 0 && bookedShare(event) >= SELLING_FAST_SHARE
}

// Most booked first (by share of the hall), sooner date breaking ties. Sold out events are left out.
export function trendingEvents(events, count) {
  return events
    .filter((event) => event.availableSeats > 0)
    .sort((a, b) => bookedShare(b) - bookedShare(a) || Date.parse(a.eventDate) - Date.parse(b.eventDate))
    .slice(0, count)
}

// Thursday to Sunday of the current week in Cairo, starting no earlier than today.
export function weekendDays(now = new Date()) {
  const today = Date.parse(toDateParam(now))
  const sunday = today + ((7 - new Date(today).getUTCDay()) % 7) * DAY
  return [3, 2, 1, 0]
    .map((back) => sunday - back * DAY)
    .map((time) => ({
      key: new Date(time).toISOString().slice(0, 10),
      label: new Date(time).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }),
      isPast: time < today,
    }))
}
