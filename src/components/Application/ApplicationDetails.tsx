import type { VTCApplication } from '../../types'

/* ── Document print helper ────────────────────────────────────────── */
function printDocument(url: string, label: string) {
  if (!url) return
  
  // Proxy local VTC relative files through our `/api/files/...` and `/api/private/files/...` routes
  let finalUrl = url
  if (url.startsWith('/files/') || url.startsWith('/private/files/')) {
    finalUrl = `/api${url}`
  }

  // Create an iframe to print the document silently
  const iframe = document.createElement('iframe')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)

  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(finalUrl)

  if (isImage) {
    iframe.srcdoc = `
      <html>
        <head>
          <title>${label}</title>
          <style>
            body { margin: 0; display: flex; justify-content: center; align-items: center; height: 100vh; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${finalUrl}" onload="window.print(); setTimeout(() => { window.frameElement.remove(); }, 1000);" />
        </body>
      </html>
    `
  } else {
    // For PDF and other documents: Set source and trigger print when loaded
    iframe.src = finalUrl
    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
        setTimeout(() => {
          iframe.remove()
        }, 3000)
      } catch (err) {
        console.error('Direct print failed, opening in new tab', err)
        const win = window.open(finalUrl, '_blank')
        if (win) {
          win.onload = () => {
            win.print()
          }
        }
        iframe.remove()
      }
    }
  }
}

/* ── Document preview helper ──────────────────────────────────────── */
export function DocLink({ url, label }: { url: string; label: string }) {
  if (!url) return <span style={{ color: 'var(--text-muted)' }}>Not provided</span>
  
  // Proxy local VTC relative files through our `/api/files/...` and `/api/private/files/...` routes
  let finalUrl = url
  if (url.startsWith('/files/') || url.startsWith('/private/files/')) {
    finalUrl = `/api${url}`
  }

  const isImage = /\.(jpe?g|png|gif|webp)$/i.test(finalUrl)
  const isPdf   = /\.pdf$/i.test(finalUrl)
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '.5rem', width: '100%' }}>
      {isImage && (
        <a href={finalUrl} target="_blank" rel="noopener noreferrer">
          <img
            src={finalUrl}
            alt={label}
            style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 6, border: '1px solid var(--border)', objectFit: 'contain' }}
          />
        </a>
      )}
      {isPdf && (
        <iframe
          src={finalUrl}
          title={label}
          style={{ width: '100%', height: 350, borderRadius: 6, border: '1px solid var(--border)', background: '#fff' }}
        />
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <a
          href={finalUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '.4rem', fontSize: '.85rem', color: 'var(--primary)', fontWeight: 600 }}
        >
          {isPdf ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              <line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/><polyline points="9 9 10 9"/>
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          )}
          {isImage ? 'Open image' : 'Open / download'}
        </a>

        <button
          type="button"
          onClick={() => printDocument(url, label)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '.4rem',
            fontSize: '.85rem',
            color: '#16a34a',
            fontWeight: 600,
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 0,
            textAlign: 'left'
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 6 2 18 2 18 9" />
            <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
            <rect x="6" y="14" width="12" height="8" />
          </svg>
          Print
        </button>
      </div>
    </div>
  )
}

/* ── View modal body ──────────────────────────────────────────────── */
export function AppDetailBody({ app }: { app: VTCApplication }) {
  const fullName = [app.first_name, app.middle_name, app.last_name].filter(Boolean).join(' ')
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontSize: '.875rem' }}>

      {/* Personal */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.6rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Personal Information</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem' }}>
          <Field label="Full Name"      value={fullName} />
          <Field label="Phone"          value={app.phone_number} />
          <Field label="Email"          value={app.email} />
          <Field label="Qualification"  value={app.highest_academic_qualification} />
          <Field label="Disability"     value={app.if_yes_choose_the_type_of_disability ? `${app.do_you_have_any_form_of_disability} (${app.if_yes_choose_the_type_of_disability})` : app.do_you_have_any_form_of_disability} />
          <Field label="County" value={app.county} />
          {app.sub_county && <Field label="Sub-County" value={app.sub_county} />}
          {(app.vtc_wards || app.ward) && <Field label="Ward" value={app.vtc_wards || app.ward} />}
        </div>
      </section>

      {/* Emergency contact */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.6rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Emergency Contact</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem' }}>
          <Field label="Contact Person" value={app.contact_person} />
          <Field label="Relationship"   value={app.relationship} />
          <Field label="Contact Phone"  value={app.contact_phone_number} />
        </div>
      </section>

      {/* Course / VTC */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.6rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Course Application</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '.75rem' }}>
          <Field label="VTC Centre"    value={app.vtc_center} />
          <Field label="Course"        value={app.vtc_course ?? app.vtc_center_to_course_mapping} />
          <Field label="Intake"        value={app.intake} />
          <Field label="KCPE/KCSE Grade Test" value={app.government_grade_test_level} />
          {app.vtc_sub_county && <Field label="VTC Sub-County" value={app.vtc_sub_county} />}
          {app.vtc_ward       && <Field label="VTC Ward"       value={app.vtc_ward} />}
        </div>
      </section>

      {/* Documents */}
      <section>
        <p style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: '.75rem', textTransform: 'uppercase', fontSize: '.75rem', letterSpacing: '.06em' }}>Attached Documents</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '1rem' }}>
          <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>National ID / Birth Certificate</p>
            <DocLink url={app.national_identification_card_or_birth_certificate ?? ''} label="National ID or Birth Certificate" />
          </div>
          <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>
              {app.highest_academic_qualification ? `${app.highest_academic_qualification} Certificate` : 'Highest Academic Certificate'}
            </p>
            <DocLink
              url={
                app.kcpe_certificate_attachment ||
                app.kcse_certificate_attachment ||
                app.attach_artisan_certificate ||
                app.attach_craft_certificate ||
                app.diploma_certificate ||
                app.attach_degree_certificate ||
                ''
              }
              label={app.highest_academic_qualification ? `${app.highest_academic_qualification} Certificate` : 'Academic Certificate'}
            />
          </div>
          {app.attach_proof_of_grade_iii && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>Proof Of Grade III Certificate</p>
              <DocLink url={app.attach_proof_of_grade_iii} label="Proof of Grade III Certificate" />
            </div>
          )}
          {app.attach_proof_of_grade_ii && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '1rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '.5rem', color: 'var(--text-muted)', fontSize: '.78rem', textTransform: 'uppercase', letterSpacing: '.05em' }}>Proof Of Grade II Certificate</p>
              <DocLink url={app.attach_proof_of_grade_ii} label="Proof of Grade II Certificate" />
            </div>
          )}
        </div>
      </section>

    </div>
  )
}

function Field({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p style={{ margin: 0, fontSize: '.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.05em', color: 'var(--text-muted)' }}>{label}</p>
      <p style={{ margin: '.15rem 0 0', color: 'var(--text)', fontWeight: 500 }}>{value || '—'}</p>
    </div>
  )
}
