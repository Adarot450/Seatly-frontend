export const MAX_SEATS_PER_BOOKING = 10

export function groupSeatsByRow(seats) {
  const rows = new Map()
  for (const seat of seats) {
    if (!rows.has(seat.rowLabel)) rows.set(seat.rowLabel, [])
    rows.get(seat.rowLabel).push(seat)
  }
  return [...rows].map(([label, rowSeats]) => ({ label, seats: rowSeats }))
}

export function parseSeatIds(value) {
  if (!value) return []
  const ids = value
    .split(',')
    .map((part) => Number.parseInt(part, 10))
    .filter((id) => Number.isInteger(id) && id > 0)
  return [...new Set(ids)]
}

export function serializeSeatIds(ids) {
  return ids.join(',')
}

export function getSeatState(seat, selectedIds) {
  if (seat.isBooked) return 'booked'
  return selectedIds.has(seat.seatId) ? 'selected' : 'available'
}

export function seatLabel(seat) {
  return `${seat.rowLabel}${seat.seatNumber}`
}

export function hasEventStarted(event, now) {
  return new Date(event.eventDate).getTime() <= now
}

export function bookingSeatsUrl(eventId, seatIds, step = '') {
  const path = `/events/${eventId}/book${step ? `/${step}` : ''}`
  return seatIds.length > 0 ? `${path}?seats=${serializeSeatIds(seatIds)}` : path
}

export function bookingCode(bookingId) {
  return `STL-${String(bookingId).padStart(5, '0')}`
}

export function formatSeatList(seats) {
  return seats.map(seatLabel).join(', ')
}
