import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { announcementsApi, type Announcement } from '../../api/announcements.api'
import './StudentDashboardPage.css'

const quickLinks = [
  {
    to: '/vtc-application',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 5v14M5 12h14" />
      </svg>
    ),
    label: 'Apply for Course',
    description: 'Submit a new course application',
    color: 'var(--accent)',
  },
  {
    to: '/student/applications',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
      </svg>
    ),
    label: 'Track Application',
    description: 'Check your applications and status',
    color: '#6366f1',
  },
  {
    to: '/programmes',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
    label: 'Browse Programmes',
    description: 'Explore available courses',
    color: '#0891b2',
  },
]

function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', maximumFractionDigits: 0 }).format(amount)
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })
}

const STAGES = ['Y1S1', 'Y1S2', 'Y2S1', 'Y2S2', 'Y3S1', 'Y3S2']

function AcademicStageBar({ stage }: { stage: string }) {
  const idx = STAGES.indexOf(stage)
  return (
    <div className="student-dashboard__stage-wrap">
      <span className="student-dashboard__stage-badge">{stage}</span>
      <div className="student-dashboard__stage-track">
        {STAGES.map((s, i) => (
          <div
            key={s}
            className={`student-dashboard__stage-dot${i <= idx ? ' student-dashboard__stage-dot--done' : ''}`}
            title={s}
          />
        ))}
      </div>
      <span className="student-dashboard__stage-hint">
        {idx >= 0 ? `Stage ${idx + 1} of ${STAGES.length}` : ''}
      </span>
    </div>
  )
}

export function StudentDashboardPage() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loadingAnn, setLoadingAnn] = useState(true)

  useEffect(() => {
    announcementsApi.listPublic()
      .then((list) => setAnnouncements(list.filter((a) => a.published).slice(0, 3)))
      .catch(() => {})
      .finally(() => setLoadingAnn(false))
  }, [])

  return (
    <StudentLayout>
      <div className="student-dashboard">

        {/* Welcome banner */}
        <div className="student-dashboard__banner">
          <div>
            <h1 className="student-dashboard__title">
              Welcome back, <span>{user?.full_name ?? 'Student'}</span>
            </h1>
            <p className="student-dashboard__subtitle">
              Taita Taveta County VTC — Student Portal
            </p>
          </div>
          <div className="student-dashboard__badge-wrap">
            <div className="student-dashboard__avatar">
              {(user?.full_name ?? 'S').charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Financial summary cards */}
        <div className="student-dashboard__fin-grid">
          <div className="student-dashboard__fin-card student-dashboard__fin-card--billed">
            <div className="student-dashboard__fin-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
              </svg>
            </div>
            <div className="student-dashboard__fin-body">
              <p className="student-dashboard__fin-label">Total Billed</p>
              <p className="student-dashboard__fin-value">{formatCurrency(0)}</p>
            </div>
          </div>

          <div className="student-dashboard__fin-card student-dashboard__fin-card--paid">
            <div className="student-dashboard__fin-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
            </div>
            <div className="student-dashboard__fin-body">
              <p className="student-dashboard__fin-label">Total Paid</p>
              <p className="student-dashboard__fin-value">{formatCurrency(0)}</p>
            </div>
          </div>

          <div className="student-dashboard__fin-card student-dashboard__fin-card--balance">
            <div className="student-dashboard__fin-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
            <div className="student-dashboard__fin-body">
              <p className="student-dashboard__fin-label">Balance</p>
              <p className="student-dashboard__fin-value">{formatCurrency(0)}</p>
            </div>
          </div>
        </div>

        {/* Enrollment info */}
        {(user?.vtc_center || user?.vtc_course || user?.academic_stage) && (
          <div className="student-dashboard__section">
            <h2 className="student-dashboard__section-title">Enrollment</h2>
            <div className="student-dashboard__enroll-card">
              {user.vtc_center && (
                <div className="student-dashboard__enroll-row">
                  <span className="student-dashboard__enroll-label">School / Centre</span>
                  <span className="student-dashboard__enroll-value">{user.vtc_center}</span>
                </div>
              )}
              {user.vtc_course && (
                <div className="student-dashboard__enroll-row">
                  <span className="student-dashboard__enroll-label">Course</span>
                  <span className="student-dashboard__enroll-value">{user.vtc_course}</span>
                </div>
              )}
              {user.academic_stage && (
                <div className="student-dashboard__enroll-row">
                  <span className="student-dashboard__enroll-label">Academic Stage</span>
                  <AcademicStageBar stage={user.academic_stage} />
                </div>
              )}
            </div>
          </div>
        )}
        <div className="student-dashboard__section">
          <h2 className="student-dashboard__section-title">Your Profile</h2>
          <div className="student-dashboard__profile-card">
            <dl className="student-dashboard__dl">
              <div>
                <dt>Full Name</dt>
                <dd>{user?.full_name ?? '—'}</dd>
              </div>
              {user?.admission_number && (
                <div>
                  <dt>Admission Number</dt>
                  <dd className="student-dashboard__adm">{user.admission_number}</dd>
                </div>
              )}
              <div>
                <dt>Email Address</dt>
                <dd>{user?.email ?? '—'}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{user?.roles?.[0] ?? 'Student'}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Quick links */}
        <div className="student-dashboard__section">
          <h2 className="student-dashboard__section-title">Quick Actions</h2>
          <div className="student-dashboard__quick-grid">
            {quickLinks.map((ql) => (
              <Link key={ql.to} to={ql.to} className="student-dashboard__quick-card">
                <div className="student-dashboard__quick-icon" style={{ color: ql.color, background: `${ql.color}18` }}>
                  {ql.icon}
                </div>
                <div>
                  <p className="student-dashboard__quick-label">{ql.label}</p>
                  <p className="student-dashboard__quick-desc">{ql.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent announcements */}
        <div className="student-dashboard__section">
          <div className="student-dashboard__section-header">
            <h2 className="student-dashboard__section-title">Recent Announcements</h2>
            <Link to="/student/announcements" className="student-dashboard__view-all">View all →</Link>
          </div>

          {loadingAnn ? (
            <p className="student-dashboard__loading">Loading…</p>
          ) : announcements.length === 0 ? (
            <p className="student-dashboard__empty">No announcements at this time.</p>
          ) : (
            <div className="student-dashboard__ann-list">
              {announcements.map((ann) => (
                <div key={ann.id} className="student-dashboard__ann-item">
                  <div className="student-dashboard__ann-meta">
                    <span className="student-dashboard__ann-author">{ann.author}</span>
                    <span className="student-dashboard__ann-date">{formatDate(ann.created_at)}</span>
                  </div>
                  <h3 className="student-dashboard__ann-title">{ann.title}</h3>
                  <p className="student-dashboard__ann-body">
                    {ann.body.replace(/<[^>]+>/g, '').slice(0, 180)}{ann.body.length > 180 ? '…' : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </StudentLayout>
  )
}
