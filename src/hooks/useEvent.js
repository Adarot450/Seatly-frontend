import { useCallback, useEffect, useState } from 'react'
import { getEvent } from '../api/events.js'

export function useEvent(eventId) {
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([eventId, attempt])
  const [result, setResult] = useState({ key: null, event: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getEvent(eventId, { signal: controller.signal })
      .then((event) => setResult({ key: requestKey, event, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult((current) => ({ ...current, key: requestKey, error }))
      })
    return () => controller.abort()
  }, [eventId, requestKey])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.key !== requestKey

  return { event: result.event, error: isLoading ? null : result.error, isLoading, reload }
}
