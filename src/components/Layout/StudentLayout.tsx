import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

interface Props {
  children: React.ReactNode
}

/** Nav item with optional collapsible sub-menu */
function NavGroup({
  icon,
  label,
  badge,
  children,
  defaultOpen = false,
  onClose,
}: {
  icon: React.ReactNode
  label: React.ReactNode
  badge?: string
  children: React.ReactNode
  defaultOpen?: boolean
  onClose?: () => void
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="ssp-nav-group">
      <button
        className="ssp-nav-group__toggle"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="ssp-nav-group__icon">{icon}</span>
        <span className="ssp-nav-group__label">{label}</span>
        {badge && <span className="ssp-nav-group__badge">{badge}</span>}
        <svg
          className={`ssp-nav-group__chevron${open ? ' open' : ''}`}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
          strokeLinecap="round" strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="ssp-nav-group__sub" onClick={onClose}>
          {children}
        </div>
      )}
    </div>
  )
}

function NavItem({ to, children, onClose }: { to: string; children: React.ReactNode; onClose?: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClose}
      className={({ isActive }) => `ssp-nav-link${isActive ? ' active' : ''}`}
    >
      {children}
    </NavLink>
  )
}

function SubItem({ to, children, onClose }: { to: string; children: React.ReactNode; onClose?: () => void }) {
  return (
    <NavLink
      to={to}
      onClick={onClose}
      className={({ isActive }) => `ssp-nav-sub-link${isActive ? ' active' : ''}`}
    >
      {children}
    </NavLink>
  )
}

