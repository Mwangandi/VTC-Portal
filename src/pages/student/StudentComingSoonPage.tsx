import { StudentLayout } from '../../components/Layout/StudentLayout'

interface Props {
  title: string
  description?: string
}

export function StudentComingSoonPage({ title, description }: Props) {
  return (
    <StudentLayout>
      <div style={{ maxWidth: 520, margin: '4rem auto', padding: '0 1.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚧</div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '.5rem' }}>{title}</h1>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.6 }}>
          {description ?? 'This feature is coming soon. Check back later.'}
        </p>
      </div>
    </StudentLayout>
  )
}
