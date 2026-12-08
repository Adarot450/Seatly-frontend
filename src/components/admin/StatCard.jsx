import { useCountUp } from '../../hooks/useMotion.js'
import Icon from '../ui/Icon.jsx'

function StatCard({ icon, label, value, format, hint, children, className = '', valueClass = 'text-3xl leading-9' }) {
  const shown = useCountUp(value)

  return (
    <div className={`flex flex-col gap-2 rounded-xl border border-outline-variant bg-surface p-5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{label}</span>
        <Icon name={icon} className="text-[20px] text-vermilion" />
      </div>
      <span className={`font-headline font-bold text-espresso tabular-nums ${valueClass}`}>
        <span aria-hidden="true">{format(shown)}</span>
        <span className="sr-only">{format(value)}</span>
      </span>
      {children}
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  )
}

export function StatCardSkeleton({ className = '' }) {
  return (
    <div aria-hidden="true" className={`flex animate-pulse flex-col gap-3 rounded-xl border border-outline-variant bg-surface p-5 ${className}`}>
      <div className="h-3 w-24 rounded bg-surface-container" />
      <div className="h-8 w-32 rounded bg-surface-container" />
      <div className="h-3 w-20 rounded bg-surface-container-low" />
    </div>
  )
}

export default StatCard
