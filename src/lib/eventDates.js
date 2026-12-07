// Event times are entered and shown in Cairo time, whatever the admin's own time zone is.
const EVENT_TIME_ZONE = 'Africa/Cairo'

const partsFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: EVENT_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

function cairoParts(date) {
  return Object.fromEntries(partsFormatter.formatToParts(date).map(({ type, value }) => [type, value]))
}

// How far Cairo's wall clock is ahead of UTC at this instant, in ms.
function cairoOffset(date) {
  const p = cairoParts(date)
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute)
  return asUtc - Math.floor(date.getTime() / 60_000) * 60_000
}

// ISO instant -> "YYYY-MM-DDTHH:mm" in Cairo time, for a datetime-local input.
export function toCairoInputValue(iso) {
  if (!iso) return ''
  const p = cairoParts(new Date(iso))
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`
}

// "YYYY-MM-DDTHH:mm" read as Cairo time -> ISO instant in UTC. Returns null for bad input.
export function cairoInputToIso(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value ?? '')
  if (!match) return null
  const [, year, month, day, hour, minute] = match.map(Number)
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute)
  // Correct by the offset, then once more in case the first guess landed across a DST change.
  let instant = wallAsUtc - cairoOffset(new Date(wallAsUtc))
  instant = wallAsUtc - cairoOffset(new Date(instant))
  return new Date(instant).toISOString()
}
