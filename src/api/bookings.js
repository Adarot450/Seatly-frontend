import { apiRequest } from './client.js'

export function createBooking({ eventId, seatIds }, { token, signal } = {}) {
  return apiRequest('/bookings', {
    method: 'POST',
    body: { eventId, seatIds },
    token,
    signal,
  })
}

export function getBooking(bookingId, { token, signal } = {}) {
  return apiRequest(`/bookings/${encodeURIComponent(bookingId)}`, { token, signal })
}
