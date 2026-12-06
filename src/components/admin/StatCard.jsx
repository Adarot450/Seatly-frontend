import Icon from '../ui/Icon.jsx'

function StatCard({ icon, label, value, hint }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-outline-variant bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">{label}</span>
        <Icon name={icon} className="text-[20px] text-vermilion" />
      </div>
      <span className="font-headline text-3xl leading-9 font-bold text-espresso tabular-nums">{value}</span>
      {hint && <span className="text-xs text-muted">{hint}</span>}
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-3 rounded-xl border border-outline-variant bg-white p-5">
      <div className="h-3 w-24 rounded bg-surface-container" />
      <div className="h-8 w-32 rounded bg-surface-container" />
      <div className="h-3 w-20 rounded bg-surface-container-low" />
    </div>
  )
}

export default StatCard
