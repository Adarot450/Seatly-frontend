import { useCallback, useEffect, useState } from 'react'
import { getAdminBookings } from '../api/admin.js'
import { useAuth } from './useAuth.js'
import { useToast } from './useToast.js'

export function useAdminBookings({ eventId, status, search, startDate, endDate, pageNumber, pageSize }) {
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([token, eventId, status, search, startDate, endDate, pageNumber, pageSize, attempt])
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getAdminBookings(
      { eventId, status, search, startDate, endDate, pageNumber, pageSize },
      { token, signal: controller.signal },
    )
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) expireSession(token)
        setResult({ key: requestKey, data: null, error })
        toast.error(error.message, { title: "Couldn't load bookings" })
      })
    return () => controller.abort()
  }, [token, requestKey, eventId, status, search, startDate, endDate, pageNumber, pageSize, expireSession, toast])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  const isLoading = result.key !== requestKey
  return {
    data: isLoading ? null : result.data,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  }
}
