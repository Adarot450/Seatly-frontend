const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5248/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

function toCamelCase(key) {
  return key.charAt(0).toLowerCase() + key.slice(1)
}

function parseFieldErrors(errors) {
  if (!errors || typeof errors !== 'object') return {}
  return Object.fromEntries(
    Object.entries(errors).map(([key, messages]) => [
      toCamelCase(key),
      Array.isArray(messages) ? messages[0] : String(messages),
    ]),
  )
}

function buildUrl(path, query) {
  const url = `${API_BASE_URL}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value))
  }
  const queryString = params.toString()
  return queryString ? `${url}?${queryString}` : url
}

export async function apiRequest(path, { method = 'GET', body, query, token, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(0, "We couldn't reach Seatly. Check your connection and try again.")
  }

  const isJson = response.headers.get('content-type')?.includes('json')
  const data = isJson ? await response.json().catch(() => null) : null

  if (!response.ok) {
    const message = data?.detail ?? data?.title ?? 'Something went wrong. Please try again.'
    throw new ApiError(response.status, message, parseFieldErrors(data?.errors))
  }

  return data
}
