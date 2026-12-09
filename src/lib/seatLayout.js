import { groupSeatsByRow } from './seats.js'

const VIEW_PADDING = 18
const LABEL_GAP = 14
const SECTION_LABEL_OFFSET = 38
const MAX_SEAT_SIZE = 30

// Screen venues (cinema, theatre): near-straight rows facing the front.
// Arena venues (concerts, sports): rows curved around a stage or pitch.
const PRESETS = {
  screen: {
    firstRowRadius: 1400,
    rowGap: 44,
    maxPitch: 38,
    minPitch: 28,
    maxRowSpan: 0.7,
    aisleWidth: 34,
    idealRowRatio: 0.6,
  },
  arena: {
    firstRowRadius: 300,
    rowGap: 42,
    maxPitch: 36,
    minPitch: 26,
    maxRowSpan: 2.3,
    aisleWidth: 34,
    idealRowRatio: 0.15,
  },
}

const VENUES = {
  Cinema: { preset: 'screen', kind: 'screen', label: 'Screen' },
  Theatre: { preset: 'screen', kind: 'stage', label: 'Stage' },
  Sports: { preset: 'arena', kind: 'pitch', label: 'Pitch' },
}
const DEFAULT_VENUE = { preset: 'arena', kind: 'stage', label: 'Stage' }

const SECTION_NAMES = {
  1: ['Main'],
  2: ['Left', 'Right'],
  3: ['Left', 'Center', 'Right'],
}

export function venueFor(category) {
  return VENUES[category] ?? DEFAULT_VENUE
}

export function sectionCountFor(seatCount) {
  if (seatCount >= 9) return 3
  if (seatCount >= 5) return 2
  return 1
}

// Seats are split into sections by index, with the centre section taking whatever the two sides leave.
export function sectionSizes(seatCount) {
  const sections = sectionCountFor(seatCount)
  if (sections === 1) return [seatCount]
  if (sections === 2) {
    const left = Math.ceil(seatCount / 2)
    return [left, seatCount - left]
  }
  const side = Math.max(1, Math.round(seatCount * 0.3))
  return [side, seatCount - side * 2, side]
}

function polar(radius, angle) {
  return { x: radius * Math.sin(angle), y: radius * Math.cos(angle) }
}

function sectionIndexOf(sizes, indexInRow) {
  let end = 0
  for (let i = 0; i < sizes.length; i += 1) {
    end += sizes[i]
    if (indexInRow < end) return i
  }
  return sizes.length - 1
}

function fitPitch(rows, preset) {
  let pitch = preset.maxPitch
  rows.forEach((row, index) => {
    const count = row.seats.length
    if (count < 2) return
    const radius = preset.firstRowRadius + index * preset.rowGap
    const aisles = (sectionCountFor(count) - 1) * preset.aisleWidth
    pitch = Math.min(pitch, (preset.maxRowSpan * radius - aisles) / (count - 1))
  })
  return Math.max(preset.minPitch, pitch)
}

function fmt(value) {
  return value.toFixed(2)
}

function arcPath(radius, halfSpan) {
  const start = polar(radius, -halfSpan)
  const end = polar(radius, halfSpan)
  return `M ${fmt(start.x)} ${fmt(start.y)} A ${radius} ${radius} 0 0 0 ${fmt(end.x)} ${fmt(end.y)}`
}

function bandPath(inner, outer, halfSpan) {
  const a = polar(outer, -halfSpan)
  const b = polar(outer, halfSpan)
  const c = polar(inner, halfSpan)
  const d = polar(inner, -halfSpan)
  return `M ${fmt(a.x)} ${fmt(a.y)} A ${outer} ${outer} 0 0 0 ${fmt(b.x)} ${fmt(b.y)} L ${fmt(c.x)} ${fmt(c.y)} A ${inner} ${inner} 0 0 1 ${fmt(d.x)} ${fmt(d.y)} Z`
}

function halfAngleFor(halfWidth, radius) {
  return Math.asin(Math.min(0.95, halfWidth / radius))
}

// The one bold element of the plan: a lit screen, a stage block or a pitch, sized to the seating in front of it.
function buildVenue(venue, preset, widest) {
  const front = preset.firstRowRadius

  if (venue.kind === 'screen') {
    const radius = front - 116
    const halfAngle = halfAngleFor(widest * 0.88, radius)
    const end = polar(radius, halfAngle)
    const beamBottom = front + preset.rowGap * 1.6
    const spread = end.x * 1.14
    return {
      ...venue,
      path: arcPath(radius, halfAngle),
      beam: `${fmt(-end.x)},${fmt(end.y)} ${fmt(end.x)},${fmt(end.y)} ${fmt(spread)},${fmt(beamBottom)} ${fmt(-spread)},${fmt(beamBottom)}`,
      labelY: radius + 30,
      extent: [
        { x: -end.x, y: end.y - 14 },
        { x: end.x, y: radius + 36 },
      ],
    }
  }

  if (venue.kind === 'pitch') {
    const pitch = { x: -150, y: 70, width: 300, height: 150 }
    return {
      ...venue,
      pitch,
      extent: [
        { x: pitch.x, y: pitch.y - 10 },
        { x: pitch.x + pitch.width, y: pitch.y + pitch.height },
      ],
    }
  }

  const outer = front - (preset === PRESETS.arena ? 62 : 64)
  const inner = outer - (preset === PRESETS.arena ? 70 : 40)
  const halfAngle = preset === PRESETS.arena ? 0.62 : halfAngleFor(widest * 0.7, outer)
  const corner = polar(inner, halfAngle)
  return {
    ...venue,
    path: bandPath(inner, outer, halfAngle),
    labelY: (inner + outer) / 2,
    extent: [
      { x: -polar(outer, halfAngle).x, y: corner.y - 10 },
      { x: polar(outer, halfAngle).x, y: outer },
    ],
  }
}

