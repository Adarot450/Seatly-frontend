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

export function getMyBookings({ status, pageNumber, pageSize } = {}, { token, signal } = {}) {
  return apiRequest('/bookings/my', { query: { status, pageNumber, pageSize }, token, signal })
}

export function cancelBooking(bookingId, { token, signal } = {}) {
  return apiRequest(`/bookings/${encodeURIComponent(bookingId)}/cancel`, { method: 'PATCH', token, signal })
}
