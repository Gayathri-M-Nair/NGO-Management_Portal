import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

/**
 * Wraps routes that only admins can access.
 * Authenticated non-admins are redirected to /dashboard.
 */
export default function AdminRoute() {
  const { currentUser, isAdmin, loading } = useAuth()

  if (loading) return <LoadingSpinner fullScreen />

  if (!currentUser) return <Navigate to="/login" replace />

  if (!isAdmin) return <Navigate to="/dashboard" replace />

  return <Outlet />
}
