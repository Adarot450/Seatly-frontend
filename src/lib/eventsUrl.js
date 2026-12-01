export function parsePage(value) {
  const page = Number.parseInt(value ?? '', 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

export function toEventsSearchParams({ search, category, dateRange, page } = {}) {
  const params = new URLSearchParams()
  if (search) params.set('q', search)
  if (category) params.set('category', category)
  if (dateRange) params.set('date', dateRange)
  if (page > 1) params.set('page', String(page))
  return params
}

export function buildEventsUrl(filters) {
  const query = toEventsSearchParams(filters).toString()
  return query ? `/events?${query}` : '/events'
}
