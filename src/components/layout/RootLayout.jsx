import { Link, Outlet } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'

function RootLayout() {
  const { isAuthenticated, user, logout } = useAuth()

  return (
    <>
      <header className="flex items-center justify-between border-b border-outline-variant px-6 py-4 lg:px-12">
        <Link to="/" className="font-headline text-2xl font-bold text-vermilion">
          Seatly
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold">
          {isAuthenticated ? (
            <>
              <span className="text-muted">Hi, {user.fullName}</span>
              <button type="button" onClick={logout} className="text-vermilion hover:underline">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-espresso hover:text-vermilion">
                Sign in
              </Link>
              <Link to="/register" className="rounded-lg bg-vermilion px-4 py-2 text-white hover:bg-brand-red">
                Create account
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className="min-h-screen">
        <Outlet />
      </main>
    </>
  )
}

export default RootLayout
