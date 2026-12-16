import { useState } from 'react'
import { Link } from 'react-router'
import { categories, categoryPath } from '../../lib/categories.js'
import Button from '../ui/Button.jsx'
import Logo from '../ui/Logo.jsx'

const CURRENT_YEAR = new Date().getFullYear()

const linkClass = 'tap text-sm text-muted transition-colors hover:text-vermilion'
const headingClass = 'mb-3 text-xs font-bold tracking-[0.14em] uppercase'

const explore = [
  ['All events', '/events'],
  ['Categories', '/categories'],
  ['My bookings', '/bookings'],
  ['My profile', '/profile'],
  ['About', '/about'],
  ['Help & FAQ', '/help'],
]

// Demo only: there is no mailing list behind it, and the confirmation says so.
function Newsletter() {
  const [done, setDone] = useState(false)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.currentTarget.reset()
        setDone(true)
      }}
    >
      <p className={headingClass}>Weekend picks by email</p>
      <div className="flex gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Email address</span>
          <input
            type="email"
            required
            placeholder="you@example.com"
            className="min-h-11 w-full rounded-lg border border-outline-variant bg-transparent px-3 text-sm focus:ring-2 focus:ring-vermilion/40 focus:outline-none"
          />
        </label>
        <Button type="submit" variant="primary">
          Subscribe
        </Button>
      </div>
      <p role="status" className="mt-2 min-h-4 text-xs text-muted">
        {done ? 'Thanks! This is a demo, so nothing was sent or saved.' : ''}
      </p>
    </form>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-outline-variant bg-surface">
      <div className="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.2fr_1.4fr]">
        <div>
          <Logo className="h-9" />
          <p className="mt-3 max-w-xs text-sm text-muted">Egypt event ticketing and admission. Exact seats, QR tickets, no service fees.</p>
        </div>
        <nav aria-label="Footer">
          <p className={headingClass}>Explore</p>
          <ul className="flex flex-col gap-2 pointer-coarse:gap-0">
            {explore.map(([label, to]) => (
              <li key={to}>
                <Link to={to} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Categories">
          <p className={headingClass}>Categories</p>
          <ul className="grid grid-cols-2 gap-2 pointer-coarse:gap-y-0">
            {categories.map(({ value }) => (
              <li key={value}>
                <Link to={categoryPath(value)} className={linkClass}>
                  {value}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Newsletter />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-outline-variant px-4 py-5 text-xs text-muted">
        <p>© {CURRENT_YEAR} Seatly</p>
        <Link to="/terms" className="tap hover:text-vermilion">
          Terms
        </Link>
        <Link to="/privacy" className="tap hover:text-vermilion">
          Privacy
        </Link>
      </div>
    </footer>
  )
}

export default SiteFooter
