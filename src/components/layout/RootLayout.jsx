import { Link, NavLink, Outlet, useLocation } from 'react-router'
import seatlyLogo from '../../assets/seatly-logo-dark.png'
import { useAuth } from '../../hooks/useAuth.js'

const CURRENT_YEAR = new Date().getFullYear()

const navLinks = [
  { label: 'Discover', hash: '#discover' },
  { label: 'Categories', hash: '#categories' },
]

const outlineButton =
  'inline-flex min-h-10 items-center justify-center rounded-lg border border-outline-variant bg-white px-4 text-sm font-semibold tracking-[0.01em] text-espresso transition-colors duration-[120ms] ease-out hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none'

const primaryButton =
  'inline-flex min-h-10 items-center justify-center rounded-lg bg-vermilion px-4 text-sm font-semibold tracking-[0.01em] text-white transition-colors duration-[120ms] ease-out hover:bg-brand-red focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:ring-offset-2 focus-visible:outline-none'

function SiteHeader() {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const activeHash = location.pathname === '/' ? location.hash || '#discover' : null

  return (
    <header className="sticky top-0 z-30 border-b border-outline-variant bg-white">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-6 px-4 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" aria-label="Seatly home" className="shrink-0 justify-self-start rounded focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:outline-none">
          <img src={seatlyLogo} alt="Seatly" className="h-8 w-auto sm:h-9" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {navLinks.map(({ label, hash }) => {
            const isActive = activeHash === hash
            return (
              <NavLink
                key={hash}
                to={{ pathname: '/', hash }}
                aria-current={isActive ? 'page' : undefined}
                className={`border-b-2 py-1 text-sm font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${
                  isActive ? 'border-vermilion text-vermilion' : 'border-transparent text-muted hover:text-espresso'
                }`}
              >
                {label}
              </NavLink>
            )
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2 justify-self-end">
          {isAuthenticated ? (
            <>
              <span className="hidden text-sm text-muted sm:inline">Hi, {user.fullName}</span>
              <button type="button" onClick={logout} className={outlineButton}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" state={{ from: location.pathname + location.search }} className={outlineButton}>
                Sign In
              </Link>
              <Link to="/register" state={{ from: location.pathname + location.search }} className={primaryButton}>
                Create Account
              </Link>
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
    </div>
  )
}

export default RootLayout
