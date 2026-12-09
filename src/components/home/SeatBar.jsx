const SEGMENTS = 24

// Filled squares are booked seats; any booking shows at least one.
function SeatBar({ availableSeats, totalSeats }) {
  const booked = Math.ceil((1 - availableSeats / totalSeats) * SEGMENTS)

  return (
    <div role="img" aria-label={`${availableSeats} of ${totalSeats} seats free`} className="mt-auto flex gap-0.5">
      {Array.from({ length: SEGMENTS }, (_, i) => (
        <span key={i} className={`h-2 flex-1 rounded-sm ${i < booked ? 'bg-vermilion' : 'bg-surface-container'}`} />
      ))}
    </div>
  )
}

export default SeatBar
