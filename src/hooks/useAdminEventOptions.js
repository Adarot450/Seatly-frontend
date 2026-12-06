import { useEffect, useState } from 'react'
import { getAdminEvents } from '../api/admin.js'
import { useAuth } from './useAuth.js'

const PAGE_SIZE = 50 // the backend's maximum

// Every event (active or not) as { eventId, title }, for the bookings event filter.
// A failure just leaves the list empty; the bookings table reports its own errors.
export function useAdminEventOptions() {
  const { token } = useAuth()
  const [result, setResult] = useState({ token: null, events: [] })

  useEffect(() => {
    const controller = new AbortController()
    const load = async () => {
      const events = []
      let page = 1
      let totalPages = 1
      do {
        const data = await getAdminEvents({ pageNumber: page, pageSize: PAGE_SIZE }, { token, signal: controller.signal })
        events.push(...data.items.map(({ eventId, title }) => ({ eventId, title })))
        totalPages = data.totalPages
        page += 1
      } while (page <= totalPages)
      events.sort((a, b) => a.title.localeCompare(b.title))
      setResult({ token, events })
    }
    load().catch(() => {
      if (!controller.signal.aborted) setResult({ token, events: [] })
    })
    return () => controller.abort()
  }, [token])

  return { events: result.events, isLoading: result.token !== token }
}
