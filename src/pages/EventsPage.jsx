import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import EventsFilterBar from '../components/events/EventsFilterBar.jsx'
import Pagination from '../components/events/Pagination.jsx'
import EventCard, { EventCardSkeleton } from '../components/home/EventCard.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useEvents } from '../hooks/useEvents.js'
import { normalizeCategory } from '../lib/categories.js'
import { getDateRangeOptions, normalizeDateRange } from '../lib/dateRanges.js'

const PAGE_SIZE = 6

function parsePage(value) {
  const page = Number.parseInt(value ?? '', 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [dateRangeOptions] = useState(() => getDateRangeOptions())
  const resultsRef = useRef(null)

  const search = searchParams.get('q') ?? ''
  const category = normalizeCategory(searchParams.get('category'))
  const dateRange = normalizeDateRange(searchParams.get('date') ?? '', dateRangeOptions)
  const page = parsePage(searchParams.get('page'))
  const { startDate, endDate } = dateRangeOptions.find((option) => option.value === dateRange)

  const { data, error, isLoading, retry } = useEvents({
    search: search || undefined,
    category: category || undefined,
    startDate,
    endDate,
    pageNumber: page,
    pageSize: PAGE_SIZE,
  })

  const events = data?.items ?? []
  const totalItems = data?.totalItems ?? 0
  const totalPages = data?.totalPages ?? 0
  const isFiltered = Boolean(search || category || dateRange)

  const updateParams = ({ search: nextSearch, category: nextCategory, dateRange: nextDateRange, page: nextPage }) => {
    const next = new URLSearchParams()
    if (nextSearch) next.set('q', nextSearch)
    if (nextCategory) next.set('category', nextCategory)
    if (nextDateRange) next.set('date', nextDateRange)
    if (nextPage > 1) next.set('page', String(nextPage))
    setSearchParams(next)
  }

  const handleApply = (filters) => updateParams({ ...filters, page: 1 })
  const clearFilters = () => setSearchParams({})

  const handlePageChange = (nextPage) => {
    updateParams({ search, category, dateRange, page: nextPage })
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  let content
  if (error && events.length === 0) {
    content = (
      <StatusPanel icon="error" title="We couldn't load events">
        <p className="text-sm text-muted">{error.message}</p>
        <Button onClick={retry}>
          <Icon name="refresh" className="text-[18px]" />
          Try again
        </Button>
      </StatusPanel>
    )
  } else if (isLoading && !data) {
    content = (
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: PAGE_SIZE }, (_, i) => (
          <EventCardSkeleton key={i} />
        ))}
      </div>
    )
  } else if (events.length === 0 && totalItems > 0) {
    content = (
      <StatusPanel icon="find_in_page" title="This page doesn't exist">
        <p className="text-sm text-muted">
          There {totalPages === 1 ? 'is only 1 page' : `are only ${totalPages} pages`} of results.
        </p>
        <Button onClick={() => handlePageChange(1)}>
          Back to first page
        </Button>
      </StatusPanel>
    )
  } else if (events.length === 0) {
    content = isFiltered ? (
      <StatusPanel icon="search_off" title="No events match your filters">
        <p className="text-sm text-muted">Try a different name or venue, another category, or a wider date range.</p>
        <Button onClick={clearFilters}>
          Clear filters
        </Button>
      </StatusPanel>
    ) : (
      <StatusPanel icon="calendar_month" title="No upcoming events yet">
        <p className="text-sm text-muted">New events are added regularly. Check back soon.</p>
      </StatusPanel>
    )
  } else {
    content = (
      <>
        <ul
          aria-busy={isLoading}
          className={`grid grid-cols-1 items-stretch gap-6 transition-opacity md:grid-cols-2 lg:grid-cols-3 ${isLoading ? 'opacity-60' : ''}`}
        >
          {events.map((event) => (
            <li key={event.eventId}>
              <EventCard event={event} />
            </li>
          ))}
        </ul>
        {error && (
          <p role="alert" className="mt-4 text-sm text-error">
            {error.message}
          </p>
        )}
        <Pagination currentPage={page} totalPages={totalPages} disabled={isLoading} onPageChange={handlePageChange} />
      </>
    )
  }

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs leading-4 font-semibold tracking-[0.02em] text-vermilion uppercase">
              Events Directory
            </span>
            <h1 className="text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]">
              All Active Events in Egypt
            </h1>
          </div>
          {data && (
            <p aria-live="polite" className="font-mono text-xs leading-4 font-medium tracking-[0.02em] text-muted tabular-nums">
              Showing {events.length} of {totalItems} active {totalItems === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>

        <EventsFilterBar
          key={`${search}|${category}|${dateRange}`}
          search={search}
          category={category}
          dateRange={dateRange}
          dateRangeOptions={dateRangeOptions}
          onApply={handleApply}
        />
      </header>

      <section ref={resultsRef} aria-label="Events" className="scroll-mt-[96px]">
        <div aria-live="polite">{content}</div>
      </section>
    </div>
  )
}

export default EventsPage
