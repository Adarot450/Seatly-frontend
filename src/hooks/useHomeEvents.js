import { useCallback, useEffect, useState } from 'react'
import { getEvent, getEvents } from '../api/events.js'
import { toDateParam } from '../lib/format.js'

const PAGE_SIZE = 50

// The list endpoint has no hall size, so each event's details supply totalSeats for the fill bars.
async function loadUpcoming(signal) {
  const { items } = await getEvents({ startDate: toDateParam(new Date()), pageSize: PAGE_SIZE }, { signal })
  const upcoming = items.filter((event) => Date.parse(event.eventDate) > Date.now())
  const details = await Promise.allSettled(upcoming.map((event) => getEvent(event.eventId, { signal })))
  return upcoming.map((event, i) => ({ ...event, totalSeats: details[i].value?.totalSeats }))
}

export function useHomeEvents() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ attempt: -1, events: null, error: null })

  useEffect(() => {
    const controller = new AbortController()
    loadUpcoming(controller.signal)
      .then((events) => {
        if (!controller.signal.aborted) setResult({ attempt, events, error: null })
      })
      .catch((error) => {
        if (!controller.signal.aborted) setResult({ attempt, events: null, error })
      })
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.attempt !== attempt

  return { events: result.events, error: isLoading ? null : result.error, isLoading, retry }
}
