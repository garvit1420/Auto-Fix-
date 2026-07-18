import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'

/** Guards a route subtree by auth state and, optionally, allowed roles. */
export default function ProtectedRoute({ roles }) {
  const { isAuthenticated, user } = useSelector((s) => s.auth)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (roles && !roles.includes(user?.role)) {
    return <Navigate to="/unauthorized" replace />
  }
  return <Outlet />
}
