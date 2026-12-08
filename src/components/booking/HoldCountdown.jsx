import { useEffect, useState } from 'react'
import { HOLD_DURATION_MS } from '../../lib/seatHolds.js'
import Icon from '../ui/Icon.jsx'

const WARNING_MS = 60 * 1000

function formatRemaining(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

// Counts down this tab's seat hold. `compact` drops the bar and the explanation for the mobile checkout bar.
function HoldCountdown({ expiresAt, compact = false }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  if (!expiresAt) return null
  const remaining = expiresAt - now
  const urgent = remaining <= WARNING_MS
  const tone = urgent ? 'text-vermilion' : 'text-nile-teal'

  if (compact) {
    return (
      <p className={`inline-flex items-center gap-1 text-xs leading-4 font-semibold ${tone}`}>
        <Icon name="timer" className="text-[14px]" />
        Held for <span className="font-mono tabular-nums">{formatRemaining(remaining)}</span>
      </p>
    )
  }

  return (
    <div className={`flex flex-col gap-2 rounded-lg border px-3 py-2.5 ${urgent ? 'border-vermilion/40 bg-surface-container-low' : 'border-secondary-light bg-secondary-container/40'}`}>
      <div className="flex items-center justify-between gap-3">
        <p className={`flex items-center gap-1.5 text-sm leading-5 font-semibold ${tone}`}>
          <Icon name="timer" className="text-[18px]" />
          {urgent ? 'Your hold ends soon' : 'Seats held for you'}
        </p>
        <span role="timer" aria-label={`${formatRemaining(remaining)} left on your seat hold`} className={`font-mono text-base font-semibold tabular-nums ${tone}`}>
          {formatRemaining(remaining)}
        </span>
      </div>
      <progress
        max={HOLD_DURATION_MS}
        value={Math.max(0, remaining)}
        aria-hidden="true"
        className={`h-1 w-full appearance-none overflow-hidden rounded-full bg-white/70 [&::-moz-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:transition-[width] [&::-webkit-progress-value]:duration-1000 [&::-webkit-progress-value]:ease-linear ${
          urgent ? '[&::-moz-progress-bar]:bg-vermilion [&::-webkit-progress-value]:bg-vermilion' : '[&::-moz-progress-bar]:bg-nile-teal [&::-webkit-progress-value]:bg-nile-teal'
        }`}
      />
      <p className="text-xs leading-4 text-muted">Other shoppers can't pick these seats until the timer runs out.</p>
      <p aria-live="polite" className="sr-only">
        {urgent ? 'One minute left on your seat hold.' : ''}
      </p>
    </div>
  )
}

export default HoldCountdown
