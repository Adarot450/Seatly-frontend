import { normalizeDateParam } from './dateRanges.js'
import { parsePage } from './eventsUrl.js'

// Values match the backend BookingStatus enum, which is sent as a string.
export const BOOKING_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'Confirmed', label: 'Confirmed' },
  { value: 'Cancelled', label: 'Cancelled' },
]

function normalizeBookingStatus(value) {
  return BOOKING_STATUS_OPTIONS.some((option) => option.value === value) ? value : ''
}

function normalizeEventId(value) {
  return /^[1-9]\d*$/.test(value ?? '') ? value : ''
}

// Reads the admin bookings filters from the URL, ignoring anything malformed.
export function readAdminBookingFilters(searchParams) {
  return {
    search: searchParams.get('q') ?? '',
    eventId: normalizeEventId(searchParams.get('event')),
    status: normalizeBookingStatus(searchParams.get('status') ?? ''),
    from: normalizeDateParam(searchParams.get('from')),
    to: normalizeDateParam(searchParams.get('to')),
    page: parsePage(searchParams.get('page')),
  }
}

export function toAdminBookingsSearchParams({ search, eventId, status, from, to, page } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('q', search)
  if (eventId) params.set('event', eventId)
  if (status) params.set('status', status)
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  if (page > 1) params.set('page', String(page))
  return params
}
