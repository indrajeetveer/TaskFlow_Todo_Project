import { Navigate, Outlet, useLocation } from 'react-router-dom'
import LoadingState from '../components/common/LoadingState.jsx'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Guards the authenticated area of the app.
 *
 * This is a UX convenience only - it is NOT a security boundary. The backend
 * independently verifies the JWT on every protected request.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <LoadingState label="Checking your session..." />
  }

  if (!isAuthenticated) {
    // Remember where the user wanted to go so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
