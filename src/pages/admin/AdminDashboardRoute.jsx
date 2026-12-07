import { lazy, Suspense } from 'react'
import { DashboardSkeleton } from '../../components/admin/DashboardSkeleton.jsx'

// The dashboard carries the chart library, so it loads only when an admin opens it.
const AdminDashboardPage = lazy(() => import('./AdminDashboardPage.jsx'))

function AdminDashboardRoute() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <AdminDashboardPage />
    </Suspense>
  )
}

export default AdminDashboardRoute
