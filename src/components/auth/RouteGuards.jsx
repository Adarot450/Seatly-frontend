import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'

export function GuestOnly() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (isAuthenticated) return <Navigate to={location.state?.from ?? '/'} replace />
  return <Outlet />
}

export function RequireAuth() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

// Only clients can reserve seats and hold bookings, so client-only pages send admins to the admin area.
export function RedirectAdmin({ to, children }) {
  const { user } = useAuth()
  if (user?.role === 'Admin') return <Navigate to={to} replace />
  return children
}

export function RequireAdmin() {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (user?.role !== 'Admin') return <Navigate to="/" replace />
  return <Outlet />
}
