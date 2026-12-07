import { useCallback, useEffect, useState } from 'react'
import { getAdminBookings } from '../api/admin.js'
import { useAuth } from './useAuth.js'
import { useToast } from './useToast.js'

// The API's max page size. Charts need every booking, so all pages load once and get grouped on the client.
const PAGE_SIZE = 50

async function fetchAllBookings({ token, signal }) {
  const first = await getAdminBookings({ pageNumber: 1, pageSize: PAGE_SIZE }, { token, signal })
  const rest = Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) =>
    getAdminBookings({ pageNumber: index + 2, pageSize: PAGE_SIZE }, { token, signal }),
  )
  return [first, ...(await Promise.all(rest))].flatMap((page) => page.items)
}

export function useAdminBookingHistory() {
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([token, attempt])
  const [result, setResult] = useState({ key: null, bookings: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    fetchAllBookings({ token, signal: controller.signal })
      .then((bookings) => setResult({ key: requestKey, bookings, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) expireSession(token)
        setResult({ key: requestKey, bookings: null, error })
        toast.error(error.message, { title: "Couldn't load booking history" })
      })
    return () => controller.abort()
  }, [token, requestKey, expireSession, toast])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  const isLoading = result.key !== requestKey
  return {
    bookings: isLoading ? null : result.bookings,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
  }
}
