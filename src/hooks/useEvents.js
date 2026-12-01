import { useCallback, useEffect, useState } from 'react'
import { getEvents } from '../api/events.js'

export function useEvents({ search, category, startDate, endDate, pageNumber, pageSize }) {
  const [attempt, setAttempt] = useState(0)
  const filterKey = JSON.stringify([search, category, startDate, endDate])
  const requestKey = JSON.stringify([filterKey, pageNumber, pageSize, attempt])
  const [result, setResult] = useState({ key: null, filterKey: null, data: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getEvents({ search, category, startDate, endDate, pageNumber, pageSize }, { signal: controller.signal })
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
  }, [requestKey, filterKey, search, category, startDate, endDate, pageNumber, pageSize])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.key !== requestKey

  return { data: result.data, error: isLoading ? null : result.error, isLoading, retry }
}
