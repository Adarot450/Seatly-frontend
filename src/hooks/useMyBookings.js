import { useCallback, useEffect, useState } from 'react'
import { getMyBookings } from '../api/bookings.js'
import { useAuth } from './useAuth.js'

// The API's max page size. A customer's history is small, and the Upcoming/Past split depends on the
// event date (which the API can't filter by), so we load every page once and split on the client.
const PAGE_SIZE = 50

async function fetchAllMyBookings({ token, signal }) {
  const first = await getMyBookings({ pageNumber: 1, pageSize: PAGE_SIZE }, { token, signal })
  const remaining = Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) =>
    getMyBookings({ pageNumber: index + 2, pageSize: PAGE_SIZE }, { token, signal }),
  )
  const pages = [first, ...(await Promise.all(remaining))]
  return pages.flatMap((page) => page.items)
}

export function useMyBookings() {
  const { token, user, expireSession } = useAuth()
  // The client bookings endpoint rejects admins, who manage bookings from the admin area instead.
  const isAdmin = user?.role === 'Admin'
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([token, attempt])
  const [result, setResult] = useState({ key: null, bookings: null, error: null })

  useEffect(() => {
    if (isAdmin) return undefined
    const controller = new AbortController()
    fetchAllMyBookings({ token, signal: controller.signal })
      .then((bookings) => setResult({ key: requestKey, bookings, error: null }))
      .catch((error) => {
        if (controller.signal.aborted) return
        if (error.status === 401) expireSession(token)
        setResult({ key: requestKey, bookings: null, error })
      })
    return () => controller.abort()
  }, [token, requestKey, isAdmin, expireSession])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  // Swap in the server's copy after a cancel, so the list updates without a refetch.
  const replaceBooking = useCallback((updated) => {
    setResult((current) => ({
      ...current,
      bookings: current.bookings?.map((booking) => (booking.bookingId === updated.bookingId ? updated : booking)) ?? null,
    }))
  }, [])

  if (isAdmin) return { bookings: null, error: null, isLoading: false, reload, replaceBooking }

  const isLoading = result.key !== requestKey
  return {
    bookings: isLoading ? null : result.bookings,
    error: isLoading ? null : result.error,
    isLoading,
    reload,
    replaceBooking,
  }
}
