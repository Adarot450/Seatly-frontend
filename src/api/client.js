import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5248/api',
  headers: { Accept: 'application/json' },
  timeout: 15_000,
})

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

function cleanQuery(query) {
  if (!query) return undefined
  return Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
}

function toApiError(error) {
  if (axios.isCancel(error)) return error

  const { response } = error
  if (!response) {
    return new ApiError(0, "We couldn't reach Seatly. Check your connection and try again.")
  }

  const data = response.data
  const message = data?.detail ?? data?.title ?? 'Something went wrong. Please try again.'
  return new ApiError(response.status, message, parseFieldErrors(data?.errors))
}

export async function apiRequest(path, { method = 'GET', body, query, token, signal } = {}) {
  try {
    const response = await http.request({
      url: path,
      method,
      data: body,
      params: cleanQuery(query),
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      signal,
    })
    return response.data
  } catch (error) {
    throw toApiError(error)
  }
}