export function buildSeatLayout(seats, category) {
  const venueInfo = venueFor(category)
  const preset = PRESETS[venueInfo.preset]
  const rows = groupSeatsByRow(seats).map((row) => ({
    ...row,
    seats: [...row.seats].sort((a, b) => a.seatNumber - b.seatNumber),
  }))
  const pitch = fitPitch(rows, preset)
  const seatSize = Math.min(MAX_SEAT_SIZE, Math.round(pitch * 0.84))
  const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity }

  const grow = ({ x, y }) => {
    bounds.minX = Math.min(bounds.minX, x)
    bounds.maxX = Math.max(bounds.maxX, x)
    bounds.minY = Math.min(bounds.minY, y)
    bounds.maxY = Math.max(bounds.maxY, y)
  }

  const placedRows = rows.map((row, rowIndex) => {
    const radius = preset.firstRowRadius + rowIndex * preset.rowGap
    const count = row.seats.length
    const sizes = sectionSizes(count)
    const step = pitch / radius
    const aisle = preset.aisleWidth / radius
    const span = Math.max(0, count - 1) * step + (sizes.length - 1) * aisle
    const placedSeats = row.seats.map((seat, index) => {
      const section = sectionIndexOf(sizes, index)
      const angle = -span / 2 + index * step + section * aisle
      const point = polar(radius, angle)
      grow({ x: point.x - seatSize * 0.7, y: point.y - seatSize * 0.7 })
      grow({ x: point.x + seatSize * 0.7, y: point.y + seatSize * 0.7 })
      return { seat, x: point.x, y: point.y, rotation: (-angle * 180) / Math.PI, section }
    })

    // A fixed distance past the end seat keeps labels equally close on every row, however wide the arc.
    const labelAngle = span / 2 + (seatSize * 0.6 + LABEL_GAP) / radius
    const labels = [polar(radius, -labelAngle), polar(radius, labelAngle)]
    labels.forEach(({ x, y }) => {
      grow({ x: x - 10, y })
      grow({ x: x + 10, y })
    })
    const band = venueInfo.preset === 'screen' ? arcPath(radius, span / 2 + (seatSize * 0.6) / radius) : null
    return { label: row.label, radius, span, seats: placedSeats, labels, band }
  })

  const lastRow = placedRows[placedRows.length - 1]
  const sectionLabels = []
  if (lastRow) {
    const sizes = sectionSizes(lastRow.seats.length)
    const names = SECTION_NAMES[sizes.length]
    let cursor = 0
    sizes.forEach((size, index) => {
      const group = lastRow.seats.slice(cursor, cursor + size)
      cursor += size
      if (group.length === 0) return
      const first = group[0]
      const last = group[group.length - 1]
      const midAngle = Math.atan2((first.x + last.x) / 2, (first.y + last.y) / 2)
      const point = polar(lastRow.radius + SECTION_LABEL_OFFSET, midAngle)
      grow({ x: point.x, y: point.y + 8 })
      sectionLabels.push({ name: names[index], ...point })
    })
  }

  const widest = Math.max(120, ...placedRows.map((row) => row.radius * Math.sin(row.span / 2)))
  const venue = buildVenue(venueInfo, preset, widest)
  venue.extent.forEach(grow)

  const width = bounds.maxX - bounds.minX + VIEW_PADDING * 2
  const height = bounds.maxY - bounds.minY + VIEW_PADDING * 2

  return {
    rows: placedRows,
    sectionLabels,
    seatSize,
    pitch,
    rowGap: preset.rowGap,
    venue,
    width,
    idealRow: Math.round((placedRows.length - 1) * preset.idealRowRatio),
    viewBox: `${fmt(bounds.minX - VIEW_PADDING)} ${fmt(bounds.minY - VIEW_PADDING)} ${fmt(width)} ${fmt(height)}`,
  }
}

// Finds `count` free seats side by side in one section, preferring the venue's best rows and the centre line.
export function findBestBlock(layout, count, isTaken = (seat) => seat.isBooked) {
  let best = null
  layout.rows.forEach((row, rowIndex) => {
    const rowCost = Math.abs(rowIndex - layout.idealRow) * 4
    const sections = new Map()
    row.seats.forEach((placed) => {
      if (!sections.has(placed.section)) sections.set(placed.section, [])
      sections.get(placed.section).push(placed)
    })
    for (const group of sections.values()) {
      for (let start = 0; start + count <= group.length; start += 1) {
        const block = group.slice(start, start + count)
        if (block.some((placed) => isTaken(placed.seat))) continue
        const centerX = (block[0].x + block[block.length - 1].x) / 2
        const cost = rowCost + Math.abs(centerX) / layout.pitch
        if (!best || cost < best.cost) best = { cost, ids: block.map((placed) => placed.seat.seatId) }
      }
    }
  })
  return best ? best.ids : null
}
