import * as Menu from '@radix-ui/react-dropdown-menu'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'

const item =
  'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold outline-none pointer-coarse:py-3 data-[highlighted]:bg-surface-container data-[highlighted]:text-vermilion'
const separator = 'my-1 h-px bg-outline-variant'

function LinkItem({ to, icon, state, className = '', children }) {
  const { pathname } = useLocation()
  return (
    <Menu.Item asChild>
      <Link to={to} state={state} aria-current={pathname === to ? 'page' : undefined} className={`${item} aria-[current=page]:text-vermilion ${className}`}>
        <Icon name={icon} className="text-[18px]" />
        {children}
      </Link>
    </Menu.Item>
  )
}

// Signed in, the avatar opens the account menu. Guests only get a menu on phones, where the nav is hidden.
function AccountMenu({ navLinks }) {
  const { isAuthenticated, user, logout } = useAuth()
  const location = useLocation()
  const isAdmin = user?.role === 'Admin'
  const from = { from: location.pathname + location.search }

  return (
    <Menu.Root modal={false}>
      <Menu.Trigger
        aria-label={isAuthenticated ? 'Account menu' : 'Menu'}
        className={`group inline-flex min-h-10 pointer-coarse:min-h-11 cursor-pointer items-center gap-2 rounded-full border border-outline-variant text-sm font-semibold transition-colors hover:bg-surface-container-low focus-visible:ring-2 focus-visible:ring-vermilion/40 focus-visible:outline-none data-[state=open]:border-vermilion ${isAuthenticated ? 'p-0.5 pointer-coarse:min-w-11 pointer-coarse:justify-center sm:pr-2' : 'size-10 justify-center pointer-coarse:size-11 md:hidden'}`}
      >
        {isAuthenticated ? (
          <>
            <Avatar name={user.fullName} />
            <span className="hidden max-w-[160px] truncate sm:inline">{user.fullName}</span>
            <Icon name="expand_more" className="text-[18px] max-sm:hidden motion-safe:transition-transform motion-safe:group-data-[state=open]:rotate-180" />
          </>
        ) : (
          <Icon name="menu" className="text-[22px]" />
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-60 origin-top-right rounded-xl border border-outline-variant bg-surface p-1.5 text-espresso shadow-2xl shadow-black/20 motion-safe:data-[state=open]:animate-menu-in"
        >
          {isAuthenticated && (
            <>
              <Menu.Label className="px-3 py-2">
                <span className="block truncate text-sm font-semibold">{user.fullName}</span>
                <span className="block truncate text-xs text-muted">{user.email}</span>
              </Menu.Label>
              <Menu.Separator className={separator} />
              {isAdmin ? (
                <LinkItem to="/admin" icon="dashboard">
                  Admin dashboard
                </LinkItem>
              ) : (
                <LinkItem to="/bookings" icon="confirmation_number">
                  My Bookings
                </LinkItem>
              )}
              <LinkItem to="/profile" icon="person">
                Profile
              </LinkItem>
            </>
          )}
          <div className="md:hidden">
            {isAuthenticated && <Menu.Separator className={separator} />}
            {navLinks.map(({ label, to, icon }) => (
              <LinkItem key={to} to={to} icon={icon}>
                {label}
              </LinkItem>
            ))}
          </div>
          {/* Tablets show the main links in the bar but not these two. */}
          <div className="max-md:hidden lg:hidden">
            {navLinks
              .filter((link) => link.wide)
              .map(({ label, to, icon }) => (
                <LinkItem key={to} to={to} icon={icon}>
                  {label}
                </LinkItem>
              ))}
          </div>
          <Menu.Separator className={`${separator} ${isAuthenticated ? '' : 'md:hidden'}`} />
          {isAuthenticated ? (
            <Menu.Item onSelect={logout} className={item}>
              <Icon name="logout" className="text-[18px]" />
              Sign out
            </Menu.Item>
          ) : (
            <>
              <LinkItem to="/login" state={from} icon="person">
                Sign In
              </LinkItem>
              <LinkItem to="/register" state={from} icon="add">
                Create Account
              </LinkItem>
            </>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

export default AccountMenu
