import { Outlet } from 'react-router'

function RootLayout() {
  return (
    <main className="min-h-screen">
      <Outlet />
    </main>
  )
}

export default RootLayout
