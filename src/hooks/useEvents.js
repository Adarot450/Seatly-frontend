import { useCallback, useEffect, useState } from 'react'
import { getEvents } from '../api/events.js'

export function useEvents({ search, category, pageSize }) {
  const [attempt, setAttempt] = useState(0)
  const filterKey = JSON.stringify([search, category])
  const requestKey = JSON.stringify([filterKey, pageSize, attempt])
  const [result, setResult] = useState({ key: null, filterKey: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getEvents({ search, category, pageSize }, { signal: controller.signal })
      .then((data) => setResult({ key: requestKey, filterKey, data, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        setResult((current) => ({
          key: requestKey,
          filterKey,
          data: current.filterKey === filterKey ? current.data : null,
          error,
        }))
      })
    return () => controller.abort()
  }, [requestKey, filterKey, search, category, pageSize])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.key !== requestKey

  return { data: result.data, error: isLoading ? null : result.error, isLoading, retry }
}
