import { NavLink, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

interface Props {
  onMenuToggle?: () => void
}

export function Header({ onMenuToggle }: Props) {
  const { user, logout, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/staff/login')
  }

  return (
    <header className="header">
      {isAuthenticated && (
        <button className="header__hamburger" onClick={onMenuToggle} aria-label="Toggle menu">
          <span /><span /><span />
        </button>
      )}

      <Link to="/" className="header__logo" style={{ textDecoration: 'none', color: 'inherit' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: '#1e6b3d', fontWeight: 900, fontSize: '1.1rem' }}>TT</span>
        </div>
        <div className="header__title">
          <span>Taita Taveta County</span>
          <span>VTC Staff Portal</span>
        </div>
      </Link>

      <div className="header__spacer" />

      <nav className="header__nav">
        {!isAuthenticated && (
          <NavLink to="/" className={({ isActive }) => isActive ? 'active' : ''}>
            Home
          </NavLink>
        )}
        {!isAuthenticated && (
          <NavLink to="/apply" className={({ isActive }) => isActive ? 'active' : ''}>
            Student Portal
          </NavLink>
        )}
        {isAuthenticated && (
          <>
            <NavLink to="/staff/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
              Dashboard
            </NavLink>
            <NavLink to="/staff/applications" className={({ isActive }) => isActive ? 'active' : ''}>
              Applications
            </NavLink>
          </>
        )}
      </nav>

      <div className="header__user">
        {isAuthenticated ? (
          <>
            <span className="header__user-name">{user?.full_name ?? user?.username}</span>
            <button className="header__user-btn" onClick={handleLogout}>
              Sign out
            </button>
          </>
        ) : (
          <NavLink to="/staff/login">
            <button className="header__user-btn">Sign in</button>
          </NavLink>
        )}
      </div>
    </header>
  )
}
