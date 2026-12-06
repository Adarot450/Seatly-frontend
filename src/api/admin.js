import { apiRequest } from './client.js'

export function getAdminStats({ token, signal } = {}) {
  return apiRequest('/admin/stats', { token, signal })
}

export function getAdminEvents(
  { search, category, startDate, endDate, isActive, pageNumber, pageSize } = {},
  { token, signal } = {},
) {
  return apiRequest('/admin/events', {
    query: { search, category, startDate, endDate, isActive, pageNumber, pageSize },
    token,
    signal,
  })
}

export function getAdminEvent(eventId, { token, signal } = {}) {
  return apiRequest(`/admin/events/${encodeURIComponent(eventId)}`, { token, signal })
}

export function createEvent(event, { token, signal } = {}) {
  return apiRequest('/admin/events', { method: 'POST', body: event, token, signal })
}

export function updateEvent(eventId, event, { token, signal } = {}) {
  return apiRequest(`/admin/events/${encodeURIComponent(eventId)}`, { method: 'PUT', body: event, token, signal })
}

export function setEventStatus(eventId, isActive, { token, signal } = {}) {
  return apiRequest(`/admin/events/${encodeURIComponent(eventId)}/status`, {
    method: 'PATCH',
    body: { isActive },
    token,
    signal,
  })
}

export function getAdminBookings(
  { eventId, status, search, startDate, endDate, pageNumber, pageSize } = {},
  { token, signal } = {},
) {
  return apiRequest('/admin/bookings', {
    query: { eventId, status, search, startDate, endDate, pageNumber, pageSize },
    token,
    signal,
  })
}

// Admins cancel through the same endpoint as clients.
export { cancelBooking } from './bookings.js'
