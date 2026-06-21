import { useEffect, useState, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Layout } from '../../components/Layout/Layout'
import { applicationsApi } from '../../api/applications.api'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Modal } from '../../components/ui/Modal'
import { AppDetailBody } from '../../components/Application/ApplicationDetails'
import type { VTCApplication, ApplicationStatus } from '../../types'

const STATUSES: ApplicationStatus[] = ['New', 'Pending Approval', 'Accepted', 'Rejected']

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [app, setApp] = useState<VTCApplication | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Status update modal
  const [showStatusModal, setShowStatusModal] = useState(false)
  const [newStatus, setNewStatus] = useState<ApplicationStatus>('New')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const fetchApplication = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const data = await applicationsApi.get(id)
      setApp(data)
      setNewStatus(data.application_status ?? 'New')
    } catch {
      setError('Failed to load application details')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchApplication()
  }, [fetchApplication])

  const handleStatusSave = async () => {
    if (!app || !app.name) return
    setSaving(true)
    setSaveError('')
    try {
      await applicationsApi.updateStatus(app.name, newStatus)
      setShowStatusModal(false)
      fetchApplication()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setSaveError(msg ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const handlePrintAll = () => {
    window.print()
  }

  const fullName = app ? [app.first_name, app.middle_name, app.last_name].filter(Boolean).join(' ') : ''

  return (
    <Layout>
      <div style={{ marginBottom: '1.5rem' }}>
        <Link
          to="/staff/applications"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '.4rem',
            color: 'var(--text-muted)',
            textDecoration: 'none',
            fontSize: '.875rem'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Applications
        </Link>
      </div>

      {loading && <p style={{ color: 'var(--text-muted)' }}>Loading application details…</p>}
      {error && (
        <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
          <div className="alert alert-error" style={{ marginBottom: '1.5rem', display: 'inline-block' }}>{error}</div>
          <div>
            <Link to="/staff/applications" className="btn btn-primary">Go to Application List</Link>
          </div>
        </div>
      )}

      {app && !loading && !error && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'start',
              flexWrap: 'wrap',
              gap: '1rem',
              borderBottom: '1px solid var(--border)',
              paddingBottom: '1.5rem',
            }}
            className="no-print"
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem', marginBottom: '.35rem', flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: '1.75rem' }}>{fullName}</h1>
                <StatusBadge status={app.application_status ?? 'New'} />
              </div>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '.9rem' }}>
                Reference: {app.name}
              </p>
              <p style={{ margin: '.25rem 0 0', color: 'var(--text-muted)', fontSize: '.8rem' }}>
                Submitted: {app.creation ? new Date(app.creation).toLocaleString('en-KE') : '—'}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center' }}>
              <button
                className="btn btn-outline"
                onClick={handlePrintAll}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 6 2 18 2 18 9" />
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                  <rect x="6" y="14" width="12" height="8" />
                </svg>
                Print Application Form
              </button>
              <button
                className="btn btn-primary"
                onClick={() => setShowStatusModal(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Update Status
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <AppDetailBody app={app} />
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      {showStatusModal && app && (
        <Modal
          title={`Update Status — ${app.name}`}
          onClose={() => setShowStatusModal(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setShowStatusModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleStatusSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </>
          }
        >
          <p style={{ marginBottom: '.5rem', fontSize: '.875rem', color: 'var(--text-muted)' }}>
            Applicant: <strong style={{ color: 'var(--text)' }}>{fullName}</strong>
          </p>
          <div className="form-group">
            <label className="form-label">New Status</label>
            <select
              className="form-control"
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as ApplicationStatus)}
            >
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {saveError && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{saveError}</div>}
        </Modal>
      )}
    </Layout>
  )
}
