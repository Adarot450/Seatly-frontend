import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import EventResults from '../components/events/EventResults.jsx'
import EventsFilterBar from '../components/events/EventsFilterBar.jsx'
import Button from '../components/ui/Button.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useEvents } from '../hooks/useEvents.js'
import { normalizeCategory } from '../lib/categories.js'
import { CUSTOM_RANGE, getDateRangeOptions, normalizeDateParam, normalizeDateRange, resolveDateRange } from '../lib/dateRanges.js'
import { parsePage, toEventsSearchParams } from '../lib/eventsUrl.js'

const PAGE_SIZE = 6

function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [dateRangeOptions] = useState(() => getDateRangeOptions())
  const resultsRef = useRef(null)

  const search = searchParams.get('q') ?? ''
  const category = normalizeCategory(searchParams.get('category'))
  const rawFrom = normalizeDateParam(searchParams.get('from'))
  const rawTo = normalizeDateParam(searchParams.get('to'))
  const dateRange = normalizeDateRange(searchParams.get('date') ?? '', dateRangeOptions, rawFrom, rawTo)
  const from = dateRange === CUSTOM_RANGE ? rawFrom : ''
  const to = dateRange === CUSTOM_RANGE ? rawTo : ''
  const page = parsePage(searchParams.get('page'))
  const { startDate, endDate } = resolveDateRange(dateRange, dateRangeOptions, from, to)

  const { data, error, isLoading, retry } = useEvents({
    search: search || undefined,
    category: category || undefined,
    startDate,
    endDate,
    pageNumber: page,
    pageSize: PAGE_SIZE,
  })

  const totalItems = data?.totalItems ?? 0
  const isFiltered = Boolean(search || category || dateRange)

  const handleApply = (filters) => setSearchParams(toEventsSearchParams(filters))
  const clearFilters = () => setSearchParams({})

  const handlePageChange = (nextPage) => {
    setSearchParams(toEventsSearchParams({ search, category, dateRange, from, to, page: nextPage }))
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const emptyState = isFiltered ? (
    <StatusPanel icon="search_off" title="No events match your filters">
      <p className="text-sm text-muted">Try a different name or venue, another category, or a wider date range.</p>
      <Button onClick={clearFilters}>Clear filters</Button>
    </StatusPanel>
  ) : (
    <StatusPanel icon="calendar_month" title="No upcoming events yet">
      <p className="text-sm text-muted">New events are added regularly. Check back soon.</p>
    </StatusPanel>
  )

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
              Showing {data.items.length} of {totalItems} active {totalItems === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>

        <EventsFilterBar
          key={`${search}|${category}|${dateRange}|${from}|${to}`}
          search={search}
          category={category}
          dateRange={dateRange}
          from={from}
          to={to}
          dateRangeOptions={dateRangeOptions}
          onApply={handleApply}
        />
      </header>

      <section ref={resultsRef} aria-label="Events" className="scroll-mt-[96px]">
        <div aria-live="polite">
          <EventResults
            data={data}
            error={error}
            isLoading={isLoading}
            page={page}
            skeletonCount={PAGE_SIZE}
            emptyState={emptyState}
            onRetry={retry}
            onPageChange={handlePageChange}
          />
        </div>
      </section>
    </div>
  )
}

export default EventsPage
