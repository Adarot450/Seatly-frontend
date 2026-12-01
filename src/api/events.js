import { apiRequest } from './client.js'

export function getEvents({ search, category, startDate, endDate, pageNumber, pageSize } = {}, { signal } = {}) {
  return apiRequest('/events', {
    query: { search, category, startDate, endDate, pageNumber, pageSize },
    signal,
  })
}
