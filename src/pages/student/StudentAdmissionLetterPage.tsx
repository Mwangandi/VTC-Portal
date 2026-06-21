import { useState, useEffect } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { authApi } from '../../api/auth.api'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { Download, FileText, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react'
import './StudentDashboardPage.css'
import './StudentAdmissionLetterPage.css'

export function StudentAdmissionLetterPage() {
  const { user } = useAuth()
  const [freshUser, setFreshUser] = useState<any>(user)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    authApi.me()
      .then((u) => {
        setFreshUser(u)
      })
      .catch((err) => {
        console.error('Failed to fetch dynamic student profile:', err)
      })
      .finally(() => {
        setLoading(false)
      })
  }, [])

  // Grab the official letter attachment from the student record
  const originalLetterUrl = freshUser?.admission_letter || ''
  
  // Clean up absolute URLs to extract the raw resource path
  let processedLetterUrl = originalLetterUrl
  if (originalLetterUrl && (originalLetterUrl.startsWith('http://') || originalLetterUrl.startsWith('https://'))) {
    try {
      const urlObj = new URL(originalLetterUrl)
      processedLetterUrl = urlObj.pathname
    } catch (e) {
      const match = originalLetterUrl.match(/^https?:\/\/[^/]+(\/.*)$/)
      if (match) {
        processedLetterUrl = match[1]
      }
    }
  }

  // Format the file url properly for absolute routing through the Express/Nest API gateway
  const downloadUrl = processedLetterUrl
    ? processedLetterUrl.startsWith('/api')
      ? processedLetterUrl
      : `/api${processedLetterUrl}`
    : ''

  // Friendly name for file representation
  const fileName = originalLetterUrl 
    ? originalLetterUrl.split('/').pop() || 'Admission_Letter.pdf'
    : 'Admission_Letter.pdf'

  return (
    <StudentLayout>
      <div className="student-dashboard" id="admission-letter-container">
        
        {/* Page title exactly like dashboard sections */}
        <div className="student-dashboard__section">
          <div className="student-dashboard__section-header">
            <div>
              <h1 className="student-dashboard__section-title" style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>
                Admission Letter
              </h1>
              <p className="student-dashboard__subtitle" style={{ color: 'var(--text-muted, #6c757d)' }}>
                Fetch, view, and save your official admission document issued by the Vocational Training Department.
              </p>
            </div>
            
            {originalLetterUrl && (
              <div className="admletter-page__actions">
                <a
                  id="btn-download-top"
                  href={downloadUrl}
                  download={fileName}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="admbtn admbtn--primary"
                  style={{ background: 'var(--primary)', color: '#fff', borderRadius: '8px', padding: '0.6rem 1.2rem', fontWeight: 600, fontSize: '0.9rem' }}
                >
                  <Download className="w-4 h-4 mr-1.5 inline" />
                  Download PDF
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Loading Overlay / Sync State when fetching the very first time */}
        {loading && !originalLetterUrl ? (
          <div className="student-dashboard__profile-card flex flex-col items-center justify-center py-20 text-center">
            <Loader2 className="w-10 h-10 text-slate-400 animate-spin mb-4" />
            <h3 className="text-base font-semibold text-slate-700">Synchronizing admissions registry...</h3>
            <p className="text-xs text-slate-500 mt-1">Retrieving verified file attachments from remote database.</p>
          </div>
        ) : originalLetterUrl ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Status Alert Badge */}
            <div className="admletter-alert admletter-alert--success" id="success-banner" style={{ background: '#e6f4ea', color: '#137333', border: '1px solid #ceead6' }}>
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-medium">
                  <strong>Admission Letter Ready!</strong> Your official signed, stamped admission letter is active.
                </span>
                {loading && (
                  <span className="flex items-center gap-1.5 text-xs text-emerald-700 font-medium whitespace-nowrap">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Updating...
                  </span>
                )}
              </div>
            </div>

            {/* Document details card */}
            <div className="student-dashboard__section">
              <h2 className="student-dashboard__section-title">Document Metadata</h2>
              <div className="student-dashboard__profile-card">
                <dl className="student-dashboard__dl">
                  <div>
                    <dt>Student Name</dt>
                    <dd>{freshUser?.full_name || '—'}</dd>
                  </div>
                  <div>
                    <dt>Admission Number</dt>
                    <dd style={{ width: 'fit-content' }}>
                      <span className="student-dashboard__adm">{freshUser?.admission_number || '—'}</span>
                    </dd>
                  </div>
                  <div>
                    <dt>VTC Centre</dt>
                    <dd>{freshUser?.vtc_center || 'Not Assigned'}</dd>
                  </div>
                  <div>
                    <dt>Course Allocated</dt>
                    <dd>{freshUser?.vtc_course || 'Not Assigned'}</dd>
                  </div>
                  <div>
                    <dt>Academic Stage</dt>
                    <dd>{freshUser?.academic_stage || 'Y1S1'}</dd>
                  </div>
                  <div>
                    <dt>Attached File</dt>
                    <dd className="flex items-center gap-1.5 color-slate-500 mt-0.5" style={{ color: 'var(--text-muted, #6c757d)' }}>
                      <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-sm truncate max-w-[200px]" style={{ fontFamily: 'monospace' }}>{fileName}</span>
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            {/* Document Preview Card */}
            <div className="student-dashboard__section">
              <h2 className="student-dashboard__section-title">Document Preview</h2>
              <div className="student-dashboard__profile-card">
                <p className="student-dashboard__subtitle" style={{ fontSize: '0.88rem', color: 'var(--text-muted, #6c757d)', marginBottom: '1.25rem' }}>
                  If the inline PDF preview below does not load, click "Download PDF" above to view or print your official letter directly.
                </p>
                <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <iframe 
                    src={downloadUrl} 
                    title="Official Admission Letter Preview" 
                    style={{ width: '100%', height: '700px', border: 'none', background: '#f8fafc' }}
                    id="pdf-preview-iframe"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Waiting / Processing fallback card styled exactly like Academics or ChangePassword pages */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="admletter-alert admletter-alert--warning" id="pending-alert" style={{ background: '#feefe3', color: '#b06000', border: '1px solid #fbdab9' }}>
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600" />
              <div className="flex items-center justify-between w-full">
                <span className="text-sm font-medium">
                  <strong>Pending Letter:</strong> Your official student admission document is currently being registered.
                </span>
                {loading && (
                  <span className="flex items-center gap-1.5 text-xs text-amber-700 font-medium whitespace-nowrap">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Checking...
                  </span>
                )}
              </div>
            </div>

            <div className="student-dashboard__section" id="no-letter-card">
              <h2 className="student-dashboard__section-title">Admissions Registry Pending</h2>
              <div className="student-dashboard__profile-card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', color: 'var(--text-muted, #64748b)', fontSize: '0.925rem', lineHeight: '1.6' }}>
                <p>
                  Welcome! The Vocational Training Committee is currently reviewing enrollments, allocating classes, and generating digital admission certifications with authorized seals.
                </p>
                <p>
                  As soon as your administrator registers and attaches the document file under your student profile, your certified PDF file will instantly appear on this page for interactive viewing and off-site saving.
                </p>
                <p>
                  Please check back periodically or contact the departmental registry helpdesk at <strong className="text-slate-800">education@taitataveta.go.ke</strong> for real-time priority updates.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  )
}

