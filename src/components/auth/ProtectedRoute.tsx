import { Navigate, Outlet } from 'react-router-dom'
import { useAuthUser } from '../../hooks/useAuthUser'
import PageLoader from '../common/PageLoader'

export default function ProtectedRoute() {
  const { user, loading } = useAuthUser()
  if (loading) return <PageLoader />
  if (!user) return <Navigate to='/login' replace />
  return <Outlet />
}
