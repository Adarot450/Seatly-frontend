import { useState } from 'react'
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import CommandMenu from '../search/CommandMenu.jsx'
import Avatar from '../ui/Avatar.jsx'
import Button from '../ui/Button.jsx'
import Icon from '../ui/Icon.jsx'
import Logo from '../ui/Logo.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'
import SiteFooter from './SiteFooter.jsx'

const navLinks = [
  { label: 'Discover', to: '/', end: true },
  { label: 'Categories', to: '/categories' },
]

// Shown on wide screens only; phones and tablets reach them from the footer.
const infoLinks = [
  { label: 'About', to: '/about', wide: true },
  { label: 'Help', to: '/help', wide: true },
]

const accountLinks = [{ label: 'My Bookings', to: '/bookings' }]

const adminLinks = [{ label: 'Admin', to: '/admin' }]

function SiteHeader() {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'Admin'
  const own = isAuthenticated ? (isAdmin ? adminLinks : accountLinks) : []
  const links = [...navLinks, ...own, ...infoLinks]

  // Two thresholds, so the height change itself can't flip it back and forth.
  const { scrollY } = useScroll()
  const [compact, setCompact] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setCompact((was) => (was ? y > 12 : y > 80)))

  return (
    <header
      className={`sticky top-0 z-30 border-b border-outline-variant backdrop-blur-xl transition-[background-color,box-shadow] duration-300 ${compact ? 'bg-surface/80 shadow-lg shadow-black/10' : 'bg-surface'}`}
    >
      <div
        className={`mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 transition-[height] duration-300 sm:gap-6 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] ${compact ? 'h-14' : 'h-[72px]'}`}
      >
        <Link to="/" aria-label="Seatly home" className="shrink-0 justify-self-start rounded focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:outline-none">
          <Logo className={`transition-[height] duration-300 ${compact ? 'h-7' : 'h-8 sm:h-9'}`} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map(({ label, to, end, wide }) => (
            <NavLink
              key={label}
              to={to}
              end={end}
              className={({ isActive }) =>
                `${wide ? 'max-lg:hidden ' : ''}relative py-1.5 text-sm font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${
                  isActive ? 'text-vermilion' : 'text-muted hover:text-espresso'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && <motion.span layoutId="nav-underline" className="absolute inset-x-0 bottom-0 h-0.5 bg-vermilion" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 justify-self-end sm:gap-2">
          <CommandMenu />
          <ThemeToggle />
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
              {/* Phones sign out from the profile page; the header has no room for it. */}
              <Button size="sm" onClick={logout} className="max-sm:hidden">
                Sign Out
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" to="/login" state={{ from: location.pathname + location.search }}>
                Sign In
              </Button>
              <Button size="sm" variant="primary" className="max-sm:hidden" to="/register" state={{ from: location.pathname + location.search }}>
                Create Account
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function RootLayout() {
  const { pathname } = useLocation()
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        {/* Keyed by path, so each new page rises in; filter and seat changes in the query string don't replay it. */}
        <main key={pathname} className="flex-1 motion-safe:animate-page-enter">
          <Outlet />
        </main>
        <SiteFooter />
        <ScrollRestoration />
      </div>
    </MotionConfig>
  )
}

export default RootLayout
