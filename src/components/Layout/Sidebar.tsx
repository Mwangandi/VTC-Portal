import { NavLink } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'

interface Props {
  isOpen?: boolean
  onClose?: () => void
}

export function Sidebar({ isOpen, onClose }: Props) {
  const { hasRole } = useAuth()

  const isAdmin  = hasRole('System Manager')
  const isVtcAdm = hasRole('VTC Administrator')
  const isVtcMgr = hasRole('VTC Manager')

  return (
    <aside className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      {(isAdmin || isVtcAdm || isVtcMgr) && (
        <>
          <p className="sidebar__section-title">Administration</p>

          <NavLink to="/staff/dashboard" onClick={onClose} className={({ isActive }) => `sidebar__link${isActive ? ' active' : ''}`}>
            Dashboard
          </NavLink>

          <NavLink 
            to="/staff/applications" 
            onClick={onClose} 
            className={() => {
              const isActive = window.location.pathname === '/staff/applications';
              return `sidebar__link${isActive ? ' active' : ''}`;
            }}
          >
            Applications
          </NavLink>
          <div style={{ paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem', margin: '0.2rem 0 0.8rem 0' }}>
            <NavLink 
              to="/staff/applications?status=New" 
              onClick={onClose} 
              style={() => {
                const isTabActive = window.location.search === '?status=New';
                return {
                  fontSize: '0.825rem',
                  color: isTabActive ? '#0070f3' : 'var(--text-muted, #6c757d)',
                  fontWeight: isTabActive ? '600' : '400',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: isTabActive ? 'rgba(0, 112, 243, 0.08)' : 'transparent',
                };
              }}
            >
              • New
            </NavLink>
            <NavLink 
              to="/staff/applications?status=Pending Approval" 
              onClick={onClose} 
              style={() => {
                const isTabActive = window.location.search === '?status=Pending%20Approval' || window.location.search === '?status=Pending+Approval';
                return {
                  fontSize: '0.825rem',
                  color: isTabActive ? '#b68305' : 'var(--text-muted, #6c757d)',
                  fontWeight: isTabActive ? '600' : '400',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: isTabActive ? 'rgba(245, 166, 35, 0.08)' : 'transparent',
                };
              }}
            >
              • Pending Approval
            </NavLink>
            <NavLink 
              to="/staff/applications?status=Accepted" 
              onClick={onClose} 
              style={() => {
                const isTabActive = window.location.search === '?status=Accepted';
                return {
                  fontSize: '0.825rem',
                  color: isTabActive ? 'var(--primary, #1e6b3d)' : 'var(--text-muted, #6c757d)',
                  fontWeight: isTabActive ? '600' : '400',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: isTabActive ? 'rgba(30, 107, 61, 0.08)' : 'transparent',
                };
              }}
            >
              • Accepted
            </NavLink>
            <NavLink 
              to="/staff/applications?status=Rejected" 
              onClick={onClose} 
              style={() => {
                const isTabActive = window.location.search === '?status=Rejected';
                return {
                  fontSize: '0.825rem',
                  color: isTabActive ? '#d32f2f' : 'var(--text-muted, #6c757d)',
                  fontWeight: isTabActive ? '600' : '400',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: isTabActive ? 'rgba(255, 0, 0, 0.08)' : 'transparent',
                };
              }}
            >
              • Rejected
            </NavLink>
          </div>

          <NavLink 
            to="/staff/announcements?tab=list" 
            onClick={onClose} 
            className={() => {
              const isActive = window.location.pathname === '/staff/announcements';
              return `sidebar__link${isActive ? ' active' : ''}`;
            }}
          >
            Announcements
          </NavLink>
          <div style={{ paddingLeft: '1rem', display: 'flex', flexDirection: 'column', gap: '0.2rem', margin: '0.2rem 0 0.8rem 0' }}>
            <NavLink 
              to="/staff/announcements?tab=create" 
              onClick={onClose} 
              style={() => {
                const isTabActive = window.location.search === '?tab=create';
                return {
                  fontSize: '0.825rem',
                  color: isTabActive ? 'var(--primary)' : 'var(--text-muted, #6c757d)',
                  fontWeight: isTabActive ? '600' : '400',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: isTabActive ? 'rgba(30, 107, 61, 0.08)' : 'transparent',
                };
              }}
            >
              • Create Announcement
            </NavLink>
            <NavLink 
              to="/staff/announcements?tab=list" 
              onClick={onClose} 
              style={() => {
                const isTabActive = window.location.search === '?tab=list' || window.location.search === '';
                return {
                  fontSize: '0.825rem',
                  color: isTabActive ? 'var(--primary)' : 'var(--text-muted, #6c757d)',
                  fontWeight: isTabActive ? '600' : '400',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '6px',
                  textDecoration: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  background: isTabActive ? 'rgba(30, 107, 61, 0.08)' : 'transparent',
                };
              }}
            >
              • Created List
            </NavLink>
          </div>
        </>
      )}

      {isAdmin && (
        <>
          <p className="sidebar__section-title">System</p>

          <NavLink to="/staff/users" onClick={onClose} className={({ isActive }) => `sidebar__link${isActive ? ' active' : ''}`}>
            User Management
          </NavLink>
        </>
      )}
    </aside>
  )
}
