import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

interface Props {
  children: React.ReactNode
}

/**
 * Protects routes that require a logged-in Student.
 * - Unauthenticated users → /student/login
 * - Authenticated non-students (staff) → /staff/dashboard
 */
export function StudentRoute({ children }: Props) {
  const { isAuthenticated, user, loading } = useAuth()
  const location = useLocation()

  if (loading) return null

  if (!isAuthenticated) {
    return <Navigate to="/student/login" state={{ from: location }} replace />
  }

  if (!user?.roles.includes('Student')) {
    // Staff accidentally hit a student route — send them to their dashboard
    return <Navigate to="/staff/dashboard" replace />
  }

  if (user?.must_change_password && location.pathname !== '/student/change-password') {
    return <Navigate to="/student/change-password" replace />
  }

  return <>{children}</>
}
