import { Link } from 'react-router'
import Icon from '../ui/Icon.jsx'
import HeroTickets from './HeroTickets.jsx'

const highlights = ['Exact seats', 'QR tickets', 'Zero fees']

function HomeHero({ onSearch, events, isLoading }) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSearch({ search: String(new FormData(event.currentTarget).get('search') ?? '').trim() })
  }

  return (
    <section className="overflow-hidden bg-paper">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
        <div className="flex flex-col gap-6">
          <p className="flex items-center gap-3 font-mono text-xs font-bold tracking-[0.2em] text-vermilion uppercase">
            <span className="h-0.5 w-7 bg-vermilion" aria-hidden="true" />
            Egypt Live Events &amp; Box Office
          </p>
          <h1 className="font-display text-[68px] leading-[0.88] font-extrabold uppercase sm:text-[104px] xl:text-[132px]">
            Your seat <span className="block">is <span className="text-vermilion">waiting.</span></span>
          </h1>
          <p className="max-w-md text-lg text-pretty text-muted">
            Cinema premieres, Cairo Opera House concerts, stadium derbies. Pick the exact seat on the plan, get a QR
            ticket in seconds, pay no service fees.
          </p>

          <form role="search" onSubmit={handleSubmit} className="flex max-w-md flex-col gap-3 sm:flex-row">
            <label className="flex-1">
              <span className="sr-only">Search events or venues</span>
              <input
                type="search"
                name="search"
                maxLength={100}
                placeholder="Search events or venues..."
                className="min-h-12 w-full rounded-lg border border-espresso bg-surface px-4 text-sm placeholder:text-muted focus:ring-2 focus:ring-vermilion/40 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-vermilion px-6 font-semibold whitespace-nowrap text-on-accent transition-colors hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Find a show
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {highlights.map((label) => (
                <li key={label} className="flex items-center gap-1.5 font-mono text-xs font-bold tracking-widest uppercase">
                  <Icon name="check" className="text-[16px] text-vermilion" />
                  {label}
                </li>
              ))}
            </ul>
            <Link to="/categories" className="text-sm font-semibold text-vermilion underline underline-offset-4 hover:text-brand-red">
              Browse categories
            </Link>
          </div>
        </div>

        <HeroTickets events={events} isLoading={isLoading} />
      </div>
    </section>
  )
}

export default HomeHero
