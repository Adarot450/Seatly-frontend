import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { setEventStatus } from '../../api/admin.js'
import AdminEventsFilterBar from '../../components/admin/AdminEventsFilterBar.jsx'
import AdminEventsTable, { AdminTableSkeleton } from '../../components/admin/AdminEventsTable.jsx'
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx'
import DeactivateEventDialog from '../../components/admin/DeactivateEventDialog.jsx'
import Pagination from '../../components/events/Pagination.jsx'
import Button from '../../components/ui/Button.jsx'
import Icon from '../../components/ui/Icon.jsx'
import StatusPanel from '../../components/ui/StatusPanel.jsx'
import { useAdminEvents } from '../../hooks/useAdminEvents.js'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { readAdminEventFilters, statusToIsActive, toAdminEventsSearchParams } from '../../lib/adminEventsUrl.js'

const PAGE_SIZE = 10

function AdminEventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { token, expireSession } = useAuth()
  const toast = useToast()
  const [deactivating, setDeactivating] = useState(null)
  const [pendingId, setPendingId] = useState(null)

  const filters = readAdminEventFilters(searchParams)
  const isFiltered = Boolean(filters.search || filters.category || filters.status || filters.from || filters.to)

  const { data, error, isLoading, reload } = useAdminEvents({
    search: filters.search || undefined,
    category: filters.category || undefined,
    isActive: statusToIsActive(filters.status),
    startDate: filters.from || undefined,
    endDate: filters.to || undefined,
    pageNumber: filters.page,
    pageSize: PAGE_SIZE,
  })

  const handleApply = (next) => setSearchParams(toAdminEventsSearchParams(next))
  const clearFilters = () => setSearchParams({})
  const handlePageChange = (page) => setSearchParams(toAdminEventsSearchParams({ ...filters, page }))

  // Returns whether it worked, so the dialog knows whether to stay open.
  const changeStatus = async (event, isActive) => {
    setPendingId(event.eventId)
    try {
      await setEventStatus(event.eventId, isActive, { token })
      toast.success(`"${event.title}" is now ${isActive ? 'active and back in the catalog' : 'inactive and hidden from the catalog'}.`, {
        title: isActive ? 'Event reactivated' : 'Event deactivated',
      })
      reload()
      return true
    } catch (err) {
      if (err.status === 401) expireSession(token)
      toast.error(err.message, { title: isActive ? "Couldn't reactivate event" : "Couldn't deactivate event" })
      return false
    } finally {
      setPendingId(null)
    }
  }

  const handleConfirmDeactivate = async (event) => {
    const succeeded = await changeStatus(event, false)
    if (succeeded) setDeactivating(null)
    return succeeded
  }

  let content
  if (isLoading) {
    content = <AdminTableSkeleton />
  } else if (error) {
    content = (
      <StatusPanel icon="error" title="We couldn't load events">
        <p className="max-w-md text-sm text-muted">{error.message}</p>
        <Button onClick={reload}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else if (data.items.length === 0) {
    content = isFiltered ? (
      <StatusPanel icon="search_off" title="No events match">
        <p className="text-sm text-muted">Try another name or venue, a different category or status, or a wider date range.</p>
        <Button onClick={clearFilters}>Clear filters</Button>
      </StatusPanel>
    ) : (
      <StatusPanel icon="calendar_month" title="No events yet">
        <p className="text-sm text-muted">Create your first event to start selling tickets.</p>
        <Button variant="primary" to="/admin/events/new">
          Create Event
        </Button>
      </StatusPanel>
    )
  } else {
    content = (
      <>
        <AdminEventsTable
          events={data.items}
          pendingId={pendingId}
          onDeactivate={setDeactivating}
          onReactivate={(event) => changeStatus(event, true)}
        />
        {data.totalPages > 1 && (
          <Pagination currentPage={data.pageNumber} totalPages={data.totalPages} onPageChange={handlePageChange} />
        )}
      </>
    )
  }

  return (
    <>
      <AdminPageHeader
        title="Events"
        description="Search, edit, deactivate and reactivate events."
        actions={
          <Button variant="primary" to="/admin/events/new">
            <Icon name="add" className="text-[18px]" />
            Create Event
          </Button>
        }
      />

      <div className="flex flex-col gap-6">
        <AdminEventsFilterBar
          key={searchParams.toString()}
          filters={filters}
          isFiltered={isFiltered}
          onApply={handleApply}
          onClear={clearFilters}
        />

        {data && (
          <p aria-live="polite" className="font-mono text-xs text-muted tabular-nums">
            {data.totalItems} {data.totalItems === 1 ? 'event' : 'events'}
            {isFiltered ? ` ${data.totalItems === 1 ? 'matches' : 'match'} your filters` : ' in total'}
          </p>
        )}

        {content}
      </div>

      {deactivating && (
        <DeactivateEventDialog
          event={deactivating}
          onClose={() => setDeactivating(null)}
          onConfirm={handleConfirmDeactivate}
        />
      )}
    </>
  )
}

export default AdminEventsPage
