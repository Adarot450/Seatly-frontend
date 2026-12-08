import { useCallback, useEffect, useState } from 'react'
import { getEventSeats } from '../api/events.js'
import { groupSeatsByRow } from '../lib/seats.js'

// Loads the seat plan of each event and sums booked seats per row, front row first.
export function useSeatRowOccupancy(eventIds) {
  const [attempt, setAttempt] = useState(0)
  const requestKey = JSON.stringify([eventIds, attempt])
  const [result, setResult] = useState({ key: null, rows: null, error: null })

  useEffect(() => {
    const ids = JSON.parse(requestKey)[0]
    const controller = new AbortController()
    const { signal } = controller
    Promise.all(ids.map((id) => getEventSeats(id, { signal })))
      .then((plans) => {
        const rows = new Map(
          plans.map((seats, index) => [
            ids[index],
            groupSeatsByRow(seats).map(({ label, seats: rowSeats }) => ({
              label,
              total: rowSeats.length,
              booked: rowSeats.filter((seat) => seat.isBooked).length,
            })),
          ]),
        )
        setResult({ key: requestKey, rows, error: null })
      })
      .catch((error) => {
        if (signal.aborted) return
        setResult({ key: requestKey, rows: null, error })
      })
    return () => controller.abort()
  }, [requestKey])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  const isLoading = result.key !== requestKey

  return { rows: isLoading ? null : result.rows, error: isLoading ? null : result.error, isLoading, reload }
}
