import client from './client'

export interface Announcement {
  id: number | string
  title: string
  body: string
  images: string
  author: string
  published: boolean
  created_at: string
  updated_at: string
}

export interface AnnouncementPayload {
  title: string
  body: string
  images?: string
  published?: boolean
}

export const announcementsApi = {
  /** Public — no auth */
  listPublic: () =>
    client.get<Announcement[]>('/announcements').then((r) => r.data),

  /** Staff — requires auth */
  listAll: () =>
    client.get<Announcement[]>('/admin/announcements').then((r) => r.data),
  create: (dto: AnnouncementPayload) =>
    client.post<Announcement>('/admin/announcements', dto).then((r) => r.data),
  update: (id: number | string, dto: Partial<AnnouncementPayload>) =>
    client.patch<Announcement>(`/admin/announcements/${id}`, dto).then((r) => r.data),
  remove: (id: number | string) =>
    client.delete(`/admin/announcements/${id}`),

  /** Upload a single image; returns { url: string } */
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    return client
      .post<{ url: string }>('/admin/announcements/upload-image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
}
