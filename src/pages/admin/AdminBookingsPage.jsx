import { useState } from 'react'
import { useSearchParams } from 'react-router'
import AdminBookingsFilterBar from '../../components/admin/AdminBookingsFilterBar.jsx'
import AdminBookingsTable from '../../components/admin/AdminBookingsTable.jsx'
import { AdminTableSkeleton } from '../../components/admin/AdminEventsTable.jsx'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import CancelBookingDialog from '../../components/bookings/CancelBookingDialog.jsx'
import Pagination from '../../components/events/Pagination.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import StatusPanel from '../../components/ui/StatusPanel.jsx'
import { useAdminBookings } from '../../hooks/useAdminBookings.js'
import { useAdminEventOptions } from '../../hooks/useAdminEventOptions.js'
import { useToast } from '../../hooks/useToast.js'
import { readAdminBookingFilters, toAdminBookingsSearchParams } from '../../lib/adminBookingsUrl.js'
import { bookingCode } from '../../lib/seats.js'

const PAGE_SIZE = 10

function AdminBookingsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const toast = useToast()
  const [cancelling, setCancelling] = useState(null)
  const { events } = useAdminEventOptions()

  const filters = readAdminBookingFilters(searchParams)
  const isFiltered = Boolean(filters.search || filters.eventId || filters.status || filters.from || filters.to)

  const { data, error, isLoading, reload } = useAdminBookings({
    eventId: filters.eventId || undefined,
    status: filters.status || undefined,
    search: filters.search || undefined,
    startDate: filters.from || undefined,
    endDate: filters.to || undefined,
    pageNumber: filters.page,
    pageSize: PAGE_SIZE,
  })

  const handleApply = (next) => setSearchParams(toAdminBookingsSearchParams(next))
  const clearFilters = () => setSearchParams({})
  const handlePageChange = (page) => setSearchParams(toAdminBookingsSearchParams({ ...filters, page }))

  const handleCancelled = (booking) => {
    setCancelling(null)
    toast.success(`#${bookingCode(booking.bookingId)} was cancelled and its seats are free again.`, { title: 'Booking cancelled' })
    reload()
  }

  // 409: someone cancelled it already, so the row we showed was out of date.
  const handleStale = () => {
    setCancelling(null)
    toast.info('This booking was already cancelled. The list has been refreshed.', { title: 'Already cancelled' })
    reload()
  }

  let content
  if (isLoading) {
    content = <AdminTableSkeleton />
  } else if (error) {
    content = (
      <StatusPanel icon="error" title="We couldn't load bookings">
        <p className="max-w-md text-sm text-muted">{error.message}</p>
        <Button onClick={reload}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else if (data.items.length === 0) {
    content = isFiltered ? (
      <StatusPanel icon="search_off" title="No bookings match">
        <p className="text-sm text-muted">Try another name or email, a different event or status, or a wider date range.</p>
        <Button onClick={clearFilters}>Clear filters</Button>
      </StatusPanel>
    ) : (
      <StatusPanel icon="receipt_long" title="No bookings yet">
        <p className="text-sm text-muted">Reservations will appear here as soon as clients book seats.</p>
      </StatusPanel>
    )
  } else {
    content = (
      <>
        <AdminBookingsTable bookings={data.items} onCancel={setCancelling} />
        {data.totalPages > 1 && (
          <Pagination currentPage={data.pageNumber} totalPages={data.totalPages} onPageChange={handlePageChange} />
        )}
      </>
    )
  }

  return (
    <>
      <AdminPageHeader title="Bookings" description="Every reservation across all events. Search, filter and cancel." />

      <div className="flex flex-col gap-6">
        <AdminBookingsFilterBar
          key={`${searchParams.toString()}|${events.length}`}
          filters={filters}
          events={events}
          isFiltered={isFiltered}
          onApply={handleApply}
          onClear={clearFilters}
        />

        {data && (
          <p aria-live="polite" className="font-mono text-xs text-muted tabular-nums">
            {data.totalItems} {data.totalItems === 1 ? 'booking' : 'bookings'}
            {isFiltered ? ` ${data.totalItems === 1 ? 'matches' : 'match'} your filters` : ' in total'}
          </p>
        )}

        {content}
      </div>

      {cancelling && (
        <CancelBookingDialog
          booking={cancelling}
          onClose={() => setCancelling(null)}
          onCancelled={handleCancelled}
          onStale={handleStale}
        />
      )}
    </>
  )
}

export default AdminBookingsPage
