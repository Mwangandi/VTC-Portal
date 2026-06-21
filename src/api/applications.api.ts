import client from './client'
import type { VTCApplication, ApplicationStatus } from '../types'

export const applicationsApi = {
  /** Submit a new application – multipart/form-data with two file fields */
  submit: (formData: FormData) =>
    client.post<VTCApplication>('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  /** Get a single application by reference (public) */
  get: (name: string) =>
    client.get<VTCApplication>(`/applications/${encodeURIComponent(name)}`).then((r) => r.data),

  /** Student: list own applications */
  listOwn: () =>
    client.get<VTCApplication[]>('/applications/student/me').then((r) => r.data),

  /** Admin: list all applications with optional filters */
  adminList: (params?: { status?: ApplicationStatus; vtc_center?: string; page?: number }) =>
    client.get<{ data: VTCApplication[]; total: number }>('/admin/applications', { params }).then((r) => r.data),

  /** Admin: update application status */
  updateStatus: (name: string, status: ApplicationStatus) =>
    client.patch<VTCApplication>(`/admin/applications/${encodeURIComponent(name)}/status`, { status }).then((r) => r.data),
}
