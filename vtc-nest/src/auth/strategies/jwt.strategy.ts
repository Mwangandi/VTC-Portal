import { Injectable } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'

export interface JwtPayload {
  sub: string
  username: string
  full_name: string
  email: string
  roles: string[]
  admission_number?: string | null
  vtc_center?: string | null
  vtc_course?: string | null
  academic_stage?: string | null
  admission_letter?: string | null
  /** Frappe session cookie – used to proxy staff API calls */
  sid: string
  must_change_password?: boolean
}

/** Shape attached to req.user after JWT verification */
export interface AuthenticatedUser {
  userId: string
  username: string
  full_name: string
  email: string
  roles: string[]
  admission_number?: string | null
  vtc_center?: string | null
  vtc_course?: string | null
  academic_stage?: string | null
  admission_letter?: string | null
  frappeSession: string
  must_change_password?: boolean
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET') ?? 'vtc-secret',
    })
  }

  validate(payload: JwtPayload): AuthenticatedUser {
    return {
      userId:          payload.sub,
      username:        payload.username,
      full_name:       payload.full_name,
      email:           payload.email,
      roles:           payload.roles ?? [],
      admission_number: payload.admission_number,
      vtc_center:      payload.vtc_center,
      vtc_course:      payload.vtc_course,
      academic_stage:  payload.academic_stage,
      admission_letter: payload.admission_letter,
      frappeSession:   payload.sid,
      must_change_password: payload.must_change_password,
    }
  }
}
