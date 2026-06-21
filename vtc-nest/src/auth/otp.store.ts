import { Injectable } from '@nestjs/common'
import { randomInt, randomUUID } from 'crypto'

const TTL_MS       = 5 * 60 * 1_000   // 5 minutes
const MAX_ATTEMPTS = 3

export interface OtpSession {
  otp:       string
  expiresAt: number
  attempts:  number
  sid:       string
  username:  string
  full_name: string
  email:     string
  roles:     string[]
  mobile_no: string
  vtc_center?: string | null
}

@Injectable()
export class OtpStore {
  private readonly sessions = new Map<string, OtpSession>()

  /**
   * Create a new OTP session.
   * Returns the session_token (sent to client) and the OTP (sent via SMS).
   */
  create(data: Omit<OtpSession, 'otp' | 'expiresAt' | 'attempts'>): {
    session_token: string
    otp: string
  } {
    const otp           = randomInt(100_000, 999_999).toString()
    const session_token = randomUUID()

    this.sessions.set(session_token, {
      ...data,
      otp,
      expiresAt: Date.now() + TTL_MS,
      attempts:  0,
    })

    // Auto-evict after TTL to avoid memory growth
    setTimeout(() => this.sessions.delete(session_token), TTL_MS + 5_000)

    return { session_token, otp }
  }

  /**
   * Verify an OTP. Consumes the session on success.
   * Returns null when OTP is wrong, expired, or max attempts exceeded.
   */
  verify(session_token: string, otp: string): OtpSession | null {
    const entry = this.sessions.get(session_token)
    if (!entry || Date.now() > entry.expiresAt) {
      this.sessions.delete(session_token)
      return null
    }

    entry.attempts++
    if (entry.attempts > MAX_ATTEMPTS) {
      this.sessions.delete(session_token)
      return null
    }

    if (entry.otp !== otp.trim()) return null

    // Valid — consume session
    this.sessions.delete(session_token)
    return entry
  }

  /**
   * Rotate the OTP (for resend). Returns new OTP + masked phone, or null if expired.
   */
  rotate(session_token: string): { otp: string; mobile_no: string } | null {
    const entry = this.sessions.get(session_token)
    if (!entry || Date.now() > entry.expiresAt) {
      this.sessions.delete(session_token)
      return null
    }

    entry.otp       = randomInt(100_000, 999_999).toString()
    entry.expiresAt = Date.now() + TTL_MS
    entry.attempts  = 0
    return { otp: entry.otp, mobile_no: entry.mobile_no }
  }
}
