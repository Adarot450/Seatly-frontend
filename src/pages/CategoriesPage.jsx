import { useRef, useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router'
import concertPhoto from '../assets/concert-shkoon-cairo.jpg'
import CategoryMosaic from '../components/home/CategoryMosaic.jsx'
import EventResults from '../components/events/EventResults.jsx'
import Reveal from '../components/motion/Reveal.jsx'
import Button from '../components/ui/Button.jsx'
import Icon from '../components/ui/Icon.jsx'
import StatusPanel from '../components/ui/StatusPanel.jsx'
import { useEvents } from '../hooks/useEvents.js'
import { categories, categoryPath, normalizeCategory } from '../lib/categories.js'
import { eventGuide } from '../lib/eventGuide.js'
import { parsePage, toEventsSearchParams } from '../lib/eventsUrl.js'
import { toDateParam } from '../lib/format.js'

const PAGE_SIZE = 9

const chip =
  'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-[120ms] focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none'
const idleChip = 'border-outline-variant bg-surface text-espresso hover:bg-surface-container-low'

// Switch category without going back; the row scrolls sideways on phones.
function CategoryChips({ current }) {
  return (
    <nav aria-label="Categories" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      <Link to="/categories" className={`${chip} ${idleChip}`}>
        All
      </Link>
      {categories.map(({ value, icon }) => (
        <Link
          key={value}
          to={categoryPath(value)}
          aria-current={value === current ? 'page' : undefined}
          // Keeps the current chip in view on narrow screens.
          ref={value === current ? (node) => node?.parentElement.scrollTo({ left: node.offsetLeft - node.parentElement.offsetLeft - 16 }) : undefined}
          className={`${chip} ${value === current ? 'border-vermilion bg-vermilion text-on-accent' : idleChip}`}
        >
          <Icon name={icon} className="text-[18px]" />
          {value}
        </Link>
      ))}
    </nav>
  )
}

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
    <>
      <header className="theme-fixed relative isolate overflow-hidden bg-night text-blush">
        {data && <img src={data.items[0]?.imageUrl || concertPhoto} alt="" className="absolute inset-0 -z-20 size-full object-cover opacity-50" />}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-night via-night/80 to-night/20" />
        <Reveal className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:py-20">
          <p className="flex items-center gap-3 text-xs font-bold tracking-[0.2em] uppercase">
            <span aria-hidden="true" className="h-0.5 w-8 bg-brand-red" />
            Categories
          </p>
          <h1 className="mt-4 text-4xl leading-none font-extrabold tracking-[-0.02em] text-white lg:text-6xl">{category} in Egypt</h1>
          <p className="mt-4 max-w-xl text-lg text-blush/85">{eventGuide(category).intro}</p>
          {data && (
            <p aria-live="polite" className="mt-4 font-mono text-xs font-medium tracking-[0.02em] text-blush/70 tabular-nums">
              Showing {data.items.length} of {totalItems} upcoming {totalItems === 1 ? 'event' : 'events'}
            </p>
          )}
        </Reveal>
      </header>

      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-6">
        <CategoryChips current={category} />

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
    </>
  )
}

function CategoryIndex() {
  const [today] = useState(() => toDateParam(new Date()))
  const { data } = useEvents({ startDate: today, pageNumber: 1, pageSize: 50 })
  return <CategoryMosaic events={data?.items ?? []} title="What are you in the mood for?" heading="h1" />
}

function CategoriesPage() {
  const { category: slug } = useParams()
  const category = normalizeCategory(slug)

  if (slug && !category) return <Navigate to="/categories" replace />
  if (category) return <CategoryEvents key={category} category={category} />

  return <CategoryIndex />
}

export default CategoriesPage
