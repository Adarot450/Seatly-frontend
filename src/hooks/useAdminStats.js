import { useCallback, useEffect, useState } from 'react'
import { getAdminStats } from '../api/admin.js'
import { useAuth } from './useAuth.js'
import { useToast } from './useToast.js'

export function useAdminStats() {
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([token, attempt])
  const [result, setResult] = useState({ key: null, stats: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    getAdminStats({ token, signal: controller.signal })
      .then((stats) => setResult({ key: requestKey, stats, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) expireSession(token)
        setResult({ key: requestKey, stats: null, error })
        toast.error(error.message, { title: "Couldn't load dashboard" })
      })
    return () => controller.abort()
  }, [token, requestKey, expireSession, toast])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  const isLoading = result.key !== requestKey
  return {
    stats: isLoading ? null : result.stats,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  }
}
