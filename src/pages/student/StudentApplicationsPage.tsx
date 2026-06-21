import { useEffect, useState } from 'react'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { applicationsApi } from '../../api/applications.api'
import type { VTCApplication } from '../../types'
import { motion } from 'motion/react'
import './StudentApplicationsPage.css'

export function StudentApplicationsPage() {
  const [apps, setApps] = useState<VTCApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Add custom method to applicationsApi if needed, or call using a wrapper. 
    // Since we created applications/student/me, let's ensure it is defined.
    // If not, we can call it on the client Axios wrapper directly inside applicationsApi or here!
    const fetchApps = async () => {
      try {
        setLoading(true)
        // Let's call our newly created custom endpoint listOwn()
        const data = await (applicationsApi as any).listOwn()
        setApps(data || [])
      } catch (err: any) {
        setError('Failed to fetch your applications list. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchApps()
  }, [])

  const getStatusStyle = (status?: string) => {
    switch (status) {
      case 'Accepted':
        return { bg: '#def7ec', text: '#03543f', dot: '#0e9f6e' }
      case 'Rejected':
        return { bg: '#fde8e8', text: '#9b1c1c', dot: '#f05252' }
      case 'Pending Approval':
        return { bg: '#fef3c7', text: '#92400e', dot: '#f59e0b' }
      default:
        return { bg: '#eef2f6', text: '#475569', dot: '#94a3b8' }
    }
  }

  return (
    <StudentLayout>
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="apps-page"
      >
        <div className="apps-header">
          <h1 className="apps-title">My Course Applications</h1>
          <p className="apps-subtitle">
            List of all course applications submitted with Taita Taveta VTC and their current processing status.
          </p>
        </div>

        {loading ? (
          <div className="apps-state-card">
            <div className="apps-spinner" />
            <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Loading applications...</span>
          </div>
        ) : error ? (
          <div className="alert alert-error">{error}</div>
        ) : apps.length === 0 ? (
          <div className="apps-state-card">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="apps-empty-icon">
              <path d="M12 2A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2Zm1 15h-2v-6h2Zm0-8h-2V7h2Z" />
            </svg>
            <div>
              <p className="apps-empty-title">No Applications Found</p>
              <p className="apps-empty-desc">
                You have not submitted any course applications under this student account email yet.
              </p>
            </div>
          </div>
        ) : (
          <div className="apps-list">
            {apps.map((app, index) => {
              const statusColors = getStatusStyle(app.application_status)
              return (
                <motion.div
                  key={app.name || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05, duration: 0.2 }}
                  className="apps-card"
                >
                  <div className="apps-card__header">
                    <div>
                      <div className="apps-card__meta-wrap">
                        <span className="apps-card__id">
                          {app.name}
                        </span>
                        <span className="apps-card__divider">•</span>
                        <span className="apps-card__date">
                          Submitted {app.creation ? new Date(app.creation).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : 'recently'}
                        </span>
                      </div>
                      <p className="apps-card__course-name">
                        {app.vtc_course || 'Integrated Technical Course'}
                      </p>
                    </div>

                    <div 
                      className="apps-status-badge"
                      style={{
                        backgroundColor: statusColors.bg,
                        color: statusColors.text,
                      }}
                    >
                      <span className="apps-status-dot" style={{ backgroundColor: statusColors.dot }} />
                      {app.application_status || 'New'}
                    </div>
                  </div>

                  <div className="apps-details-grid">
                    <div className="apps-detail-col">
                      <span className="apps-detail-dt">
                        VTC Center
                      </span>
                      <span className="apps-detail-dd">
                        {app.vtc_center || 'Taita Taveta VTC Center'}
                      </span>
                    </div>

                    <div className="apps-detail-col">
                      <span className="apps-detail-dt">
                        Intake Cycle
                      </span>
                      <span className="apps-detail-dd">
                        {app.intake || 'Current Intake'}
                      </span>
                    </div>

                    <div className="apps-detail-col">
                      <span className="apps-detail-dt">
                        Primary Phone
                      </span>
                      <span className="apps-detail-dd">
                        {app.phone_number || '-'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </motion.div>
    </StudentLayout>
  )
}
