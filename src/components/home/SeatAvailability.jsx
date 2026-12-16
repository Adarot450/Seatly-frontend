const LOW_STOCK_THRESHOLD = 20

const pillBase = 'rounded-full px-2.5 py-0.5 text-[11px] max-sm:text-xs leading-[14px] font-semibold tracking-[0.03em] whitespace-nowrap'

function SeatAvailability({ availableSeats }) {
  if (availableSeats <= 0) {
    return <span className={`${pillBase} bg-error-container text-on-error-container`}>Sold out</span>
  }

  const tone =
    availableSeats <= LOW_STOCK_THRESHOLD
      ? 'bg-warning-container text-on-warning-container'
      : 'bg-secondary-container text-on-secondary-container'

  return (
    <span className={`${pillBase} ${tone} tabular-nums`}>
      {availableSeats} {availableSeats === 1 ? 'seat' : 'seats'} left
    </span>
  )
}

export default SeatAvailability
