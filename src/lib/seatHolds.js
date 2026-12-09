// Simulated seat holds. The API has no hold endpoint, so holds live in localStorage and
// every browser tab acts as a separate shopper: seats picked in one tab show as held in the others
// until the 5-minute hold runs out or is released. Nothing here reaches the server.

export const HOLD_DURATION_MS = 5 * 60 * 1000

const STORAGE_KEY = 'seatly:seat-holds'
const TAB_KEY = 'seatly:tab-id'
const listeners = new Set()

function tabId() {
  let id = sessionStorage.getItem(TAB_KEY)
  if (!id) {
    id = crypto.randomUUID()
    sessionStorage.setItem(TAB_KEY, id)
  }
  return id
}

export function ownHoldKey(eventId) {
  return `${eventId}:${tabId()}`
}

export function parseHolds(raw) {
  try {
    const holds = JSON.parse(raw ?? '{}')
    return holds && typeof holds === 'object' ? holds : {}
  } catch {
    return {}
  }
}

function readActive(now = Date.now()) {
  const holds = parseHolds(localStorage.getItem(STORAGE_KEY))
  return Object.fromEntries(Object.entries(holds).filter(([, hold]) => hold.expiresAt > now))
}

function save(holds) {
  const next = JSON.stringify(holds)
  if (next === localStorage.getItem(STORAGE_KEY)) return
  localStorage.setItem(STORAGE_KEY, next)
  // The storage event only reaches other tabs, so this tab is told directly.
  listeners.forEach((listener) => listener())
}

// Holds the given seats for this tab. The countdown starts with the first seat and keeps running as seats change.
export function writeHold(eventId, seatIds) {
  const holds = readActive()
  const key = ownHoldKey(eventId)
  if (seatIds.length === 0) delete holds[key]
  else holds[key] = { eventId: String(eventId), seatIds, expiresAt: holds[key]?.expiresAt ?? Date.now() + HOLD_DURATION_MS }
  save(holds)
}

export function releaseHold(eventId) {
  writeHold(eventId, [])
}

export function readHoldsSnapshot() {
  return localStorage.getItem(STORAGE_KEY)
}

export function subscribeToHolds(listener) {
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) listener()
  }
  listeners.add(listener)
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}
