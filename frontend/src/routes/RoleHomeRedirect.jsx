import { useSelector } from 'react-redux'
import { Navigate } from 'react-router-dom'
import { ROLE_HOME_ROUTE } from '../constants/roles'

/** Sends "/" to the signed-in user's role home, or to /login when signed out. */
export default function RoleHomeRedirect() {
  const { isAuthenticated, user } = useSelector((s) => s.auth)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={ROLE_HOME_ROUTE[user?.role] ?? '/login'} replace />
}
