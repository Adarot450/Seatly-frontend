import { EventBreakdownSkeleton } from './EventBreakdownTable.jsx'
import { StatCardSkeleton } from './StatCard.jsx'

export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 6 }, (_, index) => (
          <StatCardSkeleton key={index} className={index === 0 || index === 5 ? 'sm:col-span-2' : ''} />
        ))}
      </div>
      <div aria-hidden="true" className="h-80 animate-pulse rounded-xl border border-outline-variant bg-surface" />
      <EventBreakdownSkeleton />
    </div>
  )
}
