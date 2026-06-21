import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Layout } from '../../components/Layout/Layout'
import { applicationsApi } from '../../api/applications.api'
import { vtcApi } from '../../api/vtc.api'
import { StatusBadge } from '../../components/ui/StatusBadge'
import { Modal } from '../../components/ui/Modal'
import { AppDetailBody } from '../../components/Application/ApplicationDetails'
import type { VTCApplication, ApplicationStatus, VTC } from '../../types'

const STATUSES: ApplicationStatus[] = ['New', 'Pending Approval', 'Accepted', 'Rejected']
const PAGE_SIZE = 20

export function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get('status') || ''

  const [apps, setApps]         = useState<VTCApplication[]>([])
  const [total, setTotal]       = useState(0)
  const [page, setPage]         = useState(1)
  const [vtcs, setVtcs]         = useState<VTC[]>([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')

  // Filters
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | ''>((statusParam as ApplicationStatus) || '')
  const [filterVtcCenter, setFilterVtcCenter] = useState('')

  useEffect(() => {
    if (statusParam) {
      setFilterStatus(statusParam as ApplicationStatus)
    } else {
      setFilterStatus('')
    }
    setPage(1)
  }, [statusParam])

  // Status update modal
  const [selected, setSelected]   = useState<VTCApplication | null>(null)
  const [newStatus, setNewStatus] = useState<ApplicationStatus>('New')
  const [saving, setSaving]       = useState(false)
  const [saveError, setSaveError] = useState('')

  // Detail view modal
  const [viewingApp, setViewingApp] = useState<VTCApplication | null>(null)

  const loadApps = useCallback(() => {
    setLoading(true)
    setError('')
    applicationsApi.adminList({
      page,
      status: filterStatus || undefined,
      vtc_center: filterVtcCenter || undefined,
    })
      .then((res) => { setApps(res.data); setTotal(res.total) })
      .catch(() => setError('Failed to load applications'))
      .finally(() => setLoading(false))
  }, [page, filterStatus, filterVtcCenter])

  useEffect(() => { vtcApi.list().then(setVtcs) }, [])
  useEffect(() => { loadApps() }, [loadApps])

  const openModal = (app: VTCApplication) => {
    setSelected(app)
    setNewStatus(app.application_status ?? 'New')
    setSaveError('')
  }

  const handleSave = async () => {
    if (!selected) return
    setSaving(true)
    setSaveError('')
    try {
      await applicationsApi.updateStatus(selected.name!, newStatus)
      setSelected(null)
      loadApps()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setSaveError(msg ?? 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))

  return (
    <Layout>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Applications</h1>
          <span style={{ color: 'var(--text-muted)', fontSize: '.875rem' }}>{total} total</span>
        </div>
      </div>



      {/* Filters */}
      <div style={{ display: 'flex', gap: '.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <select
          className="form-control"
          style={{ width: 180 }}
          value={filterStatus}
          onChange={(e) => {
            const val = e.target.value;
            if (val) {
              setSearchParams({ status: val });
            } else {
              setSearchParams({});
            }
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select
          className="form-control"
          style={{ width: 240 }}
          value={filterVtcCenter}
          onChange={(e) => { setFilterVtcCenter(e.target.value); setPage(1) }}
        >
          <option value="">All VTCs</option>
          {vtcs.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
        </select>
        <button className="btn btn-outline" onClick={() => { setSearchParams({}); setFilterVtcCenter(''); setPage(1) }}>
          Reset
        </button>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading && <p style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading…</p>}
        {error   && <div className="alert alert-error" style={{ margin: '1rem' }}>{error}</div>}

        {!loading && !error && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>VTC</th>
                  <th>Course</th>
                  <th>Intake</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {apps.length === 0 && (
                  <tr><td colSpan={9} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No applications found</td></tr>
                )}
                {apps.map((a) => (
                  <tr key={a.name}>
                    <td style={{ fontFamily: 'monospace', fontSize: '.8rem' }}>{a.name}</td>
                    <td>{[a.first_name, a.middle_name, a.last_name].filter(Boolean).join(' ')}</td>
                    <td>{a.phone_number}</td>
                    <td>{a.vtc_center}</td>
                    <td>{a.vtc_course ?? a.vtc_center_to_course_mapping}</td>
                    <td>{a.intake}</td>
                    <td><StatusBadge status={a.application_status ?? 'New'} /></td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      {a.creation ? new Date(a.creation).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '.4rem' }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: '.3rem .7rem', fontSize: '.8rem' }}
                          onClick={() => setViewingApp(a)}
                        >
                          View
                        </button>
                        <button className="btn btn-outline" style={{ padding: '.3rem .7rem', fontSize: '.8rem' }} onClick={() => openModal(a)}>
                          Update
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button onClick={() => setPage(1)} disabled={page === 1}>«</button>
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i
            return (
              <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
            )
          })}
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
          <button onClick={() => setPage(totalPages)} disabled={page === totalPages}>»</button>
        </div>
      )}

      {/* Status Update Modal */}
      {selected && (
        <Modal
          title={`Update Status — ${selected.name}`}
          onClose={() => setSelected(null)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setSelected(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </>
          }
        >
          <p style={{ marginBottom: '.5rem', fontSize: '.875rem', color: 'var(--text-muted)' }}>
            Applicant: <strong style={{ color: 'var(--text)' }}>{[selected.first_name, selected.last_name].join(' ')}</strong>
          </p>
          <div className="form-group">
            <label className="form-label">New Status</label>
            <select className="form-control" value={newStatus} onChange={(e) => setNewStatus(e.target.value as ApplicationStatus)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          {saveError && <div className="alert alert-error" style={{ marginTop: '1rem' }}>{saveError}</div>}
        </Modal>
      )}

      {/* View Details Modal */}
      {viewingApp && (
        <Modal
          wide
          title={`Application Details — ${viewingApp.name}`}
          onClose={() => setViewingApp(null)}
          footer={
            <button className="btn btn-primary" onClick={() => setViewingApp(null)}>Close</button>
          }
        >
          <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '.5rem' }}>
            <AppDetailBody app={viewingApp} />
          </div>
        </Modal>
      )}
    </Layout>
  )
}
