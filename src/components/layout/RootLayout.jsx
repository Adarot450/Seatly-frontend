import { useState } from 'react'
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { glideTo } from '../../lib/glideTo.js'
import CommandMenu from '../search/CommandMenu.jsx'
import Button from '../ui/Button.jsx'
import Logo from '../ui/Logo.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'
import AccountMenu from './AccountMenu.jsx'
import SiteFooter from './SiteFooter.jsx'

// Discovery only; account pages live in the avatar menu. `wide` links join the bar on large screens.
const navLinks = [
  { label: 'Discover', to: '/', end: true, icon: 'search' },
  { label: 'Categories', to: '/#categories', icon: 'festival' },
  { label: 'Events', to: '/events', icon: 'event' },
  { label: 'About', to: '/about', icon: 'info', wide: true },
  { label: 'Help', to: '/help', icon: 'verified_user', wide: true },
]

// Categories is a section of the home page, so it and Discover are told apart by the hash.
function isCurrent(to, { pathname, hash }) {
  if (to === '/') return pathname === '/' && hash !== '#categories'
  if (to === '/#categories') return pathname.startsWith('/categories') || (pathname === '/' && hash === '#categories')
  return pathname.startsWith(to)
}

function SiteHeader() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  // Two thresholds, so the height change itself can't flip it back and forth.
  const { scrollY } = useScroll()
  const [compact, setCompact] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => setCompact((was) => (was ? y > 12 : y > 80)))

  return (
    <header
      className={`sticky top-0 z-30 short:static border-b border-outline-variant backdrop-blur-xl transition-[background-color,box-shadow] duration-300 ${compact ? 'bg-surface/80 shadow-lg shadow-black/10' : 'bg-surface'}`}
    >
      <div
        className={`mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 transition-[height] duration-300 sm:gap-6 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr] ${compact ? 'h-14' : 'h-[72px]'}`}
      >
        <Link to="/" aria-label="Seatly home" className="shrink-0 justify-self-start rounded focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:outline-none">
          <Logo className={`transition-[height] duration-300 ${compact ? 'h-7' : 'h-8 sm:h-9'}`} />
        </Link>

        {/* layoutRoot: measure the underline inside the nav, so page scrolling can't drag it up or down. */}
        <motion.nav layoutRoot aria-label="Main" className="hidden items-center gap-8 md:flex">
          {navLinks.map(({ label, to, wide }) => {
            const isActive = isCurrent(to, location)
            return (
              <Link
                key={label}
                to={to}
                aria-current={isActive ? 'page' : undefined}
                // Within the home page, glide between its parts instead of jumping.
                preventScrollReset={location.pathname === '/' && (to === '/' || to === '/#categories')}
                onClick={to === '/' && location.pathname === '/' ? () => glideTo(0) : undefined}
                className={`${wide ? 'max-lg:hidden ' : ''}relative py-1.5 text-sm font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${
                  isActive
                    ? 'text-vermilion'
                    : 'text-muted after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-outline-variant hover:text-espresso hover:after:scale-x-100 motion-safe:after:transition-transform'
                }`}
              >
                {label}
                {isActive && <motion.span layoutId="nav-underline" transition={{ type: 'spring', stiffness: 380, damping: 32 }} className="absolute inset-x-0 bottom-0 h-0.5 bg-vermilion" />}
              </Link>
            )
          })}
        </motion.nav>

        <div className="flex shrink-0 items-center gap-1.5 justify-self-end sm:gap-2">
          <CommandMenu />
          <ThemeToggle />
          {!isAuthenticated && (
            <>
              <Button size="sm" className="bg-transparent! hover:bg-surface-container-low! max-[400px]:hidden" to="/login" state={{ from: location.pathname + location.search }}>
                Sign In
              </Button>
              <Button size="sm" variant="primary" className="max-sm:hidden" to="/register" state={{ from: location.pathname + location.search }}>
                Create Account
              </Button>
            </>
          )}
          <AccountMenu navLinks={navLinks} />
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
