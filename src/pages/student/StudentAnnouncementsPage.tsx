import { useEffect, useState } from 'react'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { announcementsApi, type Announcement } from '../../api/announcements.api'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function StudentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading]             = useState(true)
  const [expanded, setExpanded]           = useState<number | string | null>(null)

  useEffect(() => {
    announcementsApi.listPublic()
      .then((list) => setAnnouncements(list.filter((a) => a.published)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <StudentLayout>
      <div className="ssp-page">
        <div className="ssp-page__header">
          <h1 className="ssp-page__title">Announcements</h1>
          <p className="ssp-page__sub">Latest news and notices from the VTC administration.</p>
        </div>

        {loading ? (
          <p className="student-dashboard__loading">Loading…</p>
        ) : announcements.length === 0 ? (
          <p className="student-dashboard__empty">No announcements at this time.</p>
        ) : (
          <div className="ssp-ann-list">
            {announcements.map((ann) => {
              const isOpen = expanded === ann.id
              const plainBody = ann.body.replace(/<[^>]+>/g, '')
              return (
                <div key={ann.id} className={`ssp-ann-card${isOpen ? ' ssp-ann-card--open' : ''}`}>
                  <div className="ssp-ann-card__header" onClick={() => setExpanded(isOpen ? null : ann.id)}>
                    <div className="ssp-ann-card__meta">
                      <span className="ssp-ann-card__author">{ann.author}</span>
                      <span className="ssp-ann-card__date">{formatDate(ann.created_at)}</span>
                    </div>
                    <h3 className="ssp-ann-card__title">{ann.title}</h3>
                    <svg
                      className={`ssp-ann-card__chevron${isOpen ? ' ssp-ann-card__chevron--open' : ''}`}
                      viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
                      strokeLinecap="round" strokeLinejoin="round"
                    >
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  </div>
                  {isOpen && (
                    <div className="ssp-ann-card__body">
                      <p>{plainBody}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  )
}
