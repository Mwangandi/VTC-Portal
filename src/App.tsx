import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth }              from './auth/AuthContext'
import { ProtectedRoute }      from './auth/ProtectedRoute'
import { StudentRoute }        from './auth/StudentRoute'
import { PublicLayout }        from './components/Layout/PublicLayout'
import { HomePage }            from './pages/public/HomePage'
import { AboutPage }           from './pages/public/AboutPage'
import { AdmissionsPage }      from './pages/public/AdmissionsPage'
import { ProgrammesPage }      from './pages/public/ProgrammesPage'
import { AnnouncementsPage }   from './pages/public/AnnouncementsPage'
import { VtcsPage }            from './pages/public/VtcsPage'
import { LoginPage }           from './pages/auth/LoginPage'
import { StudentLoginPage }    from './pages/auth/StudentLoginPage'
import { ApplyPage }           from './pages/public/ApplyPage'
import { TrackPage }           from './pages/public/TrackPage'
import { DashboardPage }             from './pages/admin/DashboardPage'
import { ApplicationsPage }          from './pages/admin/ApplicationsPage'
import { ApplicationDetailPage }     from './pages/admin/ApplicationDetailPage'
import { UsersPage }                 from './pages/admin/UsersPage'
import { StaffAnnouncementsPage }    from './pages/admin/StaffAnnouncementsPage'
import { UnauthorizedPage }    from './pages/UnauthorizedPage'
import { StudentDashboardPage }      from './pages/student/StudentDashboardPage'
import { StudentAcademicsPage }      from './pages/student/StudentAcademicsPage'
import { StudentAnnouncementsPage }  from './pages/student/StudentAnnouncementsPage'
import { StudentApplicationsPage }  from './pages/student/StudentApplicationsPage'
import { ChangePasswordPage }        from './pages/student/ChangePasswordPage'
import { StudentComingSoonPage }     from './pages/student/StudentComingSoonPage'
import { StudentAdmissionLetterPage } from './pages/student/StudentAdmissionLetterPage'
import { StudentFeeStructurePage }    from './pages/student/StudentFeeStructurePage'
import { StudentCourseUnitsPage }     from './pages/student/StudentCourseUnitsPage'
import { MarindaPage }                from './pages/admin/MarindaPage'

/** Wrap a page element with the public site layout */
function Public({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>
}

/** Redirect staff to dashboard; everyone else sees the home page */
function HomeRoute() {
  const { isAuthenticated, user, loading } = useAuth()
  if (loading) return null
  const userRoles = user?.roles ?? []
  if (isAuthenticated && !userRoles.includes('Student')) {
    return <Navigate to="/staff/dashboard" replace />
  }
  return <Public><HomePage /></Public>
}

export default function App() {
  return (
    <Routes>
      {/* ── Public site pages (wrapped in PublicLayout) ─── */}
      <Route path="/"             element={<HomeRoute />} />
      <Route path="/about"        element={<Public><AboutPage /></Public>} />
      <Route path="/admissions"   element={<Public><AdmissionsPage /></Public>} />
      <Route path="/programmes"   element={<Public><ProgrammesPage /></Public>} />
      <Route path="/announcements" element={<Public><AnnouncementsPage /></Public>} />
      <Route path="/vtcs"         element={<Public><VtcsPage /></Public>} />

      {/* ── Application form + tracking (public, with nav) ── */}
      <Route path="/vtc-application" element={<Public><ApplyPage /></Public>} />
      <Route path="/track"           element={<Public><TrackPage /></Public>} />

      {/* ── Auth pages (public, with nav) ── */}
      <Route path="/student/login" element={<Public><StudentLoginPage /></Public>} />
      <Route path="/staff/login"   element={<Public><LoginPage /></Public>} />
      <Route path="/login"         element={<Navigate to="/staff/login" replace />} />

      {/* ── Student portal (requires auth) ── */}
      <Route path="/student/dashboard" element={<StudentRoute><StudentDashboardPage /></StudentRoute>} />
      <Route path="/student/applications" element={<StudentRoute><StudentApplicationsPage /></StudentRoute>} />
      <Route path="/student/academics" element={<StudentRoute><StudentAcademicsPage /></StudentRoute>} />
      <Route path="/student/financials/pay-fee"     element={<StudentRoute><StudentComingSoonPage title="Pay Fee" description="Online fee payment will be available here." /></StudentRoute>} />
      <Route path="/student/financials/receipts"    element={<StudentRoute><StudentComingSoonPage title="Payment Receipts" description="Your payment history and receipts will appear here." /></StudentRoute>} />
      <Route path="/student/academics/course-units" element={<StudentRoute><StudentCourseUnitsPage /></StudentRoute>} />
      <Route path="/student/academics/register-units" element={<Navigate to="/student/academics/course-units" replace />} />
      <Route path="/student/downloads/admission-letter" element={<StudentRoute><StudentAdmissionLetterPage /></StudentRoute>} />
      <Route path="/student/downloads/fee-structure"   element={<StudentRoute><StudentFeeStructurePage /></StudentRoute>} />
      <Route path="/student/change-password" element={<StudentRoute><ChangePasswordPage /></StudentRoute>} />
      <Route path="/student/announcements"   element={<StudentRoute><StudentAnnouncementsPage /></StudentRoute>} />
      <Route
        path="/apply"
        element={
          <StudentRoute>
            <Public><ApplyPage /></Public>
          </StudentRoute>
        }
      />

      {/* ── Staff portal (uses separate staff layout, not PublicLayout) ── */}
      <Route
        path="/staff/dashboard"
        element={
          <ProtectedRoute roles={['System Manager', 'VTC Administrator', 'VTC Manager']}>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/applications"
        element={
          <ProtectedRoute roles={['System Manager', 'VTC Administrator', 'VTC Manager']}>
            <ApplicationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/applications/view/:id"
        element={
          <ProtectedRoute roles={['System Manager', 'VTC Administrator', 'VTC Manager']}>
            <ApplicationDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/users"
        element={
          <ProtectedRoute roles={['System Manager']}>
            <UsersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/staff/announcements"
        element={
          <ProtectedRoute roles={['System Manager', 'VTC Administrator', 'VTC Manager']}>
            <StaffAnnouncementsPage />
          </ProtectedRoute>
        }
      />

      {/* Legacy /admin/* redirects */}
      <Route path="/dashboard"           element={<Navigate to="/staff/dashboard"    replace />} />
      <Route path="/admin/applications"  element={<Navigate to="/staff/applications" replace />} />

      {/* ── Hidden Marinda operations config desk ── */}
      <Route path="/marinda" element={<MarindaPage />} />

      {/* ── Misc ──────────────────────────────────────────── */}
      <Route path="/unauthorized" element={<UnauthorizedPage />} />
      <Route path="*"             element={<Navigate to="/" replace />} />
    </Routes>
  )
}

