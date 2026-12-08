import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ownHoldKey, parseHolds, readHoldsSnapshot, releaseHold, subscribeToHolds, writeHold } from '../lib/seatHolds.js'

const getServerSnapshot = () => null

// Reads the simulated holds for an event: the seats other tabs are holding, and when this tab's hold ends.
// `onExpire` runs once when this tab's hold runs out; the hold is released first.
export function useSeatHold(eventId, onExpire) {
  const raw = useSyncExternalStore(subscribeToHolds, readHoldsSnapshot, getServerSnapshot)
  const [now, setNow] = useState(() => Date.now())
  const ownKey = ownHoldKey(eventId)
  const holds = useMemo(() => parseHolds(raw), [raw])
  const ownHold = holds[ownKey]?.expiresAt > now ? holds[ownKey] : null

  const heldByOthers = useMemo(() => {
    const ids = new Set()
    for (const [key, hold] of Object.entries(holds)) {
      if (key === ownKey || hold.eventId !== String(eventId) || hold.expiresAt <= now) continue
      hold.seatIds.forEach((id) => ids.add(id))
    }
    return ids
  }, [holds, ownKey, eventId, now])

  // Re-render the moment the next hold on this event runs out, so freed seats reopen without a refresh.
  useEffect(() => {
    const upcoming = Object.values(holds)
      .filter((hold) => hold.eventId === String(eventId) && hold.expiresAt > now)
      .map((hold) => hold.expiresAt)
    if (upcoming.length === 0) return undefined
    const timer = setTimeout(() => setNow(Date.now()), Math.min(...upcoming) - Date.now() + 50)
    return () => clearTimeout(timer)
  }, [holds, eventId, now])

  const onExpireRef = useRef(onExpire)
  useLayoutEffect(() => {
    onExpireRef.current = onExpire
  })

  const ownExpired = Boolean(holds[ownKey]) && holds[ownKey].expiresAt <= now
  useEffect(() => {
    if (!ownExpired) return
    releaseHold(eventId)
    onExpireRef.current?.()
  }, [ownExpired, eventId])

  return { heldByOthers, expiresAt: ownHold?.expiresAt ?? null }
}

// Keeps this tab's hold in step with the chosen seats. Pass null while the seats are still loading.
export function useHoldSeats(eventId, seatIds) {
  const seatKey = seatIds ? seatIds.join(',') : null
  useEffect(() => {
    if (seatKey === null) return
    writeHold(eventId, seatKey ? seatKey.split(',').map(Number) : [])
  }, [eventId, seatKey])
}
