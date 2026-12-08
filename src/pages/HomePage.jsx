import { useNavigate } from 'react-router'
import CategoryGrid from '../components/home/CategoryGrid.jsx'
import HomeHero from '../components/home/HomeHero.jsx'
import TrendingEvents from '../components/home/TrendingEvents.jsx'
import WeekendStrip from '../components/home/WeekendStrip.jsx'
import { useHomeEvents } from '../hooks/useHomeEvents.js'
import { buildEventsUrl } from '../lib/eventsUrl.js'

function HomePage() {
  const navigate = useNavigate()
  const { events, error, isLoading, retry } = useHomeEvents()
  const upcoming = events ?? []

  return (
    <>
      <HomeHero onSearch={(filters) => navigate(buildEventsUrl(filters))} events={upcoming} isLoading={isLoading} />
      <WeekendStrip events={upcoming} />
      <TrendingEvents events={upcoming} error={error} isLoading={isLoading} onRetry={retry} />
      <CategoryGrid />
    </>
  )
}

export default HomePage
