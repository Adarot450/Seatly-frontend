import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import seatlyLogo from '../../assets/seatly-logo-dark.png'
import { useAuth } from '../../hooks/useAuth.js'
import Avatar from '../ui/Avatar.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'

const CURRENT_YEAR = new Date().getFullYear()

const navLinks = [
  { label: 'Discover', to: '/', end: true },
  { label: 'Categories', to: '/categories' },
]

const accountLinks = [{ label: 'My Bookings', to: '/bookings' }]

const adminLinks = [{ label: 'Admin', to: '/admin' }]

function SiteHeader() {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'Admin'
  const links = isAuthenticated ? [...navLinks, ...(isAdmin ? adminLinks : accountLinks)] : navLinks

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-white">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" aria-label="Seatly home" className="shrink-0 justify-self-start rounded focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:outline-none">
          <img src={seatlyLogo} alt="Seatly" className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map(({ label, to, end }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `border-b-2 py-1 text-sm font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${
                  isActive ? 'border-vermilion text-vermilion' : 'border-transparent text-muted hover:text-espresso'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          {isAuthenticated ? (
            <>
              <NavLink
                to="/profile"
                aria-label="My Profile"
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-full border-2 p-0.5 text-sm font-semibold transition-colors duration-[120ms] focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none sm:pr-3 ${
                    isActive ? 'border-vermilion text-vermilion' : 'border-outline-variant text-espresso hover:border-vermilion'
                  }`
                }
              >
                <Avatar name={user.fullName} />
                <span className="hidden max-w-[160px] truncate sm:inline">{user.fullName}</span>
              </NavLink>
              <Button size="sm" to={isAdmin ? '/admin' : '/bookings'} aria-label={isAdmin ? 'Admin' : 'My Bookings'} className="md:hidden">
                <Icon name={isAdmin ? 'dashboard' : 'confirmation_number'} className="text-[18px]" />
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
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      {/* Keyed by path, so each new page rises in; filter and seat changes in the query string don't replay it. */}
      <main key={pathname} className="flex-1 motion-safe:animate-page-enter">
        <Outlet />
      </main>
      <SiteFooter />
      <ScrollRestoration />
    </div>
  )
}

export default RootLayout
