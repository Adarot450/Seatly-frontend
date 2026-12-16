import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'
import Logo from '../ui/Logo.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'

const adminLinks = [
  { label: 'Dashboard', to: '/admin', icon: 'dashboard', end: true },
  { label: 'Events', to: '/admin/events', icon: 'event' },
  { label: 'Bookings', to: '/admin/bookings', icon: 'receipt_long' },
  { label: 'Scan tickets', to: '/admin/scan', icon: 'qr_code_scanner' },
]

const focusRing = 'focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none'

function AdminNav() {
  return (
    <nav aria-label="Admin" className="grid grid-cols-4 gap-1 lg:flex lg:flex-col">
      {adminLinks.map(({ label, to, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-xs sm:flex-row sm:gap-2.5 sm:px-3 sm:text-sm lg:justify-start lg:py-2.5 font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${focusRing} ${
              isActive ? 'bg-vermilion text-on-accent' : 'text-muted hover:bg-surface-container-low hover:text-espresso'
            }`
          }
        >
          <Icon name={icon} className="text-[20px]" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function AdminSidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="flex shrink-0 flex-col gap-4 border-b border-outline-variant bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:justify-between lg:border-r lg:border-b-0 lg:p-6">
      <div className="flex flex-col gap-4 lg:gap-8">
        <div className="flex items-start justify-between gap-3">
          <Link to="/admin" aria-label="Seatly admin home" className={`flex flex-col gap-1 self-start rounded ${focusRing}`}>
            <Logo className="h-8" />
            <span className="text-xs font-semibold tracking-[0.08em] text-vermilion uppercase">Admin Portal</span>
          </Link>
          <ThemeToggle />
        </div>
        <AdminNav />
      </div>

      <div className="hidden flex-col gap-3 lg:flex">
        <div className="flex items-center gap-2 text-sm">
          <Avatar name={user.fullName} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.fullName}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
        </div>
        <Link
          to="/"
          className={`inline-flex items-center gap-2 rounded-lg border border-outline-variant px-3 py-2 text-sm font-semibold text-muted transition-colors duration-[120ms] hover:text-espresso ${focusRing}`}
        >
          <Icon name="arrow_back" className="text-[18px]" />
          Back to site
        </Link>
        <button
          type="button"
          onClick={logout}
          className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-muted transition-colors duration-[120ms] hover:text-error ${focusRing}`}
        >
          <Icon name="logout" className="text-[18px]" />
          Sign Out
        </button>
      </div>

      <Link to="/" className={`tap inline-flex items-center gap-2 self-start rounded text-sm font-semibold text-muted hover:text-espresso lg:hidden ${focusRing}`}>
        <Icon name="arrow_back" className="text-[18px]" />
        Back to site
      </Link>
    </aside>
  )
}

function AdminLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">
        <div key={pathname} className="mx-auto max-w-[1200px] motion-safe:animate-page-enter">
          <Outlet />
        </div>
      </main>
      <ScrollRestoration />
    </div>
  )
}

export default AdminLayout
