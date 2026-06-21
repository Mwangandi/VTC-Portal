import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { applicationsApi } from '../../api/applications.api'
import type { VTCApplication } from '../../types'

const STATUS_COLOURS: Record<string, string> = {
  'New':              '#6b7280',
  'Pending Approval': '#d97706',
  'Accepted':         '#059669',
  'Rejected':         '#dc2626',
}

function StatusBadge({ status }: { status?: string }) {
  const colour = STATUS_COLOURS[status ?? ''] ?? '#6b7280'
  return (
    <span style={{
      display: 'inline-block',
      padding: '.3rem .9rem',
      borderRadius: '999px',
      background: colour + '22',
      color: colour,
      fontWeight: 700,
      fontSize: '.9rem',
      border: `1px solid ${colour}44`,
    }}>
      {status ?? 'Unknown'}
    </span>
  )
}

function Row({ label, value }: { label: string; value?: string }) {
  if (!value) return null
  return (
    <div style={{ display: 'flex', gap: '1rem', padding: '.45rem 0', borderBottom: '1px solid var(--border)', fontSize: '.9rem' }}>
      <span style={{ width: 220, flexShrink: 0, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</span>
      <span>{value}</span>
    </div>
  )
}

export function TrackPage() {
  const [searchParams] = useSearchParams()
  const [ref, setRef]       = useState(searchParams.get('ref') ?? '')
  const [app, setApp]       = useState<VTCApplication | null>(null)
  const [error, setError]   = useState('')
  const [loading, setLoading] = useState(false)

  // Auto-search if ref was passed as query param
  useEffect(() => {
    const preloaded = searchParams.get('ref')
    if (preloaded) doSearch(preloaded)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const doSearch = async (refNo: string) => {
    setLoading(true)
    setError('')
    setApp(null)
    try {
      const result = await applicationsApi.get(refNo.trim())
      setApp(result)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Application not found. Please check your reference number.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (ref.trim()) doSearch(ref)
  }

  return (
    <div className="pub-login-wrap" style={{ paddingTop: '3rem' }}>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow)', padding: '2.5rem', width: '100%', maxWidth: 620 }}>

        <Link to="/" style={{ display: 'inline-block', fontSize: '.82rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
          ← Back to Home
        </Link>

        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <img src="/logo.png" alt="Taita Taveta County" style={{ height: 72, width: 'auto', display: 'block', margin: '0 auto .75rem', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.15))' }} />
          <h1 style={{ fontSize: '1.3rem', color: 'var(--secondary)', fontFamily: 'var(--font-heading)', fontWeight: 700 }}>
            Track Your Application
          </h1>
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', marginTop: '.25rem' }}>
            Enter your reference number to check your application status
          </p>
        </div>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '.75rem', marginBottom: '1.5rem' }}>
          <input
            className="form-control"
            placeholder="e.g. VTC-APP-2026-00001"
            value={ref}
            onChange={(e) => setRef(e.target.value)}
            disabled={loading}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary" disabled={loading || !ref.trim()}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {app && (
          <div style={{ marginTop: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--secondary)' }}>{app.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Status:</span>
                <StatusBadge status={app.application_status} />
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)' }}>
              <Row label="Full Name"     value={[app.first_name, app.middle_name, app.last_name].filter(Boolean).join(' ')} />
              <Row label="Phone"         value={app.phone_number} />
              <Row label="Email"         value={app.email} />
              <Row label="Qualification" value={app.highest_academic_qualification} />
              <Row label="VTC Centre"    value={app.vtc_center} />
              <Row label="Course"        value={app.vtc_course} />
              <Row label="Intake"        value={app.intake} />
              <Row label="Submitted On"  value={app.creation ? new Date(app.creation).toLocaleDateString('en-KE', { dateStyle: 'long' }) : undefined} />
              <Row label="Last Updated"  value={app.modified ? new Date(app.modified).toLocaleDateString('en-KE', { dateStyle: 'long' }) : undefined} />
            </div>

            {app.application_status === 'Rejected' && (
              <div className="alert alert-error" style={{ marginTop: '1rem' }}>
                Your application was not successful. Please contact the VTC office for more information.
              </div>
            )}
            {app.application_status === 'Accepted' && (
              <div className="alert alert-success" style={{ marginTop: '1rem' }}>
                Congratulations! Your application has been accepted. The VTC office will contact you with further instructions.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
