import { useState, useRef, useEffect } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

interface Props {
  children: React.ReactNode
}

const NAV_LINKS = [
  { label: 'Home',          to: '/'             },
  { label: 'About',         to: '/about'        },
  {
    label: 'Admissions',
    to:    '/admissions',
    children: [
      { label: 'VTC Application Form', to: '/vtc-application' },
      { label: 'Track Application',    to: '/track'           },
    ],
  },
  { label: 'Programmes',    to: '/programmes'   },
  { label: 'Announcements', to: '/announcements'},
  { label: 'VTCs',          to: '/vtcs'         },
]

export function PublicLayout({ children }: Props) {
  const [menuOpen, setMenuOpen]       = useState(false)
  const [dropdownOpen, setDropdown]   = useState(false)
  const dropRef                       = useRef<HTMLLIElement>(null)
  const navigate                      = useNavigate()
  const { isAuthenticated, user, logout } = useAuth()
  const isStudent = user?.roles.includes('Student') ?? false

  const handleLogout = async () => {
    await logout()
    navigate(isStudent ? '/student/login' : '/staff/login')
  }

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropdown(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div className="pub-shell">
      {/* ── Main nav ── */}
      <header className="pub-nav">
        <div className="pub-nav__inner">
          {/* Brand */}
          <Link to="/" className="pub-nav__brand">
            <img src="/logo.png" alt="Taita Taveta County" className="pub-nav__logo" />
            <div className="pub-nav__brand-text">
              <span className="pub-nav__county">Taita Taveta County</span>
              <span className="pub-nav__subtitle">VTC Portal</span>
            </div>
          </Link>

          {/* Desktop links */}
          <ul className="pub-nav__links">
            {NAV_LINKS.map((link) =>
              link.children ? (
                <li key={link.label} ref={dropRef} className="pub-nav__item pub-nav__item--drop">
                  <button
                    className={`pub-nav__link pub-nav__drop-btn${dropdownOpen ? ' pub-nav__link--open' : ''}`}
                    onClick={() => setDropdown((o) => !o)}
                  >
                    {link.label}
                    <span className="pub-nav__caret">▾</span>
                  </button>
                  {dropdownOpen && (
                    <ul className="pub-nav__dropdown">
                      {link.children.map((c) => (
                        <li key={c.to}>
                          <Link
                            to={c.to}
                            className="pub-nav__dropdown-item"
                            onClick={() => { setDropdown(false); setMenuOpen(false) }}
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={link.label} className="pub-nav__item">
                  <NavLink
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) => `pub-nav__link${isActive ? ' pub-nav__link--active' : ''}`}
                  >
                    {link.label}
                  </NavLink>
                </li>
              )
            )}
          </ul>

          {/* Auth: sign-in links or signed-in user + sign-out */}
          {!isAuthenticated ? (
            <div className="pub-nav__auth">
              <NavLink to="/student/login" className="pub-nav__auth-link">Student Sign In</NavLink>
              <NavLink to="/staff/login" className="pub-nav__auth-link pub-nav__auth-link--staff">Staff Sign In</NavLink>
            </div>
          ) : (
            <div className="pub-nav__auth">
              {isStudent ? (
                <NavLink to="/student/dashboard" className="pub-nav__auth-link pub-nav__auth-link--staff" style={{ marginRight: '0.25rem' }}>
                  Student Portal
                </NavLink>
              ) : (
                <NavLink to="/staff/dashboard" className="pub-nav__auth-link pub-nav__auth-link--staff" style={{ marginRight: '0.25rem' }}>
                  Staff Dashboard
                </NavLink>
              )}
              <span className="pub-nav__auth-user">{user?.full_name || user?.username}</span>
              <button className="pub-nav__auth-signout" onClick={handleLogout}>Sign Out</button>
            </div>
          )}

          {/* Apply Now CTA */}
          <button
            className="pub-nav__apply-btn"
            onClick={() => navigate('/vtc-application')}
          >
            Apply Now
          </button>

          {/* Hamburger */}
          <button
            className={`pub-nav__hamburger${menuOpen ? ' pub-nav__hamburger--open' : ''}`}
            aria-label="Toggle menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span /><span /><span />
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="pub-nav__mobile">
            {NAV_LINKS.map((link) => (
              <div key={link.label}>
                <Link
                  to={link.to}
                  className="pub-nav__mobile-link"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
                {link.children?.map((c) => (
                  <Link
                    key={c.to}
                    to={c.to}
                    className="pub-nav__mobile-link pub-nav__mobile-link--sub"
                    onClick={() => setMenuOpen(false)}
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            ))}
            {!isAuthenticated ? (
              <>
                <Link to="/student/login" className="pub-nav__mobile-link" onClick={() => setMenuOpen(false)}>Student Sign In</Link>
                <Link to="/staff/login"   className="pub-nav__mobile-link" onClick={() => setMenuOpen(false)}>Staff Sign In</Link>
              </>
            ) : (
              <div className="pub-nav__mobile-signout">
                {isStudent ? (
                  <Link to="/student/dashboard" className="pub-nav__mobile-link" style={{ fontWeight: 'bold', color: 'var(--primary)' }} onClick={() => setMenuOpen(false)}>
                    Go to Student Portal
                  </Link>
                ) : (
                  <Link to="/staff/dashboard" className="pub-nav__mobile-link" style={{ fontWeight: 'bold', color: 'var(--primary)' }} onClick={() => setMenuOpen(false)}>
                    Go to Staff Dashboard
                  </Link>
                )}
                <span className="pub-nav__mobile-user">{user?.full_name || user?.username}</span>
                <button
                  className="pub-nav__mobile-link pub-nav__mobile-link--signout"
                  onClick={() => { setMenuOpen(false); handleLogout() }}
                >
                  Sign Out
                </button>
              </div>
            )}
            
            <button
              className="pub-nav__apply-btn"
              style={{ margin: '1rem 0 0.5rem 0', width: '100%' }}
              onClick={() => { setMenuOpen(false); navigate('/vtc-application') }}
            >
              Apply Now
            </button>
          </div>
        )}
      </header>

      {/* ── Page content ── */}
      <main className="pub-main">{children}</main>

      {/* ── Footer ── */}
      <footer className="pub-footer">
        <div className="pub-footer__inner">
          <div className="pub-footer__brand">
            <img src="/logo.png" alt="Taita Taveta County" style={{ height: 56, width: 'auto' }} />
            <div>
              <p style={{ fontWeight: 700, fontSize: '1rem' }}>Taita Taveta County Government</p>
              <p style={{ fontSize: '.85rem', opacity: .75, marginTop: '.25rem' }}>Vocational Training Centre Programme</p>
            </div>
          </div>
          <div className="pub-footer__links">
            <p className="pub-footer__heading">Quick Links</p>
            <Link to="/">Home</Link>
            <Link to="/about">About</Link>
            <Link to="/admissions">Admissions</Link>
            <Link to="/programmes">Programmes</Link>
            <Link to="/vtcs">VTCs</Link>
          </div>
          <div className="pub-footer__links">
            <p className="pub-footer__heading">Admissions</p>
            <Link to="/vtc-application">Apply Now</Link>
            <Link to="/track">Track Application</Link>
            <Link to="/student/login">Student Portal</Link>
            <Link to="/staff/login">Staff Portal</Link>
          </div>
          <div className="pub-footer__links">
            <p className="pub-footer__heading">Contact</p>
            <p>Taita Taveta County Government</p>
            <p>P.O Box 1, Wundanyi</p>
            <p>info@taitataveta.go.ke</p>
          </div>
        </div>
        <div className="pub-footer__bottom">
          <p>© {new Date().getFullYear()} Taita Taveta County Government · VTC Programme</p>
        </div>
      </footer>
    </div>
  )
}
