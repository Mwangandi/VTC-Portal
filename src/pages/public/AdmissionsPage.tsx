import { useNavigate } from 'react-router-dom'

export function AdmissionsPage() {
  const navigate = useNavigate()

  return (
    <>
      {/* ── Page header ── */}
      <section className="page-hero page-hero--admissions">
        <div className="page-hero__content">
          <p className="hero__eyebrow">Taita Taveta County VTC Programme</p>
          <h1 className="page-hero__heading">Admissions</h1>
          <p className="page-hero__sub">
            Apply online, track your application, or sign in to the student or staff portal below.
          </p>
        </div>
      </section>

      {/* ── Portal cards ── */}
      <section className="home-section">
        <div className="home-section__inner">
          <h2 className="home-section__heading" style={{ textAlign: 'center', marginBottom: '2rem' }}>
            Choose Your Portal
          </h2>

          <div className="portal-grid">
            {/* 1. Apply */}
            <button
              className="portal-card portal-card--apply"
              onClick={() => navigate('/vtc-application')}
            >
              <h2 className="portal-card__title">VTC Application Form</h2>
              <p className="portal-card__desc">
                Prospective students: complete and submit your application to join a
                Vocational Training Centre in Taita Taveta County. No account required.
              </p>
              <span className="portal-card__cta">Apply Now →</span>
            </button>

            {/* 2. Track */}
            <button
              className="portal-card portal-card--track"
              onClick={() => navigate('/track')}
            >
              <h2 className="portal-card__title">Track Application</h2>
              <p className="portal-card__desc">
                Already applied? Enter your reference number to check the status
                of your application at any time.
              </p>
              <span className="portal-card__cta">Track Now →</span>
            </button>

            {/* 3. Student */}
            <button
              className="portal-card portal-card--student"
              onClick={() => navigate('/student/login')}
            >
              <h2 className="portal-card__title">Student Portal</h2>
              <p className="portal-card__desc">
                Registered students: sign in with your staff-issued account to access
                your personalised application and course information.
              </p>
              <span className="portal-card__cta">Student Sign In →</span>
            </button>

            {/* 4. Staff */}
            <button
              className="portal-card portal-card--staff"
              onClick={() => navigate('/staff/login')}
            >
              <h2 className="portal-card__title">Staff Portal</h2>
              <p className="portal-card__desc">
                Review and manage VTC applications. Sign in with your County system credentials.
              </p>
              <span className="portal-card__cta">Staff Sign In →</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── How to Apply ── */}
      <section className="home-section" style={{ background: 'var(--bg)' }}>
        <div className="home-section__inner hta-layout">

          {/* Left column — intro */}
          <div className="hta-intro">
            <p className="home-section__eyebrow">Admissions</p>
            <h2 className="home-section__heading" style={{ marginBottom: '1rem' }}>How to Apply</h2>
            <p className="hta-intro__body">
              Welcome, and thank you for your interest in joining a Vocational Training Centre
              in Taita Taveta County. We are excited to help you build valuable skills for a
              brighter future — and you are just a few steps away from getting started.
            </p>
            <button
              className="btn btn-primary hta-intro__cta"
              onClick={() => navigate('/vtc-application')}
            >
              Start Your Application →
            </button>
          </div>

          {/* Right column — steps */}
          <div className="hta-steps">
            {[
              {
                num: '01',
                title: 'Check Entry Requirements',
                desc:  'Ensure you meet the minimum requirements for your course of interest. A Kenya Certificate of Primary Education (KCPE) or equivalent is generally required.',
              },
              {
                num: '02',
                title: 'Complete the Online Form',
                desc:  'Fill in the VTC Application Form with your personal details, residence information, course preference, and emergency contact.',
              },
              {
                num: '03',
                title: 'Upload Your Documents',
                desc:  'Attach a clear copy of your National ID (required) and any relevant academic certificates to support your application.',
              },
              {
                num: '04',
                title: 'Submit Your Application',
                desc:  'Review all details carefully and submit. No payments are required at this stage. Do not make any payments until confirmed by the VTC administration.',
              },
              {
                num: '05',
                title: 'Receive Your Reference Number',
                desc:  'Upon successful submission you will receive an SMS with your unique application reference number. Keep it safe.',
              },
              {
                num: '06',
                title: 'Track Your Application Status',
                desc:  'Use your reference number on the Track Application page to check your admission status at any time. You will be notified once a decision is made.',
                last: true,
              },
            ].map((s) => (
              <div key={s.num} className={`hta-step${(s as { last?: boolean }).last ? ' hta-step--last' : ''}`}>
                <div className="hta-step__left">
                  <div className="hta-step__circle">{s.num}</div>
                  {!(s as { last?: boolean }).last && <div className="hta-step__line" />}
                </div>
                <div className="hta-step__body">
                  <h3 className="hta-step__title">{s.title}</h3>
                  <p className="hta-step__desc">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
    </>
  )
}
