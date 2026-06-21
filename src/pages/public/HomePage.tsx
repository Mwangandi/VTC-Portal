import { useRef, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const FEATURES = [
  { title: 'Quality Training',        desc: 'Industry-aligned curriculum designed to make graduates job-ready from day one.' },
  { title: 'County Support',          desc: 'Fully backed by Taita Taveta County Government to ensure affordable access for all.' },
  { title: 'Hands-on Practice',       desc: 'Practical workshops and real-world projects across all vocational disciplines.' },
  { title: 'Recognised Certificates', desc: 'Earn nationally recognised qualifications upon successful completion.' },
  { title: 'Community Impact',        desc: 'Graduates contribute directly to the economic growth of Taita Taveta County.' },
  { title: 'Flexible Intakes',        desc: 'Multiple annual intake periods so you can start when it suits you.' },
]

function IconQuality()       { return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12,2 2,7 12,12 22,7"/><polyline points="2,17 12,22 22,17"/><line x1="2" y1="7" x2="2" y2="17"/><line x1="22" y1="7" x2="22" y2="17"/><line x1="12" y1="12" x2="12" y2="22"/><line x1="28" y1="14" x2="46" y2="14"/><line x1="28" y1="22" x2="40" y2="22"/><line x1="28" y1="30" x2="46" y2="30"/><line x1="28" y1="38" x2="38" y2="38"/></svg> }
function IconSupport()       { return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M24 4 L44 14 L44 20 C44 32 34 42 24 46 C14 42 4 32 4 20 L4 14 Z"/></svg> }
function IconHands()         { return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="34,24 42,24 42,42 6,42 6,24 14,24"/><rect x="18" y="6" width="12" height="24" rx="2"/><line x1="18" y1="18" x2="30" y2="18"/></svg> }
function IconCert()          { return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="6" width="40" height="30" rx="3"/><line x1="16" y1="42" x2="32" y2="42"/><line x1="24" y1="36" x2="24" y2="42"/><polyline points="15,20 21,26 33,14"/></svg> }
function IconCommunity()     { return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="16" cy="14" r="6"/><circle cx="32" cy="14" r="6"/><path d="M2 40 C2 30 10 24 16 24"/><path d="M46 40 C46 30 38 24 32 24"/><path d="M14 40 C14 32 18 28 24 28 C30 28 34 32 34 40"/></svg> }
function IconIntakes()       { return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="8" width="40" height="36" rx="3"/><line x1="4" y1="18" x2="44" y2="18"/><line x1="16" y1="4" x2="16" y2="12"/><line x1="32" y1="4" x2="32" y2="12"/><circle cx="24" cy="30" r="5"/><polyline points="24,27 24,30 27,30"/></svg> }

const FEATURE_ICONS = [IconQuality, IconSupport, IconHands, IconCert, IconCommunity, IconIntakes]

function FeaturesSection() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const handleScroll = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const scrolled = -rect.top
    const step = window.innerHeight * 0.7
    const idx = Math.min(Math.max(Math.floor(scrolled / step), 0), FEATURES.length - 1)
    setActiveIndex(idx)
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  return (
    <div
      ref={containerRef}
      className="features-scroll-outer"
      style={{ height: `${(FEATURES.length + 1) * 70}vh` }}
    >
      <div className="features-scroll-sticky">
        {/* Header */}
        <div className="features-scroll-header">
          <p className="home-section__eyebrow">Why Choose Us</p>
          <h2 className="home-section__heading features-scroll-heading">Building Skills for a Brighter Future</h2>
        </div>

        {/* Card stage */}
        <div className="features-scroll-stage">
          {FEATURES.map((f, i) => {
            const Icon = FEATURE_ICONS[i]
            return (
              <div
                key={f.title}
                className={
                  'features-scroll-card' +
                  (i === activeIndex ? ' features-scroll-card--active' : '') +
                  (i < activeIndex   ? ' features-scroll-card--past'   : '') +
                  (i > activeIndex   ? ' features-scroll-card--future' : '')
                }
                aria-hidden={i !== activeIndex}
              >
                <div className="features-scroll-card__icon"><Icon /></div>
                <h3 className="features-scroll-card__title">{f.title}</h3>
                <p className="features-scroll-card__desc">{f.desc}</p>
              </div>
            )
          })}
        </div>

        {/* Progress dots */}
        <div className="features-scroll-dots" aria-label={`Feature ${activeIndex + 1} of ${FEATURES.length}`}>
          {FEATURES.map((_, i) => (
            <div
              key={i}
              className={`features-scroll-dot${i === activeIndex ? ' features-scroll-dot--active' : i < activeIndex ? ' features-scroll-dot--done' : ''}`}
            />
          ))}
        </div>

      </div>
    </div>
  )
}

export function HomePage() {
  const navigate = useNavigate()

  return (
    <>
      {/* ── Hero + strip — full viewport ── */}
      <div className="hero-viewport">
        <section className="hero">
          <div className="hero__overlay" />
          <div className="hero__content">
            <p className="hero__eyebrow">Taita Taveta County Government</p>
            <h1 className="hero__heading">
              Empowering Youth Through<br />Vocational Training
            </h1>
            <p className="hero__sub">
              Join a Vocational Training Centre and gain industry-ready skills.
              Applications are open — apply online today.
            </p>
            <div className="hero__actions">
              <button className="btn hero__btn-primary" onClick={() => navigate('/vtc-application')}>
                Apply Now →
              </button>
              <button className="btn hero__btn-ghost" onClick={() => navigate('/track')}>
                Track My Application
              </button>
            </div>
          </div>
        </section>

        {/* ── Quick links strip ── */}
        <section className="home-strip">
          <div className="home-strip__inner">
            {[
              { label: 'Apply Online',      to: '/vtc-application' },
              { label: 'Track Application', to: '/track'           },
              { label: 'Our VTCs',          to: '/vtcs'            },
              { label: 'Programmes',        to: '/programmes'      },
            ].map((item) => (
              <button key={item.label} className="home-strip__item" onClick={() => navigate(item.to)}>
                {item.label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* ── Why choose VTC — sticky scroll ── */}
      <FeaturesSection />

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

      {/* ── Admissions CTA band ── */}
      <section className="home-cta-band">
        <div className="home-cta-band__inner">
          <div>
            <h2 className="home-cta-band__heading">Ready to Start Your Journey?</h2>
            <p className="home-cta-band__sub">Applications take less than 10 minutes. No account required.</p>
          </div>
          <div className="home-cta-band__btns">
            <button className="btn hero__btn-primary" onClick={() => navigate('/vtc-application')}>
              Start Application →
            </button>
            <button className="btn hero__btn-ghost" onClick={() => navigate('/admissions')}>
              Admissions Info
            </button>
          </div>
        </div>
      </section>

    </>
  )
}

