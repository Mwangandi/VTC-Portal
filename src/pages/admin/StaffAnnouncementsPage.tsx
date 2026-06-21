import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Layout } from '../../components/Layout/Layout'
import { announcementsApi } from '../../api/announcements.api'
import type { Announcement } from '../../api/announcements.api'
import RichEditor from '../../components/ui/RichEditor'

interface ImagePreview {
  file: File
  previewUrl: string
}

export function StaffAnnouncementsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab                         = searchParams.get('tab') || 'list'
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading]             = useState(true)
  const [error, setError]                 = useState('')
  const [form, setForm]                   = useState({ title: '', body: '', published: true })
  const [bodyKey, setBodyKey]             = useState(0)           // forces editor reset
  const [imagePreviews, setImagePreviews] = useState<ImagePreview[]>([])
  const [saving, setSaving]               = useState(false)
  const [formError, setFormError]         = useState('')
  const fileInputRef                      = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setLoading(true)
    announcementsApi.listAll()
      .then(setAnnouncements)
      .catch(() => setError('Failed to load announcements.'))
      .finally(() => setLoading(false))
  }, [activeTab])

  function handleFilesChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    const previews: ImagePreview[] = files.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }))
    setImagePreviews((prev) => [...prev, ...previews])
    // reset input so the same file can be re-selected if removed
    e.target.value = ''
  }

  function removeImage(index: number) {
    setImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index].previewUrl)
      return prev.filter((_, i) => i !== index)
    })
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) {
      setFormError('Title is required.')
      return
    }
    const bodyText = form.body.replace(/<[^>]*>/g, '').trim()
    if (!bodyText) {
      setFormError('Body content is required.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      // 1. Upload images first, collect URLs
      const imageUrls: string[] = []
      for (const { file } of imagePreviews) {
        const result = await announcementsApi.uploadImage(file)
        imageUrls.push(result.url)
      }

      // 2. Create announcement with HTML body + image URLs
      await announcementsApi.create({
        ...form,
        images: JSON.stringify(imageUrls),
      })

      // 3. Reset form
      setForm({ title: '', body: '', published: true })
      setBodyKey((k) => k + 1)
      imagePreviews.forEach(({ previewUrl }) => URL.revokeObjectURL(previewUrl))
      setImagePreviews([])
      setSearchParams({ tab: 'list' })
    } catch {
      setFormError('Failed to create announcement.')
    } finally {
      setSaving(false)
    }
  }

  async function handleToggle(ann: Announcement) {
    try {
      const updated = await announcementsApi.update(ann.id, { published: !ann.published })
      setAnnouncements((prev) => prev.map((a) => (a.id === ann.id ? updated : a)))
    } catch { /* silent */ }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Delete this announcement?')) return
    try {
      await announcementsApi.remove(id)
      setAnnouncements((prev) => prev.filter((a) => a.id !== id))
    } catch { /* silent */ }
  }

  return (
    <Layout>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <h1>Announcements</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '.875rem', marginTop: '.25rem' }}>
          Fetch, publish, and manage announcements. Integrated with the Frappe instance database system.
        </p>
      </div>

      {/* Tabs navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid #e5e7eb', marginBottom: '1.5rem', paddingBottom: '0.5rem' }}>
        <button
          type="button"
          className="btn"
          onClick={() => setSearchParams({ tab: 'list' })}
          style={{
            background: activeTab === 'list' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'list' ? '#fff' : 'var(--text)',
            border: activeTab === 'list' ? '1px solid var(--primary)' : '1px solid #e5e7eb',
            fontSize: '.875rem',
            padding: '.4rem 1rem',
          }}
        >
          Created List ({announcements.length})
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => setSearchParams({ tab: 'create' })}
          style={{
            background: activeTab === 'create' ? 'var(--primary)' : 'transparent',
            color: activeTab === 'create' ? '#fff' : 'var(--text)',
            border: activeTab === 'create' ? '1px solid var(--primary)' : '1px solid #e5e7eb',
            fontSize: '.875rem',
            padding: '.4rem 1rem',
          }}
        >
          + Post Announcement
        </button>
      </div>

      {/* ── Wide post form ── */}
      {activeTab === 'create' && (
        <div className="card" style={{ marginBottom: '2rem' }}>
          <p className="card__title">New Announcement</p>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {formError && <div className="alert alert-error">{formError}</div>}

            {/* Title */}
            <div>
              <label className="form-label">Title</label>
              <input
                className="form-control"
                placeholder="e.g. January 2025 Intake Open"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </div>

            {/* Rich text body */}
            <div>
              <label className="form-label">Body</label>
              <RichEditor
                key={bodyKey}
                content={form.body}
                onChange={(html) => setForm((f) => ({ ...f, body: html }))}
                placeholder="Write your announcement details here…"
              />
            </div>

            {/* Image attachments */}
            <div>
              <label className="form-label">Images <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional, multiple)</span></label>

              {/* Previews */}
              {imagePreviews.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem', marginBottom: '.75rem' }}>
                  {imagePreviews.map(({ previewUrl }, i) => (
                    <div key={i} style={{ position: 'relative', width: 96, height: 96, borderRadius: 6, overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                      <img
                        src={previewUrl}
                        alt={`attachment-${i}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <button
                        type="button"
                        title="Remove"
                        onClick={() => removeImage(i)}
                        style={{
                          position: 'absolute', top: 2, right: 2,
                          width: 22, height: 22, borderRadius: '50%',
                          border: 'none', background: 'rgba(0,0,0,.6)', color: '#fff',
                          cursor: 'pointer', fontSize: 12, display: 'flex',
                          alignItems: 'center', justifyContent: 'center', lineHeight: 1,
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="btn"
                onClick={() => fileInputRef.current?.click()}
                style={{ fontSize: '.875rem' }}
              >
                + Add Images
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                style={{ display: 'none' }}
                onChange={handleFilesChange}
              />
            </div>

            {/* Publish toggle + submit */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '.75rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '.4rem', fontSize: '.875rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                />
                Publish immediately
              </label>
              <button type="submit" className="btn btn-primary" disabled={saving} style={{ minWidth: 160 }}>
                {saving ? 'Posting…' : 'Post Announcement'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Announcements list ── */}
      {activeTab === 'list' && (
        <>
          {loading && <p style={{ color: 'var(--text-muted)' }}>Loading…</p>}
          {error   && <div className="alert alert-error">{error}</div>}
          {!loading && !error && announcements.length === 0 && (
            <p style={{ color: 'var(--text-muted)' }}>No announcements yet. Choose "+ Post Announcement" above to publish one.</p>
          )}
          {!loading && !error && announcements.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {announcements.map((ann) => {
                const images: string[] = (() => { try { return JSON.parse(ann.images || '[]') } catch { return [] } })()
                return (
                  <div key={ann.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem', marginBottom: '.4rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.05rem' }}>{ann.title}</strong>
                        <span style={{
                          fontSize: '.72rem', fontWeight: 600, padding: '.15rem .5rem',
                          borderRadius: '12px', flexShrink: 0,
                          background: ann.published ? '#d4edda' : '#f8d7da',
                          color:      ann.published ? '#155724' : '#721c24',
                        }}>
                          {ann.published ? 'Published' : 'Draft'}
                        </span>
                      </div>
                      <div
                        className="announcement-body-preview"
                        dangerouslySetInnerHTML={{ __html: ann.body }}
                        style={{ fontSize: '.875rem', color: 'var(--text)', marginBottom: '.5rem' }}
                      />
                      {images.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem', marginBottom: '.5rem' }}>
                          {images.map((url, i) => (
                            <img
                              key={i}
                              src={url}
                              alt={`img-${i}`}
                              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 4, border: '1px solid #e5e7eb' }}
                            />
                          ))}
                        </div>
                      )}
                      <p style={{ fontSize: '.75rem', color: 'var(--text-muted)', margin: 0 }}>
                        By {ann.author} · {new Date(ann.created_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '.5rem', flexShrink: 0 }}>
                      <button className="btn btn-sm" onClick={() => handleToggle(ann)}>
                        {ann.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(ann.id)}>
                        Delete
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}
    </Layout>
  )
}

