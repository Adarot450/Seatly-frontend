import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import BookingStatusChart from '../../components/admin/charts/BookingStatusChart.jsx'
import CategoryTicketsChart from '../../components/admin/charts/CategoryTicketsChart.jsx'
import OccupancyChart from '../../components/admin/charts/OccupancyChart.jsx'
import RevenueChart from '../../components/admin/charts/RevenueChart.jsx'
import SeatHeatmapChart from '../../components/admin/charts/SeatHeatmapChart.jsx'
import EventBreakdownTable from '../../components/admin/EventBreakdownTable.jsx'
import OccupancyBar from '../../components/admin/OccupancyBar.jsx'
import { DashboardSkeleton } from '../../components/admin/DashboardSkeleton.jsx'
import StatCard from '../../components/admin/StatCard.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import StatusPanel from '../../components/ui/StatusPanel.jsx'
import { useAdminBookingHistory } from '../../hooks/useAdminBookingHistory.js'
import { useAdminStats } from '../../hooks/useAdminStats.js'
import { formatPrice, formatRate } from '../../lib/format.js'

const numberFormatter = new Intl.NumberFormat('en-EG')
const count = (value) => numberFormatter.format(Math.round(value))
const plural = (n, word) => `${count(n)} ${word}${n === 1 ? '' : 's'}`

function KeyFigures({ stats }) {
  return (
    <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        icon="payments"
        label="Total Revenue"
        value={stats.totalRevenue}
        format={(value) => formatPrice(Math.round(value))}
        hint={`From ${plural(stats.confirmedBookings, 'confirmed booking')}`}
        className="sm:col-span-2"
        valueClass="text-4xl leading-[48px] lg:text-5xl lg:leading-[56px]"
      />
      <StatCard icon="confirmation_number" label="Tickets Sold" value={stats.ticketsSold} format={count} hint="Seats in confirmed bookings" />
      <StatCard icon="group" label="Clients" value={stats.totalClients} format={count} hint="Registered customer accounts" />
      <StatCard
        icon="event"
        label="Active Events"
        value={stats.activeEvents}
        format={(value) => `${count(value)} / ${count(stats.totalEvents)}`}
        hint={`${count(stats.totalEvents - stats.activeEvents)} inactive`}
      />
      <StatCard
        icon="event_busy"
        label="Cancelled Bookings"
        value={stats.cancelledBookings}
        format={count}
        hint="Seats released back to sale"
      />
      <StatCard
        icon="event_seat"
        label="Overall Occupancy"
        value={stats.overallOccupancyRate}
        format={formatRate}
        hint="Booked seats across all events"
        className="sm:col-span-2"
      >
        <OccupancyBar rate={stats.overallOccupancyRate} label="Overall occupancy" />
      </StatCard>
    </section>
  )
}

function AdminDashboardPage() {
  const { stats, error, isLoading, reload } = useAdminStats()
  const history = useAdminBookingHistory()
  const historyProps = { bookings: history.bookings, isLoading: history.isLoading, error: history.error, onRetry: history.reload }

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
        <KeyFigures stats={stats} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <RevenueChart {...historyProps} className="lg:col-span-12" />
          <CategoryTicketsChart {...historyProps} className="lg:col-span-7" />
          <BookingStatusChart confirmed={stats.confirmedBookings} cancelled={stats.cancelledBookings} className="lg:col-span-5" />
          <OccupancyChart events={stats.eventBreakdown} overallRate={stats.overallOccupancyRate} className="lg:col-span-12" />
          <SeatHeatmapChart events={stats.eventBreakdown} className="lg:col-span-12" />
        </div>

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
