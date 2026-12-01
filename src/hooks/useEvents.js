import { useCallback, useEffect, useState } from 'react'
import { getEvents } from '../api/events.js'

export function useEvents({ search, category, pageSize }) {
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([search, category, pageSize, attempt])
  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getEvents({ search, category, pageSize }, { signal: controller.signal })
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult((current) => ({ key: requestKey, data: current.data, error }))
      })
    return () => controller.abort()
  }, [requestKey, search, category, pageSize])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.key !== requestKey

  return { data: result.data, error: isLoading ? null : result.error, isLoading, retry }
}
