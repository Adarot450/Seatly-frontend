import { useNavigate } from 'react-router'
import CategoryMosaic from '../components/home/CategoryMosaic.jsx'
import HomeHero from '../components/home/HomeHero.jsx'
import HowItWorks from '../components/home/HowItWorks.jsx'
import StatsRow from '../components/home/StatsRow.jsx'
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
      <StatsRow events={upcoming} />
      <WeekendStrip events={upcoming} />
      <TrendingEvents events={upcoming} error={error} isLoading={isLoading} onRetry={retry} />
      <div className="border-t border-outline-variant">
        <CategoryMosaic events={upcoming} />
      </div>
      <HowItWorks />
    </>
  )
}

export default HomePage
