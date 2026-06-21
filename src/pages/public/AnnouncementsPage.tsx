import { useEffect, useState } from 'react'
import { announcementsApi } from '../../api/announcements.api'
import type { Announcement } from '../../api/announcements.api'
import ImageCarousel from '../../components/ui/ImageCarousel'

export function AnnouncementsPage() {
  const [items, setItems]     = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')

  useEffect(() => {
    announcementsApi.listPublic()
      .then(setItems)
      .catch(() => setError('Failed to load announcements.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="page-hero page-hero--announcements">
        <div className="page-hero__content">
          <p className="hero__eyebrow">Latest Updates</p>
          <h1 className="page-hero__heading">Announcements</h1>
          <p className="page-hero__sub">
            News, updates, and notices from the Taita Taveta VTC Programme.
          </p>
        </div>
      </section>

      <section className="home-section">
        <div className="home-section__inner">
          {loading && <p style={{ color: 'var(--text-muted)' }}>Loading…</p>}
          {error   && <p style={{ color: 'red' }}>{error}</p>}
          {!loading && !error && items.length === 0 && (
            <p style={{ color: 'var(--text-muted)' }}>No announcements at this time. Check back soon.</p>
          )}
          {!loading && !error && items.length > 0 && (
            <div className="announcements-list">
              {items.map((item) => {
                const images: string[] = (() => { try { return JSON.parse(item.images || '[]') } catch { return [] } })()
                return (
                  <div key={item.id} className="announcement-card">
                    <span className="announcement-card__date">
                      {new Date(item.created_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                    <h3 className="announcement-card__title">{item.title}</h3>
                    <div
                      className="announcement-card__body announcement-body"
                      dangerouslySetInnerHTML={{ __html: item.body }}
                    />
                    {images.length > 0 && (
                      <ImageCarousel images={images} alt="Announcement image" />
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
