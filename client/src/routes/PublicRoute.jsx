import { Navigate, Outlet, useLocation } from 'react-router-dom'
import LoadingState from '../components/common/LoadingState.jsx'
import { useAuth } from '../hooks/useAuth.js'

/**
 * Guards the public authentication routes (Login / Register).
 *
 * An already-authenticated user should not see the sign-in forms, so they are
 * sent on to the page they originally came from - or the dashboard. We wait
 * for the session to resolve first so a stored token does not flash the form.
 */
export default function PublicRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <LoadingState label="Checking your session..." />
  }

  if (isAuthenticated) {
    const from = location.state?.from
    const target = from
      ? `${from.pathname}${from.search ?? ''}`
      : '/dashboard'

    return <Navigate to={target} replace />
  }

  return <Outlet />
}
