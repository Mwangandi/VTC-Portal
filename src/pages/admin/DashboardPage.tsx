import { useEffect, useState } from 'react'
import { Layout } from '../../components/Layout/Layout'
import { useAuth } from '../../auth/AuthContext'
import { applicationsApi } from '../../api/applications.api'
import type { VTCApplication, ApplicationStatus } from '../../types'
import {
  Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import './DashboardPage.css'

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  'New':             '#1a5276',
  'Pending Approval':'#7d6608',
  'Accepted':        '#1e6b3d',
  'Rejected':        '#922b21',
}

export function DashboardPage() {
  const { user } = useAuth()
  const [apps, setApps]       = useState<VTCApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  useEffect(() => {
    applicationsApi.adminList({ page: 1 })
      .then((appsRes) => setApps(appsRes.data))
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false))
  }, [])

  const counts = {
    total:    apps.length,
    new:      apps.filter((a) => a.application_status === 'New').length,
    review:   apps.filter((a) => a.application_status === 'Pending Approval').length,
    approved: apps.filter((a) => a.application_status === 'Accepted').length,
    rejected: apps.filter((a) => a.application_status === 'Rejected').length,
  }

  const allPieData: { name: ApplicationStatus; value: number }[] = [
    { name: 'New',             value: counts.new      },
    { name: 'Pending Approval',value: counts.review   },
    { name: 'Accepted',        value: counts.approved },
    { name: 'Rejected',        value: counts.rejected },
  ]
  const pieData = allPieData.filter((d) => d.value > 0)

  return (
    <Layout>
      <div className="staff-dashboard">

        {/* Welcome banner */}
        <div className="staff-dashboard__banner">
          <div>
            <h1 className="staff-dashboard__title">
              Welcome, <span>{user?.full_name ?? 'Staff'}</span>
            </h1>
            <p className="staff-dashboard__subtitle">
              Taita Taveta County VTC — Staff Portal
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div className="staff-dashboard__avatar">
              {(user?.full_name ?? 'S').charAt(0).toUpperCase()}
            </div>
          </div>
        </div>



        {loading && <p style={{ color: 'var(--text-muted)' }}>Loading…</p>}
        {error   && <div className="alert alert-error">{error}</div>}

        {!loading && !error && (
          <>
            {/* Stat cards */}
            <div className="staff-dashboard__stats">

              <div className="staff-dashboard__stat staff-dashboard__stat--total">
                <div className="staff-dashboard__stat-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                  </svg>
                </div>
                <div className="staff-dashboard__stat-body">
                  <p className="staff-dashboard__stat-label">Total Applications</p>
                  <p className="staff-dashboard__stat-value">{counts.total}</p>
                </div>
              </div>

              <div className="staff-dashboard__stat staff-dashboard__stat--approved">
                <div className="staff-dashboard__stat-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                </div>
                <div className="staff-dashboard__stat-body">
                  <p className="staff-dashboard__stat-label">Approved</p>
                  <p className="staff-dashboard__stat-value">{counts.approved}</p>
                </div>
              </div>

              <div className="staff-dashboard__stat staff-dashboard__stat--review">
                <div className="staff-dashboard__stat-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                </div>
                <div className="staff-dashboard__stat-body">
                  <p className="staff-dashboard__stat-label">Under Review</p>
                  <p className="staff-dashboard__stat-value">{counts.review}</p>
                </div>
              </div>

              <div className="staff-dashboard__stat staff-dashboard__stat--rejected">
                <div className="staff-dashboard__stat-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
                  </svg>
                </div>
                <div className="staff-dashboard__stat-body">
                  <p className="staff-dashboard__stat-label">Rejected</p>
                  <p className="staff-dashboard__stat-value">{counts.rejected}</p>
                </div>
              </div>

              <div className="staff-dashboard__stat staff-dashboard__stat--new">
                <div className="staff-dashboard__stat-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
                  </svg>
                </div>
                <div className="staff-dashboard__stat-body">
                  <p className="staff-dashboard__stat-label">New / Pending</p>
                  <p className="staff-dashboard__stat-value">{counts.new}</p>
                </div>
              </div>

            </div>

            {/* Applications by status chart */}
            <div className="staff-dashboard__section">
              <h2 className="staff-dashboard__section-title">Applications by Status</h2>
              <div className="staff-dashboard__card">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="45%" outerRadius={85} label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}>
                      {pieData.map((entry) => (
                        <Cell key={entry.name} fill={STATUS_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}

      </div>
    </Layout>
  )
}
