import { useNavigate } from 'react-router'
import CategoryGrid from '../components/home/CategoryGrid.jsx'
import HomeHero from '../components/home/HomeHero.jsx'
import UpcomingEvents from '../components/home/UpcomingEvents.jsx'
import { useAuth } from '../hooks/useAuth.js'
import { useEvents } from '../hooks/useEvents.js'
import { buildEventsUrl } from '../lib/eventsUrl.js'

const PAGE_SIZE = 6

function HomePage() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const featured = useEvents({ pageSize: 1 })
  const upcoming = useEvents({ pageSize: PAGE_SIZE })

  return (
    <>
      <HomeHero
        onSearch={(filters) => navigate(buildEventsUrl(filters))}
        featuredEvent={featured.data?.items[0] ?? null}
        isFeaturedLoading={featured.isLoading && !featured.data}
      />
      <CategoryGrid />
      <UpcomingEvents
        data={upcoming.data}
        error={upcoming.error}
        isLoading={upcoming.isLoading}
        isAuthenticated={isAuthenticated}
        onRetry={upcoming.retry}
      />
    </>
  )
}

export default HomePage
