import { useCallback, useEffect, useState } from 'react'
import { getAdminEvent } from '../api/admin.js'
import { useAuth } from './useAuth.js'
import { useToast } from './useToast.js'

// Loads one event for editing. Pass no id (create mode) to skip the request.
export function useAdminEvent(eventId) {
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([token, eventId, attempt])
  const [result, setResult] = useState({ key: null, event: null, error: null })

  useEffect(() => {
    if (eventId === undefined) return undefined
    const controller = new AbortController()
    getAdminEvent(eventId, { token, signal: controller.signal })
      .then((event) => setResult({ key: requestKey, event, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) expireSession(token)
        setResult({ key: requestKey, event: null, error })
        if (error.status !== 404) toast.error(error.message, { title: "Couldn't load event" })
      })
    return () => controller.abort()
  }, [eventId, token, requestKey, expireSession, toast])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  if (eventId === undefined) return { event: null, error: null, isLoading: false, reload }
  const isLoading = result.key !== requestKey
  return {
    event: isLoading ? null : result.event,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  }
}