function SidebarGuideComment({
  stepIndex,
  currentStep,
  title,
  desc,
  indicator,
  onPrev,
  onNext,
  onSkip,
}: {
  stepIndex: number
  currentStep: number
  title: string
  desc: string
  indicator: string
  onPrev: () => void
  onNext: () => void
  onSkip: () => void
}) {
  if (currentStep !== stepIndex) return null

  return (
    <div 
      className="guide-comment-bubble"
      style={{
        margin: '0.65rem 0.5rem',
        padding: '0.85rem',
        background: '#ffffff',
        border: '1px solid #cbd5e1',
        borderRadius: '0.75rem',
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        position: 'relative',
        animation: 'fadeIn 0.2s ease-out',
        zIndex: 50,
      }}
    >
      {/* Little comment arrow pointing upwards at the menu item */}
      <div style={{
        position: 'absolute',
        top: '-6px',
        left: '24px',
        width: '10px',
        height: '10px',
        background: '#ffffff',
        borderTop: '1px solid #cbd5e1',
        borderLeft: '1px solid #cbd5e1',
        transform: 'rotate(45deg)',
      }} />

      {/* Header (Like a support comment/forum thread) */}
      <div style={{ display: 'flex', gap: '0.55rem', alignItems: 'center' }}>
        <div style={{
          width: '24px',
          height: '24px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%)',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.65rem',
          fontWeight: 700,
        }}>
          🎓
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#1e293b' }}>Portal Assistant</span>
          <span style={{ fontSize: '0.6rem', color: '#64748b', marginTop: '1px' }}>Guide Comment · {indicator}</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
        <p style={{ margin: 0, fontSize: '0.8rem', fontWeight: 600, color: '#0f172a' }}>
          {title}
        </p>
        <p style={{ margin: 0, fontSize: '0.75rem', color: '#475569', lineHeight: 1.35 }}>
          {desc}
        </p>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.35rem', marginTop: '0.25rem' }}>
        <button 
          type="button" 
          onClick={(e) => { e.stopPropagation(); onSkip(); }}
          style={{ background: 'transparent', border: 'none', color: '#94a3b8', fontSize: '0.65rem', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}
        >
          Skip Tour
        </button>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {stepIndex > 0 && (
            <button 
              type="button" 
              onClick={(e) => { e.stopPropagation(); onPrev(); }}
              style={{
                fontSize: '0.65rem',
                border: '1px solid #cbd5e1',
                borderRadius: '0.375rem',
                padding: '0.25rem 0.5rem',
                background: '#ffffff',
                color: '#475569',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              Back
            </button>
          )}
          <button 
            type="button" 
            onClick={(e) => { e.stopPropagation(); onNext(); }}
            style={{
              fontSize: '0.65rem',
              borderRadius: '0.375rem',
              padding: '0.25rem 0.65rem',
              background: stepIndex === 6 ? '#10b981' : '#4f46e5',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            {stepIndex === 6 ? 'Done' : 'Next'}
          </button>
        </div>
      </div>
    </div>
  )
}

export function StudentLayout({ children }: Props) {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [onboardingStep, setOnboardingStep] = useState(() => {
    if (!isAuthenticated || !user) return -1
    const key = `vtc_onboarded_${user.admission_number}`
    const alreadyOnboarded = localStorage.getItem(key) === 'true'
    const needsPasswordChange = user?.must_change_password
    if (!alreadyOnboarded && !needsPasswordChange) {
      return 0 // Start tour!
    }
    return -1 // No tour needed
  })

  const tourSteps = [
    {
      title: 'Welcome to your Student Portal! 👋',
      desc: 'This is your personalized dashboard for managing your academic journey at Taita Taveta County VTC.',
      indicator: '1 of 7',
    },
    {
      title: 'Student Dashboard 📊',
      desc: 'Check recent news, access quick links, and track your active course applications in one tap.',
      indicator: '2 of 7',
    },
    {
      title: 'Financials & Fees 💳',
      desc: 'Easily pay digital student fees online, track outstanding balances, and download official receipts.',
      indicator: '3 of 7',
    },
    {
      title: 'Academics & Study Guides 📚',
      desc: 'Access registered program units, view timetables, and monitor academic terms.',
      indicator: '4 of 7',
    },
    {
      title: 'Official Downloads 📥',
      desc: 'Download your signed admission letter or fee structure sheets as formal PDF files.',
      indicator: '5 of 7',
    },
    {
      title: 'Announcements 🔔',
      desc: 'Receive direct updates, safety alerts, and administrative messages from your Center Manager.',
      indicator: '6 of 7',
    },
    {
      title: 'Onboarding Complete! 🎉',
      desc: 'You are now ready to make the most of your portal! Click Done to start using the app.',
      indicator: '7 of 7',
    }
  ]

  const handleNextTour = () => {
    if (onboardingStep < 6) {
      setOnboardingStep(onboardingStep + 1)
    } else {
      handleCompleteTour()
    }
  }

  const handlePrevTour = () => {
    if (onboardingStep > 0) {
      setOnboardingStep(onboardingStep - 1)
    }
  }

  const handleCompleteTour = () => {
    if (user?.admission_number) {
      localStorage.setItem(`vtc_onboarded_${user.admission_number}`, 'true')
    }
    setOnboardingStep(-1)
  }

  const handleLogout = async () => {
    await logout()
    navigate('/student/login')
  }

  const closeSidebar = () => setSidebarOpen(false)

  const sidebar = (
    <aside className={`ssp-sidebar${sidebarOpen ? ' ssp-sidebar--open' : ''}`}>
      {/* Brand */}
      <div className="ssp-sidebar__brand">
        <Link to="/" className="ssp-sidebar__brand-link" onClick={closeSidebar}>
          <div className="ssp-sidebar__badge">TT</div>
          <div>
            <p className="ssp-sidebar__county">Taita Taveta County</p>
            <p className="ssp-sidebar__portal">Student Portal</p>
          </div>
        </Link>
        <button className="ssp-sidebar__close" onClick={closeSidebar} aria-label="Close menu">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* User chip */}
      {isAuthenticated && (
        <div className="ssp-sidebar__user">
          <div className="ssp-sidebar__avatar">{(user?.full_name ?? 'S').charAt(0).toUpperCase()}</div>
          <div className="ssp-sidebar__user-info">
            <p className="ssp-sidebar__user-name">{user?.full_name}</p>
            {user?.admission_number && (
              <p className="ssp-sidebar__user-adm">{user.admission_number}</p>
            )}
          </div>
        </div>
      )}

      {onboardingStep === 0 && (
        <SidebarGuideComment
          stepIndex={0}
          currentStep={onboardingStep}
          title={tourSteps[0].title}
          desc={tourSteps[0].desc}
          indicator={tourSteps[0].indicator}
          onPrev={handlePrevTour}
          onNext={handleNextTour}
          onSkip={handleCompleteTour}
        />
      )}

      <nav className="ssp-nav">
        {/* Dashboard */}
        <NavItem to="/student/dashboard" onClose={closeSidebar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
          </svg>
          Dashboard
        </NavItem>

        {onboardingStep === 1 && (
          <SidebarGuideComment
            stepIndex={1}
            currentStep={onboardingStep}
            title={tourSteps[1].title}
            desc={tourSteps[1].desc}
            indicator={tourSteps[1].indicator}
            onPrev={handlePrevTour}
            onNext={handleNextTour}
            onSkip={handleCompleteTour}
          />
        )}

        {/* Financials */}
        <NavGroup
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
            </svg>
          }
          label="Financials"
        >
          <SubItem to="/student/financials/pay-fee" onClose={closeSidebar}>Pay Fee</SubItem>
          <SubItem to="/student/financials/receipts" onClose={closeSidebar}>Payment Receipts</SubItem>
        </NavGroup>

        {onboardingStep === 2 && (
          <SidebarGuideComment
            stepIndex={2}
            currentStep={onboardingStep}
            title={tourSteps[2].title}
            desc={tourSteps[2].desc}
            indicator={tourSteps[2].indicator}
            onPrev={handlePrevTour}
            onNext={handleNextTour}
            onSkip={handleCompleteTour}
          />
        )}

        {/* Academics */}
        <NavGroup
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
            </svg>
          }
          label="Academics"
          badge={user?.academic_stage ?? undefined}
        >
          <SubItem to="/student/academics" onClose={closeSidebar}>Overview</SubItem>
          <SubItem to="/student/academics/course-units" onClose={closeSidebar}>Course Units</SubItem>
        </NavGroup>

        {onboardingStep === 3 && (
          <SidebarGuideComment
            stepIndex={3}
            currentStep={onboardingStep}
            title={tourSteps[3].title}
            desc={tourSteps[3].desc}
            indicator={tourSteps[3].indicator}
            onPrev={handlePrevTour}
            onNext={handleNextTour}
            onSkip={handleCompleteTour}
          />
        )}

        {/* Downloads */}
        <NavGroup
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
          }
          label="Downloads"
        >
          <SubItem to="/student/downloads/admission-letter" onClose={closeSidebar}>Admission Letter</SubItem>
          <SubItem to="/student/downloads/fee-structure" onClose={closeSidebar}>Fee Structure</SubItem>
        </NavGroup>

        {onboardingStep === 4 && (
          <SidebarGuideComment
            stepIndex={4}
            currentStep={onboardingStep}
            title={tourSteps[4].title}
            desc={tourSteps[4].desc}
            indicator={tourSteps[4].indicator}
            onPrev={handlePrevTour}
            onNext={handleNextTour}
            onSkip={handleCompleteTour}
          />
        )}

        {/* Account */}
        <NavItem to="/student/change-password" onClose={closeSidebar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
          </svg>
          Change Password
        </NavItem>

        {/* Announcements */}
        <NavItem to="/student/announcements" onClose={closeSidebar}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          Announcements
        </NavItem>

        {onboardingStep === 5 && (
          <SidebarGuideComment
            stepIndex={5}
            currentStep={onboardingStep}
            title={tourSteps[5].title}
            desc={tourSteps[5].desc}
            indicator={tourSteps[5].indicator}
            onPrev={handlePrevTour}
            onNext={handleNextTour}
            onSkip={handleCompleteTour}
          />
        )}

        {onboardingStep === 6 && (
          <SidebarGuideComment
            stepIndex={6}
            currentStep={onboardingStep}
            title={tourSteps[6].title}
            desc={tourSteps[6].desc}
            indicator={tourSteps[6].indicator}
            onPrev={handlePrevTour}
            onNext={handleNextTour}
            onSkip={handleCompleteTour}
          />
        )}

        {/* Sign out */}
        {isAuthenticated && (
          <>
            <div className="ssp-nav-divider" />
            <button className="ssp-nav-signout" onClick={handleLogout}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Sign Out
            </button>
          </>
        )}
      </nav>
    </aside>
  )

  // Non-authenticated pages (e.g. apply, track used without login) — simple layout
  if (!isAuthenticated) {
    return (
      <div className="student-shell">
        <header className="student-header">
          <div className="student-header__brand">
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '.85rem', textDecoration: 'none', color: 'inherit' }}>
              <div className="student-header__badge">TT</div>
              <div>
                <p className="student-header__county">Taita Taveta County</p>
                <p className="student-header__subtitle">VTC Student Portal</p>
              </div>
            </Link>
          </div>
          <Link to="/" className="student-header__back">← Home</Link>
        </header>
        <main className="student-content">{children}</main>
        <footer className="student-footer">
          <p>© {new Date().getFullYear()} Taita Taveta County Government · VTC Programme</p>
        </footer>
      </div>
    )
  }

  return (
    <div className="ssp-shell">
      {/* Top bar */}
      <header className="ssp-topbar">
        <button className="ssp-topbar__hamburger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
          <span /><span /><span />
        </button>
        <div className="ssp-topbar__brand">
          <span className="ssp-topbar__badge">TT</span>
          <span className="ssp-topbar__title">VTC Student Portal</span>
        </div>
        <div className="ssp-topbar__right">
          <span className="ssp-topbar__user">{user?.full_name}</span>
        </div>
      </header>

      <div className="ssp-body">
        {/* Overlay for mobile */}
        {sidebarOpen && <div className="ssp-overlay" onClick={closeSidebar} />}

        {sidebar}

        <main className="ssp-main">{children}</main>
      </div>
    </div>
  )
}
