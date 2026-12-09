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

export function getSeatState(seat, selectedIds, heldIds) {
  if (seat.isBooked) return 'booked'
  if (selectedIds.has(seat.seatId)) return 'selected'
  return heldIds?.has(seat.seatId) ? 'held' : 'available'
}

// A seat can't be picked when it's booked or another shopper is holding it.
export function isSeatTaken(seat, heldIds) {
  return seat.isBooked || Boolean(heldIds?.has(seat.seatId))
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

// The ticket QR carries the printed booking reference, e.g. "STL-00012".
export function ticketPayload(bookingId) {
  return bookingCode(bookingId)
}

// Reads a booking id back from a scanned or typed reference: "STL-00012", "stl 12" or "12".
export function parseTicketCode(text) {
  const match = /^\s*(?:STL[-\s]?)?0*(\d{1,9})\s*$/i.exec(text ?? '')
  return match ? Number(match[1]) : null
}
