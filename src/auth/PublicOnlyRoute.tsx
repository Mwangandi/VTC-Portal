import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

interface Props {
  children: React.ReactNode
}

/**
 * Renders children only for unauthenticated visitors.
 * Authenticated staff are redirected to their dashboard.
 */
export function PublicOnlyRoute({ children }: Props) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="centered-spinner">
        <span className="spinner" />
      </div>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/staff/dashboard" replace />
  }

  return <>{children}</>
}
