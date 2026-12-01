import { useCallback, useEffect, useState } from 'react'
import { getEvent, getEventSeats } from '../api/events.js'

export function useEventSeating(eventId) {
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([eventId, attempt])
  const [result, setResult] = useState({ key: null, event: null, seats: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    Promise.all([getEvent(eventId, { signal }), getEventSeats(eventId, { signal })])
      .then(([event, seats]) => setResult({ key: requestKey, event, seats, error: null }))
      .catch((error) => {
        if (signal.aborted) return
        setResult((current) => ({ ...current, key: requestKey, error }))
      })
    return () => controller.abort()
  }, [eventId, requestKey])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.key !== requestKey

  return {
    event: result.event,
    seats: result.seats,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  }
}
