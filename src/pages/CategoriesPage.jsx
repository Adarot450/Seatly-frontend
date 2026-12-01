import { useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import { CategoryTiles } from '../components/categories/CategoryPicker.jsx'
import EventResults from '../components/events/EventResults.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useEvents } from '../hooks/useEvents.js'
import { normalizeCategory } from '../lib/categories.js'
import { parsePage, toEventsSearchParams } from '../lib/eventsUrl.js'
import { toDateParam } from '../lib/format.js'

const PAGE_SIZE = 9

const eyebrow = 'text-xs leading-4 font-semibold tracking-[0.02em] text-vermilion uppercase'
const pageTitle =
  'text-2xl leading-[30px] font-bold tracking-[-0.01em] lg:text-4xl lg:leading-[42px] lg:tracking-[-0.015em]'

function CategoryEvents({ category }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [today] = useState(() => toDateParam(new Date()))
  const resultsRef = useRef(null)
  const page = parsePage(searchParams.get('page'))

  const { data, error, isLoading, retry } = useEvents({ category, startDate: today, pageNumber: page, pageSize: PAGE_SIZE })
  const totalItems = data?.totalItems ?? 0

  const handlePageChange = (nextPage) => {
    setSearchParams(toEventsSearchParams({ page: nextPage }))
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-4">
        <Link
          to="/categories"
          className="inline-flex items-center gap-1 self-start rounded text-sm font-semibold tracking-[0.01em] text-muted transition-colors duration-[120ms] hover:text-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none"
        >
          <Icon name="arrow_back" className="text-[18px]" />
          All categories
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className={eyebrow}>Categories</span>
            <h1 className={pageTitle}>{category} Events in Egypt</h1>
          </div>
          {data && (
            <p aria-live="polite" className="font-mono text-xs leading-4 font-medium tracking-[0.02em] text-muted tabular-nums">
              Showing {data.items.length} of {totalItems} upcoming {totalItems === 1 ? 'event' : 'events'}
            </p>
          )}
        </div>
      </header>

      <section ref={resultsRef} aria-label={`${category} events`} className="scroll-mt-[96px]">
        <div aria-live="polite">
          <EventResults
            data={data}
            error={error}
            isLoading={isLoading}
            page={page}
            skeletonCount={3}
            emptyState={
              <StatusPanel icon="search_off" title={`No upcoming ${category} events`}>
                <p className="text-sm text-muted">Try another category, or check back soon.</p>
                <Button to="/events">Browse all events</Button>
              </StatusPanel>
            }
            onRetry={retry}
            onPageChange={handlePageChange}
          />
        </div>
      </section>
    </div>
  )
}

function CategoriesPage() {
  const { category: slug } = useParams()
  const category = normalizeCategory(slug)

  if (slug && !category) return <Navigate to="/categories" replace />
  if (category) return <CategoryEvents key={category} category={category} />

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-4 py-12 sm:px-6">
      <header className="flex flex-col gap-1">
        <span className={eyebrow}>Categories</span>
        <h1 className={pageTitle}>What are you in the mood for?</h1>
      </header>
      <CategoryTiles />
    </div>
  )
}

export default CategoriesPage
