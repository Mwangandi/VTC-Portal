import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { authApi } from '../../api/auth.api'
import './ChangePasswordPage.css'

type Field = 'current' | 'new' | 'confirm'

export function ChangePasswordPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [form, setForm]       = useState({ current: '', new: '', confirm: '' })
  const [show, setShow]       = useState<Record<Field, boolean>>({ current: false, new: false, confirm: false })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError]     = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const toggle = (f: Field) => setShow((s) => ({ ...s, [f]: !s[f] }))
  const set    = (f: Field, v: string) => { setForm((s) => ({ ...s, [f]: v })); setError(null); setSuccess(false) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (form.new !== form.confirm) {
      setError('New passwords do not match.')
      return
    }
    if (form.new.length < 8) {
      setError('New password must be at least 8 characters.')
      return
    }
    if (form.new === form.current) {
      setError('New password must be different from the current password.')
      return
    }

    setSubmitting(true)
    try {
      await authApi.changePassword(form.current, form.new)
      setSuccess(true)
      setForm({ current: '', new: '', confirm: '' })
      
      setTimeout(async () => {
        await logout()
        navigate('/student/login')
      }, 3000)
    } catch (err: any) {
      setError(err?.response?.data?.message ?? 'Failed to change password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <StudentLayout>
      <div className="chpw-page">
        <div className="chpw-page__header">
          <h1 className="chpw-page__title">Change Password</h1>
          <p className="chpw-page__subtitle">
            Logged in as <strong>{user?.admission_number}</strong>
          </p>
        </div>

        <div className="chpw-card">
          {user?.must_change_password && (
            <div className="mb-6 p-4 rounded-xl bg-sky-50 border border-sky-100 dark:bg-sky-950/20 dark:border-sky-900/40 text-sky-800 dark:text-sky-300 text-xs leading-relaxed">
              <span className="font-bold text-sm block mb-1">💡 Already updated your password?</span>
              If you have already successfully changed your password but are still locked on this screen, your browser may be using a cached old session. Please sign out and log back in with your <strong>new password</strong> to establish a fresh session.
              <div className="mt-3">
                <button
                  type="button"
                  onClick={async () => {
                    await logout()
                    navigate('/student/login')
                  }}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg transition"
                >
                  Sign Out & Log In Again
                </button>
              </div>
            </div>
          )}

          {success && (
            <div className="space-y-4 mb-4">
              <div className="chpw-alert chpw-alert--success" role="alert">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <div>
                  <strong>Password changed successfully!</strong>
                  <p className="text-xs mt-1 text-emerald-100">Logging you out automatically... please log in with your new password.</p>
                </div>
              </div>
              <div className="text-xs text-stone-500 font-mono italic animate-pulse">
                Redirecting to login portal...
              </div>
            </div>
          )}

          {error && (
            <div className="chpw-alert chpw-alert--error" role="alert">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <PasswordField
              id="chpw-current"
              label="Current Password"
              value={form.current}
              visible={show.current}
              onChange={(v) => set('current', v)}
              onToggle={() => toggle('current')}
              autoComplete="current-password"
            />
            <PasswordField
              id="chpw-new"
              label="New Password"
              value={form.new}
              visible={show.new}
              onChange={(v) => set('new', v)}
              onToggle={() => toggle('new')}
              autoComplete="new-password"
              hint="Minimum 8 characters"
            />
            <PasswordField
              id="chpw-confirm"
              label="Confirm New Password"
              value={form.confirm}
              visible={show.confirm}
              onChange={(v) => set('confirm', v)}
              onToggle={() => toggle('confirm')}
              autoComplete="new-password"
            />

            <button
              type="submit"
              className="chpw-submit"
              disabled={submitting || !form.current || !form.new || !form.confirm}
            >
              {submitting ? 'Saving…' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </StudentLayout>
  )
}

// ── Reusable password field ───────────────────────────────────────────────────
function PasswordField({
  id, label, value, visible, onChange, onToggle, autoComplete, hint,
}: {
  id: string
  label: string
  value: string
  visible: boolean
  onChange: (v: string) => void
  onToggle: () => void
  autoComplete?: string
  hint?: string
}) {
  return (
    <div className="chpw-field">
      <label htmlFor={id} className="chpw-label">{label}</label>
      <div className="chpw-input-wrap">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          className="chpw-input"
          required
        />
        <button
          type="button"
          className="chpw-eye"
          onClick={onToggle}
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
              <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          )}
        </button>
      </div>
      {hint && <p className="chpw-hint">{hint}</p>}
    </div>
  )
}
