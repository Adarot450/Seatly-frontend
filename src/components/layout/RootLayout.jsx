import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import seatlyLogo from '../../assets/seatly-logo-dark.png'
import { useAuth } from '../../hooks/useAuth.js'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

const CURRENT_YEAR = new Date().getFullYear()

const navLinks = [
  { label: 'Discover', to: { pathname: '/', hash: '#discover' } },
  { label: 'Categories', to: { pathname: '/', hash: '#categories' } },
]

const accountLinks = [{ label: 'My Bookings', to: { pathname: '/bookings' } }]

function isNavLinkActive({ pathname, hash }, location) {
  if (hash) return location.pathname === '/' && (location.hash || '#discover') === hash
  return location.pathname === pathname || location.pathname.startsWith(`${pathname}/`)
}

function SiteHeader() {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const links = isAuthenticated ? [...navLinks, ...accountLinks] : navLinks

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-white">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" aria-label="Seatly home" className="shrink-0 justify-self-start rounded focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:outline-none">
          <img src={seatlyLogo} alt="Seatly" className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map(({ label, to }) => {
            const isActive = isNavLinkActive(to, location)
            return (
              <Link
                key={label}
                to={to}
                aria-current={isActive ? 'page' : undefined}
                className={`border-b-2 py-1 text-sm font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${
                  isActive ? 'border-vermilion text-vermilion' : 'border-transparent text-muted hover:text-espresso'
                }`}
              >
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          {isAuthenticated ? (
            <>
              <span className="hidden text-sm text-muted sm:inline">Hi, {user.fullName}</span>
              <Button size="sm" to="/bookings" aria-label="My Bookings" className="md:hidden">
                <Icon name="confirmation_number" className="text-[18px]" />
              </Button>
              <Button size="sm" onClick={logout}>
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" to="/login" state={{ from: location.pathname + location.search }}>
                Sign In
              </Button>
              <Button size="sm" variant="primary" to="/register" state={{ from: location.pathname + location.search }}>
                Create Account
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-outline-variant bg-white py-8">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-4">
          <img src={seatlyLogo} alt="Seatly" className="h-8 w-auto" />
          <span className="text-xs tracking-[0.01em] text-muted">Egypt Event Ticketing &amp; Admission</span>
        </div>
        <p className="text-xs tracking-[0.01em] text-muted">© {CURRENT_YEAR} Seatly</p>
      </div>
    </footer>
  )
}

function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </div>
  )
}

export default RootLayout
