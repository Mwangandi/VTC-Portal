import { Layout } from '../components/Layout/Layout'

export function UnauthorizedPage() {
  return (
    <Layout>
      <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <h2 style={{ color: 'var(--secondary)' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-muted)', marginTop: '.5rem' }}>
          You do not have permission to view this page.
        </p>
      </div>
    </Layout>
  )
}
