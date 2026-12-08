import { useState } from 'react'
import { MotionConfig, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import CommandMenu from '../search/CommandMenu.jsx'
import Button from '../ui/Button.jsx'
import Logo from '../ui/Logo.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'
import AccountMenu from './AccountMenu.jsx'
import SiteFooter from './SiteFooter.jsx'

// Discovery only; account pages live in the avatar menu.
const navLinks = [
  { label: 'Events', to: '/events', icon: 'event' },
  { label: 'Categories', to: '/categories', icon: 'festival' },
  { label: 'This weekend', to: '/#weekend', icon: 'calendar_month' },
  { label: 'About', to: '/about', icon: 'info' },
]

// The highlight sits on the current page and slides to whatever the pointer or keyboard is on.
function MainNav() {
  const { pathname, hash } = useLocation()
  const [hovered, setHovered] = useState(null)
  const isActive = (to) => (to === '/#weekend' ? pathname === '/' && hash === '#weekend' : pathname.startsWith(to))
  const highlighted = hovered ?? navLinks.find((link) => isActive(link.to))?.to

  return (
    <motion.nav layoutRoot aria-label="Main" onPointerLeave={() => setHovered(null)} className="hidden items-center gap-1 lg:flex">
      {navLinks.map(({ label, to }) => (
        <Link
          key={to}
          to={to}
          aria-current={isActive(to) ? 'page' : undefined}
          onPointerEnter={() => setHovered(to)}
          onFocus={() => setHovered(to)}
          onBlur={() => setHovered(null)}
          className={`relative isolate rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none ${isActive(to) ? 'text-vermilion' : 'text-muted hover:text-espresso'}`}
        >
          {highlighted === to && (
            <motion.span
              layoutId="nav-pill"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              className="absolute inset-0 -z-10 rounded-full bg-surface-container"
            />
          )}
          {label}
        </Link>
      ))}
    </motion.nav>
  )
}

// A floating glass bar. At the top of the home page it is see-through and takes the dark palette to sit on the hero.
function SiteHeader() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24)
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24))
  const overHero = location.pathname === '/' && !scrolled

  return (
    <header data-theme={overHero ? 'dark' : undefined} className="sticky top-0 z-30 flex h-[72px] items-center px-3 text-espresso sm:px-4">
      <div
        className={`mx-auto flex w-full max-w-[1280px] items-center justify-between gap-3 rounded-full border pr-2 pl-4 backdrop-blur-xl transition-[height,background-color,border-color,box-shadow] duration-300 sm:pl-5 lg:grid lg:grid-cols-[1fr_auto_1fr] ${scrolled ? 'h-13' : 'h-15'} ${overHero ? 'border-white/15 bg-white/5' : 'border-outline-variant bg-surface/80 shadow-lg shadow-black/10'}`}
      >
        <Link to="/" aria-label="Seatly home" className="shrink-0 justify-self-start rounded focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:outline-none">
          <Logo className="h-7 sm:h-8" />
        </Link>

        <MainNav />

        <div className="flex shrink-0 items-center gap-1.5 justify-self-end sm:gap-2">
          <CommandMenu />
          <ThemeToggle className="max-sm:hidden" />
          {!isAuthenticated && (
            <>
              <Link
                to="/login"
                state={{ from: location.pathname + location.search }}
                className="rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap hover:text-vermilion focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none max-sm:hidden"
              >
                Sign In
              </Link>
              <Button size="sm" variant="primary" className="rounded-full! max-sm:hidden" to="/register" state={{ from: location.pathname + location.search }}>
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
        {/* The home hero runs up behind the see-through header. */}
        <main key={pathname} className={`flex-1 motion-safe:animate-page-enter ${pathname === '/' ? '-mt-[72px]' : ''}`}>
          <Outlet />
        </main>
        <SiteFooter />
        <ScrollRestoration />
      </div>
    </MotionConfig>
  )
}

export default RootLayout
