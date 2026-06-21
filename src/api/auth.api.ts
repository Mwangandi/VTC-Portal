import client from './client'
import type { AuthResponse, LoginCredentials, AuthUser } from '../types'

export const authApi = {
  login: (creds: LoginCredentials) =>
    client.post<AuthResponse>('/auth/login', creds).then((r) => r.data),

  studentLogin: (admissionNumber: string, password: string) =>
    client.post<AuthResponse>('/auth/student-login', { admissionNumber, password }).then((r) => r.data),

  verifyOtp: (session_token: string, otp: string) =>
    client.post<AuthResponse>('/auth/verify-otp', { session_token, otp }).then((r) => r.data),

  resendOtp: (session_token: string) =>
    client.post<{ phone_hint: string }>('/auth/resend-otp', { session_token }).then((r) => r.data),

  logout: () => client.post('/auth/logout').then((r) => r.data),

  me: () => client.get<AuthUser>('/auth/me').then((r) => r.data),

  changePassword: (currentPassword: string, newPassword: string) =>
    client.patch<AuthResponse>('/auth/change-password', { currentPassword, newPassword }).then((r) => r.data),
}

