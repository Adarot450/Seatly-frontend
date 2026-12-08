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
    <section className="border-b border-outline-variant bg-surface-container-low">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
        <div className="flex flex-col gap-6">
          <span className="self-start rounded-full bg-vermilion px-3 py-1 text-xs leading-4 font-semibold tracking-wider text-on-accent uppercase">
            Egypt Live Events &amp; Box Office
          </span>
          <h1 className="text-[32px] leading-[38px] font-bold tracking-[-0.02em] text-balance lg:text-[56px] lg:leading-[62px] lg:tracking-[-0.025em]">
            Your seat is <span className="text-vermilion">waiting.</span>
          </h1>
          <p className="max-w-md text-base text-pretty text-muted">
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
                className="min-h-11 w-full rounded-lg border border-outline-variant bg-surface px-4 text-sm placeholder:text-muted focus:ring-2 focus:ring-vermilion/40 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-vermilion px-6 text-sm font-semibold whitespace-nowrap text-on-accent transition-colors hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Find a show
              <Icon name="arrow_forward" className="text-[18px]" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {highlights.map((label) => (
                <li key={label} className="flex items-center gap-1.5 text-sm text-muted">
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
