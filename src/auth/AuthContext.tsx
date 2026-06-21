/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { AuthUser, LoginCredentials, UserRole } from '../types'
import { authApi } from '../api/auth.api'

export interface OtpChallenge {
  session_token: string
  phone_hint:    string
}

interface AuthState {
  user:            AuthUser | null
  loading:         boolean
  /** Returns OtpChallenge when OTP is required; resolves void when done (future use). */
  login:           (creds: LoginCredentials) => Promise<OtpChallenge>
  /** Complete login by verifying the OTP. Sets user + token on success. */
  verifyOtp:       (session_token: string, otp: string) => Promise<void>
  /** Re-send OTP. Returns updated phone_hint. */
  resendOtp:       (session_token: string) => Promise<string>
  /** Student login via admission number + password (local DB). */
  studentLogin:    (admissionNumber: string, password: string) => Promise<void>
  logout:          () => Promise<void>
  hasRole:         (...roles: UserRole[]) => boolean
  isAuthenticated: boolean
  completePasswordChange: (updatedUser?: AuthUser, token?: string) => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored = localStorage.getItem('vtc_user')
      return stored ? (JSON.parse(stored) as AuthUser) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)

  // Re-validate token on mount
  useEffect(() => {
    const token = localStorage.getItem('vtc_token')
    if (!token) return
    const isBackground = !!user
    if (!isBackground) {
      setLoading(true)
    }
    authApi
      .me()
      .then((u) => {
        setUser(u)
        localStorage.setItem('vtc_user', JSON.stringify(u))
      })
      .catch(() => {
        localStorage.removeItem('vtc_token')
        localStorage.removeItem('vtc_user')
        setUser(null)
      })
      .finally(() => {
        if (!isBackground) {
          setLoading(false)
        }
      })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (creds: LoginCredentials): Promise<OtpChallenge> => {
    setLoading(true)
    try {
      const res = await authApi.login(creds)
      // Server always returns otp_required in the new flow
      return {
        session_token: res.session_token!,
        phone_hint:    res.phone_hint!,
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const verifyOtp = useCallback(async (session_token: string, otp: string) => {
    setLoading(true)
    try {
      const res = await authApi.verifyOtp(session_token, otp)
      localStorage.setItem('vtc_token', res.access_token!)
      localStorage.setItem('vtc_user', JSON.stringify(res.user))
      setUser(res.user!)
    } finally {
      setLoading(false)
    }
  }, [])

  const resendOtp = useCallback(async (session_token: string): Promise<string> => {
    const res = await authApi.resendOtp(session_token)
    return res.phone_hint
  }, [])

  const studentLogin = useCallback(async (admissionNumber: string, password: string) => {
    setLoading(true)
    try {
      const res = await authApi.studentLogin(admissionNumber, password)
      localStorage.setItem('vtc_token', res.access_token!)
      localStorage.setItem('vtc_user', JSON.stringify(res.user))
      setUser(res.user!)
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // ignore server errors on logout
    } finally {
      localStorage.removeItem('vtc_token')
      localStorage.removeItem('vtc_user')
      setUser(null)
    }
  }, [])

  const completePasswordChange = useCallback((updatedUser?: AuthUser, token?: string) => {
    if (token) {
      localStorage.setItem('vtc_token', token)
    }
    if (updatedUser) {
      localStorage.setItem('vtc_user', JSON.stringify(updatedUser))
      setUser(updatedUser)
    } else {
      setUser((prev) => {
        if (!prev) return null
        const updated = { ...prev, must_change_password: false }
        localStorage.setItem('vtc_user', JSON.stringify(updated))
        return updated
      })
    }
  }, [])

  const hasRole = useCallback(
    (...roles: UserRole[]) => {
      if (!user) return false
      const userRoles = user.roles ?? []
      // System Manager is a super-admin — passes all role checks
      if (userRoles.includes('System Manager')) return true
      return roles.some((r) => userRoles.includes(r))
    },
    [user],
  )

  return (
    <AuthContext.Provider
      value={{ user, loading, login, verifyOtp, resendOtp, studentLogin, logout, hasRole, isAuthenticated: !!user, completePasswordChange }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
