import { toDateParam } from './format.js'

const DAY_MS = 86_400_000

export const REVENUE_RANGES = [
  { id: '7d', label: '7 days', days: 7 },
  { id: '30d', label: '30 days', days: 30 },
  { id: 'all', label: 'All time', days: null },
]

// Day keys are Cairo calendar days ("2026-12-07"); parsing one gives that day's UTC midnight.
const dayKey = (iso) => toDateParam(new Date(iso))

// Confirmed revenue per booking day, with empty days filled in so the line doesn't skip them.
export function revenueByDay(bookings, days, now) {
  const totals = new Map()
  for (const booking of bookings) {
    if (booking.status !== 'Confirmed') continue
    const key = dayKey(booking.bookingDate)
    totals.set(key, (totals.get(key) ?? 0) + booking.totalPrice)
  }
  const end = Date.parse(dayKey(now))
  const earliest = Math.min(end, ...[...totals.keys()].map((key) => Date.parse(key)))
  const start = days ? end - (days - 1) * DAY_MS : earliest
  const series = []
  for (let time = start; time <= end; time += DAY_MS) {
    const key = new Date(time).toISOString().slice(0, 10)
    series.push({ day: key, revenue: totals.get(key) ?? 0 })
  }
  return series
}

export function ticketsByCategory(bookings) {
  const totals = new Map()
  for (const booking of bookings) {
    if (booking.status !== 'Confirmed') continue
    totals.set(booking.eventCategory, (totals.get(booking.eventCategory) ?? 0) + booking.seats.length)
  }
  return [...totals].map(([category, tickets]) => ({ category, tickets })).sort((a, b) => b.tickets - a.tickets)
}

export function topOccupancy(events, limit = 8) {
  return events
    .filter((event) => event.totalSeats > 0 && event.bookedSeats > 0)
    .sort((a, b) => b.occupancyRate - a.occupancyRate)
    .slice(0, limit)
}
