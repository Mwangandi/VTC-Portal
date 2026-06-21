import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

export function StudentLoginPage() {
  const { studentLogin, isAuthenticated, user, loading } = useAuth()
  const navigate = useNavigate()

  const [admissionNumber, setAdmissionNumber] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  // If already authenticated as student, go straight to the dashboard
  if (isAuthenticated && user?.roles.includes('Student')) {
    return <Navigate to="/student/dashboard" replace />
  }

  // If authenticated as staff, let them stay on their portal
  if (isAuthenticated && !user?.roles.includes('Student')) {
    return <Navigate to="/staff/dashboard" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await studentLogin(admissionNumber, password)
      navigate('/student/dashboard', { replace: true })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Invalid admission number or password. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="pub-login-wrap">
      <div className="login-card">
        <Link to="/" className="login-card__back">← Back to Home</Link>

        <div className="login-card__header">
          <img src="/logo.png" alt="Taita Taveta County" className="login-card__logo" />
          <h1>Student Application Portal</h1>
          <p>Taita Taveta County VTC – Sign in to access your application form</p>
        </div>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group" style={{ marginBottom: '1rem' }}>
            <label className="form-label" htmlFor="admissionNumber">Email Address</label>
            <input
              id="admissionNumber"
              className="form-control"
              type="text"
              placeholder="e.g. student@example.com"
              autoComplete="username"
              value={admissionNumber}
              onChange={(e) => setAdmissionNumber(e.target.value)}
              disabled={loading || busy}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" htmlFor="password">Password (Admission Number)</label>
            <div className="password-input-wrap">
              <input
                id="password"
                className="form-control"
                placeholder="e.g. MVTC/G3/XX/2026/001"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading || busy}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '.75rem' }}
            disabled={loading || busy || !admissionNumber || !password}
          >
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="login-card__footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#6b7280' }}>
          <p>
            Don't have an account?{' '}
            Contact the VTC office to have your account created by a staff member.
          </p>
        </div>
      </div>
    </div>
  )
}
