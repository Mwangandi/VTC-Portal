import { useState, useRef } from 'react'
import { useNavigate, useLocation, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import type { OtpChallenge } from '../../auth/AuthContext'

const RESEND_COOLDOWN = 60   // seconds

export function LoginPage() {
  const { login, verifyOtp, resendOtp, isAuthenticated, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/staff/dashboard'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [challenge, setChallenge]   = useState<OtpChallenge | null>(null)
  const [otp, setOtp]               = useState('')
  const [cooldown, setCooldown]     = useState(0)
  const cooldownRef                 = useRef<ReturnType<typeof setInterval> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy]   = useState(false)

  if (isAuthenticated) return <Navigate to={from} replace />

  const startCooldown = () => {
    setCooldown(RESEND_COOLDOWN)
    if (cooldownRef.current) clearInterval(cooldownRef.current)
    cooldownRef.current = setInterval(() => {
      setCooldown((c) => {
        return c - 1
      })
    }, 1_000)
  }

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const ch = await login({ username, password })
      setChallenge(ch)
      setOtp('')
      startCooldown()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Invalid credentials. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await verifyOtp(challenge!.session_token, otp)
      navigate(from, { replace: true })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Invalid OTP. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const handleResend = async () => {
    setBusy(true)
    setError('')
    try {
      const newHint = await resendOtp(challenge!.session_token)
      setChallenge((c) => c ? { ...c, phone_hint: newHint } : c)
      setOtp('')
      startCooldown()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      setError(msg ?? 'Could not resend OTP. Please start over.')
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
          <h1>VTC Staff Portal</h1>
          <p>Taita Taveta County – Sign in to continue</p>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        {!challenge && (
          <form onSubmit={handleCredentials} noValidate>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" htmlFor="username">Username / Email</label>
              <input
                id="username"
                className="form-control"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading || busy}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <div className="password-input-wrap">
                <input
                  id="password"
                  className="form-control"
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
            >
              {busy ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {challenge && (
          <form onSubmit={handleOtp} noValidate>
            <p style={{ color: 'var(--text-muted)', fontSize: '.9rem', marginBottom: '1.25rem', lineHeight: 1.5 }}>
              A 6-digit verification code has been sent to the number ending in{" "}
              <strong style={{ color: 'var(--primary)' }}>{challenge.phone_hint}</strong>.
              Enter it below to continue.
            </p>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="otp">Verification Code</label>
              <input
                id="otp"
                className="form-control"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                placeholder="000000"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                disabled={loading || busy}
                style={{ fontSize: '1.4rem', letterSpacing: '.3rem', textAlign: 'center' }}
                autoFocus
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '.75rem', marginBottom: '.75rem' }}
              disabled={loading || busy || otp.length !== 6}
            >
              {busy ? 'Verifying...' : 'Verify and Sign In'}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '.85rem' }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '.4rem .8rem', fontSize: '.85rem' }}
                onClick={() => { setChallenge(null); setError(''); setOtp('') }}
                disabled={busy}
              >
                Back
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={cooldown > 0 || busy}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: cooldown > 0 ? 'default' : 'pointer',
                  color: cooldown > 0 ? 'var(--text-muted)' : 'var(--primary)',
                  fontFamily: 'inherit',
                  fontSize: 'inherit',
                  padding: 0,
                }}
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
