import client from './client'

export interface LocalUser {
  id: number
  full_name: string
  email: string
  admission_number?: string
  phone?: string
  role: string
  enabled: boolean
  created_at: string
  updated_at: string
}

export interface CreateUserPayload {
  full_name: string
  email: string
  admission_number?: string
  phone?: string
  role?: string
  password: string
}

export interface VtcManager {
  name: string
  manager_name: string
  email_address: string
  phone_number: string
  vtc_center: string
  status: string
  user: string
  creation: string
}

export interface CreateVtcManagerPayload {
  manager_name: string
  email_address: string
  personal_number: string
  phone_number: string
  vtc_center: string
}

export const usersApi = {
  list:   ()                      => client.get<LocalUser[]>('/users').then((r) => r.data),
  create: (dto: CreateUserPayload) => client.post<LocalUser>('/users', dto).then((r) => r.data),
  toggle: (id: number)            => client.patch<LocalUser>(`/users/${id}/toggle`).then((r) => r.data),
  remove: (id: number)            => client.delete(`/users/${id}`),

  // VTC Managers
  listVtcManagers: () => client.get<VtcManager[]>('/users/vtc-managers').then((r) => r.data),
  createVtcManager: (dto: CreateVtcManagerPayload) => client.post<VtcManager>('/users/vtc-managers', dto).then((r) => r.data),
  getStaffByPersonalNumber: (personalNumber: string) => client.get<any>(`/users/staff/by-personal-number/${encodeURIComponent(personalNumber)}`).then((r) => r.data),
  changePassword: (email: string, password: string) => client.patch<any>(`/users/staff/${encodeURIComponent(email)}/password`, { password }).then((r) => r.data),

  // Register existing student with preexisting admission number
  registerStudent: (formData: FormData) => client.post<any>('/admin/register-student', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data),
}
