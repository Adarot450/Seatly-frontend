import { useCallback, useEffect, useState } from 'react'
import { getBooking } from '../api/bookings.js'
import { useAuth } from './useAuth.js'

// `initialBooking` is the POST response handed over by the review page, which saves a refetch right after booking.
export function useBooking(bookingId, initialBooking) {
  const { token, expireSession } = useAuth()
  const [attempt, setAttempt] = useState(0)
  const isSeeded = attempt === 0 && String(initialBooking?.bookingId) === String(bookingId)
  const requestKey = JSON.stringify([bookingId, token, attempt])
  const [result, setResult] = useState({ key: null, booking: null, error: null })

  useEffect(() => {
    if (isSeeded) return undefined
    const controller = new AbortController()
    getBooking(bookingId, { token, signal: controller.signal })
      .then((booking) => setResult({ key: requestKey, booking, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) expireSession(token)
        setResult({ key: requestKey, booking: null, error })
      })
    return () => controller.abort()
  }, [bookingId, token, requestKey, isSeeded, expireSession])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  if (isSeeded) return { booking: initialBooking, error: null, isLoading: false, reload }
  const isLoading = result.key !== requestKey
  return { booking: isLoading ? null : result.booking, error: isLoading ? null : result.error, isLoading, reload }
}
