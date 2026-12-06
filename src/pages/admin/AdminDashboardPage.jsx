import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import EventBreakdownTable, { EventBreakdownSkeleton } from '../../components/admin/EventBreakdownTable.jsx'
import OccupancyBar from '../../components/admin/OccupancyBar.jsx'
import StatCard, { StatCardSkeleton } from '../../components/admin/StatCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import StatusPanel from '../../components/ui/StatusPanel.jsx'
import { useAdminStats } from '../../hooks/useAdminStats.js'
import { formatPrice, formatRate } from '../../lib/format.js'

const numberFormatter = new Intl.NumberFormat('en-EG')

function buildCards(stats) {
  return [
    { icon: 'payments', label: 'Total Revenue', value: formatPrice(stats.totalRevenue), hint: 'From confirmed bookings' },
    {
      icon: 'confirmation_number',
      label: 'Tickets Sold',
      value: numberFormatter.format(stats.ticketsSold),
      hint: `${numberFormatter.format(stats.confirmedBookings)} confirmed ${stats.confirmedBookings === 1 ? 'booking' : 'bookings'}`,
    },
    {
      icon: 'event_busy',
      label: 'Cancelled Bookings',
      value: numberFormatter.format(stats.cancelledBookings),
      hint: 'Seats released back to sale',
    },
    {
      icon: 'event',
      label: 'Active Events',
      value: `${numberFormatter.format(stats.activeEvents)} / ${numberFormatter.format(stats.totalEvents)}`,
      hint: `${numberFormatter.format(stats.totalEvents - stats.activeEvents)} inactive`,
    },
    { icon: 'group', label: 'Clients', value: numberFormatter.format(stats.totalClients), hint: 'Registered customer accounts' },
  ]
}

function OccupancyCard({ rate }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">Overall Occupancy</span>
        <Icon name="event_seat" className="text-[20px] text-vermilion" />
      </div>
      <span className="font-headline text-3xl leading-9 font-bold text-espresso tabular-nums">{formatRate(rate)}</span>
      <OccupancyBar rate={rate} label="Overall occupancy" />
      <span className="text-xs text-muted">Booked seats across all events</span>
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>
      <EventBreakdownSkeleton />
    </div>
  )
}

function AdminDashboardPage() {
  const { stats, error, isLoading, reload } = useAdminStats()

  let content
  if (isLoading) {
    content = <DashboardSkeleton />
  } else if (error) {
    content = (
      <StatusPanel icon="error" title="We couldn't load the dashboard">
        <p className="max-w-md text-sm text-muted">{error.message}</p>
        <Button onClick={reload}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else {
    content = (
      <div className="flex flex-col gap-8">
        <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {buildCards(stats).map((card) => (
            <StatCard key={card.label} {...card} />
          ))}
          <OccupancyCard rate={stats.overallOccupancyRate} />
        </section>

        <section aria-labelledby="breakdown-heading" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="breakdown-heading" className="text-xl font-bold">
                Event Breakdown
              </h2>
              <p className="text-sm text-muted">Sales and occupancy for every event, soonest first.</p>
            </div>
            <Button size="sm" to="/admin/bookings">
              View all bookings
            </Button>
          </div>
          {stats.eventBreakdown.length > 0 ? (
            <EventBreakdownTable events={stats.eventBreakdown} />
          ) : (
            <StatusPanel icon="event_busy" title="No events yet">
              <p className="text-sm text-muted">Create your first event to start selling tickets.</p>
              <Button variant="primary" to="/admin/events/new">
                Create Event
              </Button>
            </StatusPanel>
          )}
        </section>
      </div>
    )
  }

  return (
    <>
      <AdminPageHeader
        title="Dashboard"
        description="Revenue, ticket sales and occupancy across all events."
        actions={
          <Button variant="primary" to="/admin/events/new">
            <Icon name="add" className="text-[18px]" />
            Create Event
          </Button>
        }
      />
      {content}
    </>
  )
}

export default AdminDashboardPage
