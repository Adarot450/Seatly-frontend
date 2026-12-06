import { normalizeCategory } from './categories.js'
import { parsePage } from './eventsUrl.js'

export const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function normalizeDate(value) {
  return value && DATE_PATTERN.test(value) ? value : ''
}

function normalizeStatus(value) {
  return STATUS_OPTIONS.some((option) => option.value === value) ? value : ''
}

// Reads the admin events filters from the URL, ignoring anything malformed.
export function readAdminEventFilters(searchParams) {
  return {
    search: searchParams.get('q') ?? '',
    category: normalizeCategory(searchParams.get('category')),
    status: normalizeStatus(searchParams.get('status') ?? ''),
    from: normalizeDate(searchParams.get('from')),
    to: normalizeDate(searchParams.get('to')),
    page: parsePage(searchParams.get('page')),
  }
}

export function toAdminEventsSearchParams({ search, category, status, from, to, page } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('q', search)
  if (category) params.set('category', category)
  if (status) params.set('status', status)
  if (from) params.set('from', from)
  if (to) params.set('to', to)
  if (page > 1) params.set('page', String(page))
  return params
}

export function statusToIsActive(status) {
  if (status === 'active') return true
  if (status === 'inactive') return false
  return undefined
}
