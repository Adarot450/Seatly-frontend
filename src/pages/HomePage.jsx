import { useEffect, useRef } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import CategoryGrid from '../components/home/CategoryGrid.jsx'
import HomeHero from '../components/home/HomeHero.jsx'
import UpcomingEvents from '../components/home/UpcomingEvents.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useEvents } from '../hooks/useEvents.js'
import { normalizeCategory } from '../lib/categories.js'

const PAGE_SIZE = 6

function HomePage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const discoverRef = useRef(null)

  const search = searchParams.get('q') ?? ''
  const category = normalizeCategory(searchParams.get('category'))

  const filterKey = `${search}|${category}`

  const featured = useEvents({ pageSize: 1 })
  const upcoming = useEvents({ search: search || undefined, category: category || undefined, pageSize: PAGE_SIZE })

  useEffect(() => {
    if (!location.hash) return
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
  }, [location.hash])

  const applyFilters = ({ search: nextSearch, category: nextCategory }) => {
    const next = new URLSearchParams()
    if (nextSearch) next.set('q', nextSearch)
    if (nextCategory) next.set('category', nextCategory)
    setSearchParams(next)
    discoverRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <HomeHero
        key={filterKey}
        search={search}
        category={category}
        onSearch={applyFilters}
        featuredEvent={featured.data?.items[0] ?? null}
        isFeaturedLoading={featured.isLoading && !featured.data}
      />
      <CategoryGrid activeCategory={category} onSelect={(next) => applyFilters({ search, category: next })} />
      <UpcomingEvents
        sectionRef={discoverRef}
        data={upcoming.data}
        error={upcoming.error}
        isLoading={upcoming.isLoading}
        search={search}
        category={category}
        isAuthenticated={isAuthenticated}
        onRetry={upcoming.retry}
        onClearFilters={() => setSearchParams({})}
      />
    </>
  )
}

export default HomePage
