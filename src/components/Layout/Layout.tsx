import { useState } from 'react'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { useAuth } from '../../auth/AuthContext'

interface Props {
  children: React.ReactNode
  /** Hide sidebar (e.g. for the public Apply page) */
  noSidebar?: boolean
}

export function Layout({ children, noSidebar }: Props) {
  const { isAuthenticated } = useAuth()
  const showSidebar = isAuthenticated && !noSidebar
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="app-shell">
      <Header onMenuToggle={() => setSidebarOpen((o) => !o)} />
      <div className="app-body">
        {showSidebar && (
          <>
            {sidebarOpen && (
              <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
            )}
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          </>
        )}
        <main className="page-content">{children}</main>
      </div>
    </div>
  )
}
