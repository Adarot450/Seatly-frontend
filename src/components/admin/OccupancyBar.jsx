import { formatRate } from '../../lib/format.js'

// A native <progress> keeps the width out of inline styles; the pseudo-element classes theme it.
const barClasses =
  'h-2 w-full overflow-hidden rounded-full bg-surface-container [&::-moz-progress-bar]:rounded-full [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-surface-container [&::-webkit-progress-value]:rounded-full'

const tones = {
  teal: '[&::-moz-progress-bar]:bg-nile-teal [&::-webkit-progress-value]:bg-nile-teal',
  vermilion: '[&::-moz-progress-bar]:bg-vermilion [&::-webkit-progress-value]:bg-vermilion',
}

function OccupancyBar({ rate, label, tone = 'teal', className = '' }) {
  const clamped = Math.min(Math.max(rate, 0), 1)
  return (
    <progress
      max={1}
      value={clamped}
      aria-label={label}
      aria-valuetext={formatRate(clamped)}
      className={`${barClasses} ${tones[tone]} ${className}`}
    >
      {formatRate(clamped)}
    </progress>
  )
}

export default OccupancyBar
