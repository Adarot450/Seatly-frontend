import { useState } from 'react'
import concertPhoto from '../../assets/concert-shkoon-cairo.jpg'
import { categories } from '../../lib/categories.js'
import Icon from '../ui/Icon.jsx'
import FeaturedEventCard from './FeaturedEventCard.jsx'

const highlights = [
  { icon: 'event_seat', label: 'Interactive Seat Maps' },
  { icon: 'qr_code_2', label: 'Individual QR Tickets' },
  { icon: 'verified_user', label: 'Zero Service Fees' },
]

function HomeHero({ onSearch, featuredEvent, isFeaturedLoading }) {
  // A broken image link falls back to the stock concert photo instead of an empty hero.
  const [failedImage, setFailedImage] = useState(null)
  const eventImage = featuredEvent?.imageUrl
  const background = eventImage && eventImage !== failedImage ? eventImage : concertPhoto

  const handleSubmit = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onSearch({ search: String(form.get('search') ?? '').trim(), category: String(form.get('category') ?? '') })
  }

  return (
    <section className="theme-fixed relative isolate overflow-hidden bg-night text-blush">
      <img
        key={background}
        src={background}
        alt=""
        onError={() => setFailedImage(eventImage)}
        className="absolute inset-0 -z-10 size-full object-cover object-center"
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-b from-night/75 via-night/85 to-night lg:bg-gradient-to-r lg:from-night/95 lg:via-night/75 lg:to-night/20"
        aria-hidden="true"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night/70 via-transparent to-night/40" aria-hidden="true" />

      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-end gap-8 px-4 py-12 sm:px-6 lg:min-h-[580px] lg:grid-cols-12 lg:py-[72px]">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 self-start rounded-full bg-vermilion px-3 py-1 text-xs leading-4 font-semibold tracking-wider text-on-accent uppercase">
              <Icon name="confirmation_number" className="text-[16px]" />
              Egypt Live Events &amp; Box Office
            </span>
            <h1 className="text-[32px] leading-[38px] font-bold tracking-[-0.02em] text-balance text-white lg:text-[56px] lg:leading-[62px] lg:tracking-[-0.025em]">
              Book exact seats for Egypt&apos;s defining moments.
            </h1>
            <p className="max-w-prose text-base text-pretty">
              Browse cinema premieres, Cairo Opera House concerts, stadium derbies, and Red Sea festivals. Create an
              account in seconds to lock in your seats.
            </p>
          </div>

          <form
            role="search"
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-center gap-2 rounded-xl border border-outline-variant bg-surface p-2 text-espresso shadow-lg md:grid-cols-12"
          >
            <label className="relative flex items-center md:col-span-5">
              <span className="sr-only">Search events or venues</span>
              <Icon name="search" className="pointer-events-none absolute left-3 text-[20px] text-muted" />
              <input
                type="search"
                name="search"
                maxLength={100}
                placeholder="Search events or venues..."
                className="min-h-11 w-full rounded-lg bg-transparent pr-3 pl-10 text-sm placeholder:text-muted focus:ring-2 focus:ring-vermilion/40 focus:outline-none"
              />
            </label>
            <label className="relative flex items-center border-outline-variant md:col-span-4 md:border-l md:pl-2">
              <span className="sr-only">Event category</span>
              <Icon name="expand_more" className="pointer-events-none absolute right-3 text-[20px] text-muted" />
              <select
                name="category"
                className="min-h-11 w-full cursor-pointer appearance-none rounded-lg bg-transparent pr-10 pl-3 text-sm focus:ring-2 focus:ring-vermilion/40 focus:outline-none"
              >
                <option value="">All Categories</option>
                {categories.map(({ value }) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-vermilion px-4 text-sm font-semibold tracking-[0.01em] whitespace-nowrap text-on-accent transition-colors duration-[120ms] ease-out hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none md:col-span-3"
            >
              Explore Events
            </button>
          </form>

          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1">
            {highlights.map(({ icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-sm">
                <Icon name={icon} className="text-[20px] text-secondary-light" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 lg:w-full lg:max-w-md lg:justify-self-end">
          <FeaturedEventCard event={featuredEvent} isLoading={isFeaturedLoading} />
        </div>
      </div>
    </section>
  )
}

export default HomeHero
