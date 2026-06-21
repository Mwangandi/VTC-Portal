import { Navigate, useLocation } from 'react-router-dom'
import type { UserRole } from '../types'
import { useAuth } from './AuthContext'

interface Props {
  children: React.ReactNode
  /** If provided, user must have at least one of these roles */
  roles?: UserRole[]
}

export function ProtectedRoute({ children, roles }: Props) {
  const { isAuthenticated, hasRole, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="centered-spinner">
        <span className="spinner" />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/staff/login" state={{ from: location }} replace />
  }

  if (roles && !hasRole(...roles)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <>{children}</>
}
