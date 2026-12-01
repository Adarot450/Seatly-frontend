import { apiRequest } from './client.js'

export function getEvents({ search, category, startDate, endDate, pageNumber, pageSize } = {}, { signal } = {}) {
  return apiRequest('/events', {
    query: { search, category, startDate, endDate, pageNumber, pageSize },
    signal,
  })
}

export function getEvent(eventId, { signal } = {}) {
  return apiRequest(`/events/${encodeURIComponent(eventId)}`, { signal })
}

export function getEventSeats(eventId, { signal } = {}) {
  return apiRequest(`/events/${encodeURIComponent(eventId)}/seats`, { signal })
}
