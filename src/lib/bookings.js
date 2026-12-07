// Access errors come back the same on every attempt, so they get an explanation instead of a retry.
export function isAccessError(error) {
  return error.status === 401 || error.status === 403
}

const byEventDate = (a, b) => new Date(a.eventDate) - new Date(b.eventDate)

// Upcoming/Past depends on the event date, which the API can't filter by, so we split on the client.
export function groupBookings(bookings, now) {
  const groups = { upcoming: [], past: [], cancelled: [] }
  for (const booking of bookings) {
    if (booking.status === 'Cancelled') groups.cancelled.push(booking)
    else if (new Date(booking.eventDate).getTime() > now) groups.upcoming.push(booking)
    else groups.past.push(booking)
  }
  groups.upcoming.sort(byEventDate)
  groups.past.sort((a, b) => byEventDate(b, a))
  return groups
}

// 'valid' tickets get scanned at the door; cancelled ones are void and past ones have expired.
export function ticketState(booking, now) {
  if (booking.status === 'Cancelled') return 'cancelled'
  return new Date(booking.eventDate).getTime() > now ? 'valid' : 'past'
}
