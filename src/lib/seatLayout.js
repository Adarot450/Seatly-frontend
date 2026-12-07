import { groupSeatsByRow } from './seats.js'

const FIRST_ROW_RADIUS = 190
const ROW_GAP = 40
const MAX_SEAT_PITCH = 30
const MIN_SEAT_PITCH = 16
const MAX_SEAT_SIZE = 24
const MAX_ROW_SPAN = 2.3
const AISLE_ANGLE = 0.14
const STAGE_RADIUS = FIRST_ROW_RADIUS - 66
const STAGE_HALF_SPAN = 1.05
const STAGE_THICKNESS = 26
const VIEW_PADDING = 36
const LABEL_GAP = 12
const SECTION_LABEL_OFFSET = 44
const GLOW_CENTER_Y = STAGE_RADIUS + 40
const GLOW_MAX_RADIUS = 260
const GLOW_FADE_END = 0.85

const SECTION_NAMES = {
  1: ['Main'],
  2: ['Left', 'Right'],
  3: ['Left', 'Center', 'Right'],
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

function fitPitch(rows) {
  let pitch = MAX_SEAT_PITCH
  rows.forEach((row, index) => {
    if (row.seats.length < 2) return
    const radius = FIRST_ROW_RADIUS + index * ROW_GAP
    const aisles = (sectionCountFor(row.seats.length) - 1) * AISLE_ANGLE
    const room = ((MAX_ROW_SPAN - aisles) * radius) / (row.seats.length - 1)
    pitch = Math.min(pitch, room)
  })
  return Math.max(MIN_SEAT_PITCH, pitch)
}

function arcPath(radius, halfSpan) {
  const start = polar(radius, -halfSpan)
  const end = polar(radius, halfSpan)
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${radius} ${radius} 0 0 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
}

export function buildSeatLayout(seats) {
  const rows = groupSeatsByRow(seats).map((row) => ({
    ...row,
    seats: [...row.seats].sort((a, b) => a.seatNumber - b.seatNumber),
  }))
  const pitch = fitPitch(rows)
  const seatSize = Math.min(MAX_SEAT_SIZE, Math.round(pitch * 0.8))
  const bounds = { minX: -STAGE_RADIUS, maxX: STAGE_RADIUS, minY: 0, maxY: STAGE_RADIUS }

  const grow = ({ x, y }) => {
    bounds.minX = Math.min(bounds.minX, x)
    bounds.maxX = Math.max(bounds.maxX, x)
    bounds.minY = Math.min(bounds.minY, y)
    bounds.maxY = Math.max(bounds.maxY, y)
  }

  const placedRows = rows.map((row, rowIndex) => {
    const radius = FIRST_ROW_RADIUS + rowIndex * ROW_GAP
    const count = row.seats.length
    const sizes = sectionSizes(count)
    const aisles = (sizes.length - 1) * AISLE_ANGLE
    const span = Math.max(0, count - 1) * (pitch / radius) + aisles
    const placedSeats = row.seats.map((seat, index) => {
      const section = sectionIndexOf(sizes, index)
      const angle = -span / 2 + index * (pitch / radius) + section * AISLE_ANGLE
      const point = polar(radius, angle)
      grow({ x: point.x - seatSize, y: point.y - seatSize })
      grow({ x: point.x + seatSize, y: point.y + seatSize })
      return { seat, x: point.x, y: point.y, rotation: (-angle * 180) / Math.PI, section }
    })

    // A fixed distance past the end seat keeps labels equally close on every row, however wide the arc.
    const labelAngle = span / 2 + (seatSize + LABEL_GAP) / radius
    const labels = [polar(radius, -labelAngle), polar(radius, labelAngle)]
    labels.forEach(grow)
    return { label: row.label, radius, seats: placedSeats, labels }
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
      grow(point)
      sectionLabels.push({ name: names[index], ...point })
    })
  }

  const width = bounds.maxX - bounds.minX + VIEW_PADDING * 2
  const height = bounds.maxY - bounds.minY + VIEW_PADDING * 2
  const coneRadius = (lastRow ? lastRow.radius : FIRST_ROW_RADIUS) + SECTION_LABEL_OFFSET

  return {
    rows: placedRows,
    sectionLabels,
    seatSize,
    viewBox: `${(bounds.minX - VIEW_PADDING).toFixed(1)} ${(bounds.minY - VIEW_PADDING).toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`,
    stage: {
      path: arcPath(STAGE_RADIUS, STAGE_HALF_SPAN),
      thickness: STAGE_THICKNESS,
      labelY: STAGE_RADIUS + 5,
    },
    // The glow must fade out before it reaches the viewBox edge, or the clip shows as a hard rectangle.
    cone: {
      cy: GLOW_CENTER_Y,
      radius: Math.min(coneRadius, GLOW_MAX_RADIUS, (GLOW_CENTER_Y - (bounds.minY - VIEW_PADDING)) / GLOW_FADE_END),
      fadeEnd: GLOW_FADE_END,
    },
  }
}
