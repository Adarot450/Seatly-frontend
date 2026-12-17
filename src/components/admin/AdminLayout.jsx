import { useState } from 'react'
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
const STORAGE_KEY = 'seatly:admin-sidebar-collapsed'

// Desktop only: remembers whether the admin shrank the sidebar to an icon rail.
function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === '1'
    } catch {
      return false
    }
  })
  const toggle = () =>
    setCollapsed((was) => {
      try {
        localStorage.setItem(STORAGE_KEY, was ? '0' : '1')
      } catch {}
      return !was
    })
  return [collapsed, toggle]
}

// On desktop the text slides away with the sidebar width; below that it is always shown.
function Label({ collapsed, children }) {
  return (
    <span
      className={`whitespace-nowrap lg:overflow-hidden lg:transition-[max-width,opacity] lg:duration-200 motion-reduce:lg:transition-none ${
        collapsed ? 'lg:max-w-0 lg:opacity-0' : 'lg:max-w-44 lg:opacity-100'
      }`}
    >
      {children}
    </span>
  )
}

function AdminNav({ collapsed }) {
  return (
    <nav aria-label="Admin" className="grid grid-cols-4 gap-1 lg:flex lg:flex-col">
      {adminLinks.map(({ label, to, icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            `flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-center text-xs sm:flex-row sm:gap-2.5 sm:px-3 sm:text-sm lg:py-2.5 font-semibold tracking-[0.01em] transition-colors duration-[120ms] ${
              collapsed ? 'lg:justify-center lg:gap-0 lg:px-0' : 'lg:justify-start'
            } ${focusRing} ${isActive ? 'bg-vermilion text-on-accent' : 'text-muted hover:bg-surface-container-low hover:text-espresso'}`
          }
        >
          <Icon name={icon} className="text-[20px]" />
          <Label collapsed={collapsed}>{label}</Label>
        </NavLink>
      ))}
    </nav>
  )
}

function AdminSidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth()
  const footerButton = `inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-muted transition-colors duration-[120ms] ${focusRing} ${
    collapsed ? 'justify-center gap-0 px-0' : 'gap-2'
  }`

  return (
    <aside
      className={`flex shrink-0 flex-col gap-4 border-b border-outline-variant bg-surface p-4 lg:sticky lg:top-0 lg:h-screen lg:justify-between lg:overflow-hidden lg:border-r lg:border-b-0 lg:transition-[width,padding] lg:duration-200 motion-reduce:lg:transition-none ${
        collapsed ? 'lg:w-[76px] lg:p-3' : 'lg:w-64 lg:p-6'
      }`}
    >
      <div className="flex flex-col gap-4 lg:gap-8">
        <div className={`flex items-start justify-between gap-3 ${collapsed ? 'lg:justify-center' : ''}`}>
          <Link
            to="/admin"
            aria-label="Seatly admin home"
            className={`flex flex-col gap-1 self-start rounded ${focusRing} ${collapsed ? 'lg:hidden' : ''}`}
          >
            <Logo className="h-8" />
            <span className="text-xs font-semibold tracking-[0.08em] text-vermilion uppercase">Admin Portal</span>
          </Link>
          <ThemeToggle />
        </div>
        <AdminNav collapsed={collapsed} />
      </div>

      <div className="hidden flex-col gap-2 lg:flex">
        <div className={`flex items-center gap-2 text-sm ${collapsed ? 'justify-center' : ''}`} title={collapsed ? user.fullName : undefined}>
          <Avatar name={user.fullName} />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-semibold">{user.fullName}</p>
              <p className="truncate text-xs text-muted">{user.email}</p>
            </div>
          )}
        </div>
        <Link
          to="/"
          title={collapsed ? 'Back to site' : undefined}
          className={`${footerButton} border border-outline-variant hover:text-espresso`}
        >
          <Icon name="arrow_back" className="text-[18px]" />
          {!collapsed && 'Back to site'}
        </Link>
        <button type="button" onClick={logout} title={collapsed ? 'Sign out' : undefined} className={`${footerButton} hover:text-error`}>
          <Icon name="logout" className="text-[18px]" />
          {!collapsed && 'Sign Out'}
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : undefined}
          className={`${footerButton} border-t border-outline-variant pt-2 hover:text-espresso`}
        >
          <Icon name={collapsed ? 'chevron_right' : 'chevron_left'} className="text-[20px]" />
          {!collapsed && 'Collapse'}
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
  const [collapsed, toggleCollapsed] = useSidebarCollapsed()
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar collapsed={collapsed} onToggle={toggleCollapsed} />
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
