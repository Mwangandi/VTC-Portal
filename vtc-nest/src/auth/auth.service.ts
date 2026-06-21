import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { FrappeService } from '../frappe/frappe.service'
import { OtpStore } from './otp.store'
import { SmsService } from './sms.service'
import { PrismaService } from '../prisma/prisma.service'

interface HasRoleRow {
  role: string
}

interface FrappeUserDoc {
  full_name:  string
  email:      string
  mobile_no?: string
  /** Embedded child table – present when fetching own User doc with session */
  roles?: HasRoleRow[]
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name)

  constructor(
    private readonly frappe: FrappeService,
    private readonly jwt:    JwtService,
    private readonly otp:    OtpStore,
    private readonly sms:    SmsService,
    private readonly prisma: PrismaService,
  ) {}

  async login(username: string, password: string) {
    // ── Step 1: Authenticate against Frappe, get sid cookie ──────
    const sid = await this.frappe.loginWithCredentials(username, password)

    // ── Step 2: Fetch User doc with the user's own session ───────
    const user = await this.frappe.getDoc<FrappeUserDoc>('User', username, sid)

    const full_name = user.full_name ?? username
    const email     = user.email     ?? username
    const roles     = (user.roles ?? []).map((r) => r.role)
    const mobile_no = (user.mobile_no ?? '').trim()

    if (!mobile_no) {
      throw new HttpException(
        'No mobile number on file. Ask your administrator to add a phone number to your Frappe account before logging in.',
        HttpStatus.UNPROCESSABLE_ENTITY,
      )
    }

    // Lookup County Staff record to see if they are a County Staff and get their designation
    let devVtcCenter: string | null = null;
    let designation: string | null = null;
    try {
      const staffList = await this.frappe.listDocs<any>('County Staff', {
        filters: JSON.stringify([['user', '=', username]]),
        fields: JSON.stringify(['name', 'designation', 'phone_number', 'user']),
      });
      if (staffList && staffList.length > 0) {
        designation = staffList[0].designation;
      } else {
        const staffListByEmail = await this.frappe.listDocs<any>('County Staff', {
          filters: JSON.stringify([['email_address', '=', email]]),
          fields: JSON.stringify(['name', 'designation', 'phone_number', 'user']),
        });
        if (staffListByEmail && staffListByEmail.length > 0) {
          designation = staffListByEmail[0].designation;
        }
      }
    } catch (err: any) {
      this.logger.error(`[AuthService] Error querying County Staff: ${err.message}`);
    }

    // List of ICT roles
    const ictRoles = [
      'ICT Director',
      'Deputy ICT Director',
      'Chief ICT Director',
      'Senior ICT Director',
      'ICT I',
      'ICT II',
      'ICT III',
    ];

    if (designation && ictRoles.includes(designation)) {
      if (!roles.includes('System Manager')) {
        roles.push('System Manager');
      }
    }

    if (designation === 'VTC Manager') {
      if (!roles.includes('VTC Manager')) {
        roles.push('VTC Manager');
      }
    }

    // Role linking check for VTC Manager
    if (roles.includes('VTC Manager')) {
      let isLinked = false;

      // Check VTC Manager doc first
      try {
        const vtcManagers = await this.frappe.listDocs<any>('VTC Manager', {
          filters: JSON.stringify([['user', '=', username]]),
          fields: JSON.stringify(['name', 'vtc_center', 'email_address', 'status']),
        });
        if (vtcManagers && vtcManagers.length > 0) {
          const matched = vtcManagers.find(vm => vm.status === 'Active' || !vm.status);
          const activeVm = matched || vtcManagers[0];
          if (activeVm && activeVm.vtc_center) {
            devVtcCenter = activeVm.vtc_center;
            isLinked = true;
          }
        }
      } catch (err) {}

      // Fallback: Check by email address in VTC Manager doc
      if (!isLinked) {
        try {
          const vtcManagers = await this.frappe.listDocs<any>('VTC Manager', {
            filters: JSON.stringify([['email_address', '=', email]]),
            fields: JSON.stringify(['name', 'vtc_center', 'status']),
          });
          if (vtcManagers && vtcManagers.length > 0) {
            const matched = vtcManagers.find(vm => vm.status === 'Active' || !vm.status);
            const activeVm = matched || vtcManagers[0];
            if (activeVm && activeVm.vtc_center) {
              devVtcCenter = activeVm.vtc_center;
              isLinked = true;
            }
          }
        } catch (err) {}
      }

      // Second Fallback: Check VTC Centre fields directly by manager email
      if (!isLinked) {
        try {
          const vtcCentres = await this.frappe.listDocs<any>('VTC Centre', {
            filters: JSON.stringify([['vtc_manager_email', '=', email]]),
            fields: JSON.stringify(['name']),
          });
          if (vtcCentres && vtcCentres.length > 0) {
            devVtcCenter = vtcCentres[0].name;
            isLinked = true;
          }
        } catch (err) {}
      }

      if (!isLinked) {
        throw new HttpException('Check permissions', HttpStatus.FORBIDDEN);
      }
    }

    // ── Step 3: Generate OTP, store session, send via SMS ────────
    const { session_token, otp } = this.otp.create({
      sid, username, full_name, email, roles, mobile_no, vtc_center: devVtcCenter
    })

    await this.sms.send(
      mobile_no,
      `Your VTC Staff Portal OTP is: ${otp}. Valid for 5 minutes. Do not share this code.`,
    )

    return {
      status:        'otp_required' as const,
      session_token,
      phone_hint:    this.maskPhone(mobile_no),
    }
  }

  async verifyOtp(session_token: string, otpCode: string) {
    const session = this.otp.verify(session_token, otpCode)
    if (!session) {
      throw new HttpException('Invalid or expired OTP. Please try again.', HttpStatus.UNAUTHORIZED)
    }

    const { sid, username, full_name, email, roles, vtc_center } = session
    const payload      = { sub: username, username, full_name, email, roles, sid, vtc_center }
    const access_token = this.jwt.sign(payload)

    return {
      access_token,
      user: { username, full_name, email, roles, vtc_center },
    }
  }

  async resendOtp(session_token: string) {
    const result = this.otp.rotate(session_token)
    if (!result) {
      throw new HttpException(
        'Session expired. Please log in again.',
        HttpStatus.GONE,
      )
    }
    await this.sms.send(
      result.mobile_no,
      `Your VTC Staff Portal OTP is: ${result.otp}. Valid for 5 minutes. Do not share this code.`,
    )
    return { phone_hint: this.maskPhone(result.mobile_no) }
  }

  private maskPhone(phone: string): string {
    const digits = phone.replace(/[^\d]/g, '')
    if (digits.length < 4) return '****'
    return '*'.repeat(Math.max(0, digits.length - 4)) + digits.slice(-4)
  }

  // ── Student login (via Frappe authentication with 100% remote fetch) ──
  async studentLogin(admissionNumber: string, password: string) {
    let studentDoc: any = null;
    
    try {
      const candidates = await this.frappe.listDocs<any>('VTC Student', {
        filters: JSON.stringify([['email', '=', admissionNumber]]),
        fields: JSON.stringify(['name', 'email', 'admission_number', 'student_name', 'vtc_center', 'course', 'current_academic_status', 'phone_number', 'status', 'admission_letter']),
        limit_page_length: 1,
      });
      if (candidates && candidates.length > 0) {
        studentDoc = candidates[0];
      }
    } catch {}

    if (!studentDoc) {
      try {
        const candidates = await this.frappe.listDocs<any>('VTC Student', {
          filters: JSON.stringify([['admission_number', '=', admissionNumber]]),
          fields: JSON.stringify(['name', 'email', 'admission_number', 'student_name', 'vtc_center', 'course', 'current_academic_status', 'phone_number', 'status', 'admission_letter']),
          limit_page_length: 1,
      });
        if (candidates && candidates.length > 0) {
          studentDoc = candidates[0];
        }
      } catch {}
    }

    if (studentDoc && studentDoc.status === 'Disabled') {
      throw new HttpException('Your account has been disabled. Contact your administrator.', HttpStatus.FORBIDDEN)
    }

    const loginUsername = studentDoc ? studentDoc.email : admissionNumber;
    let sid: string | null = null
    try {
      sid = await this.frappe.loginWithCredentials(loginUsername, password)
      this.logger.log(`[AUTH] Student successfully authenticated via Frappe for ${loginUsername}`)
    } catch (err: any) {
      throw new HttpException('Invalid email, admission number or password', HttpStatus.UNAUTHORIZED)
    }

    const matchedUser = {
      id: 9999,
      email: studentDoc?.email || loginUsername,
      full_name: studentDoc?.student_name || 'Student',
      role: 'Student',
      admission_number: studentDoc?.admission_number || admissionNumber,
      vtc_center: studentDoc?.vtc_center || null,
      vtc_course: studentDoc?.course || null,
      academic_stage: studentDoc?.current_academic_status || 'Y1S1',
      admission_letter: studentDoc?.admission_letter || null,
    }

    const mustChangePassword = password.trim() === matchedUser.admission_number.trim() || password.trim().toUpperCase() === matchedUser.admission_number.trim().toUpperCase();

    const payload = {
      sub:             matchedUser.id,
      username:        matchedUser.email,
      full_name:       matchedUser.full_name,
      email:           matchedUser.email,
      roles:           [matchedUser.role],
      admission_number: matchedUser.admission_number,
      vtc_center:      matchedUser.vtc_center,
      vtc_course:      matchedUser.vtc_course,
      academic_stage:  matchedUser.academic_stage,
      admission_letter: matchedUser.admission_letter,
      sid,
      must_change_password: mustChangePassword,
    }

    return {
      access_token: this.jwt.sign(payload),
      user: {
        username:        matchedUser.email,
        full_name:       matchedUser.full_name,
        email:           matchedUser.email,
        roles:           [matchedUser.role],
        admission_number: matchedUser.admission_number,
        vtc_center:      matchedUser.vtc_center,
        vtc_course:      matchedUser.vtc_course,
        academic_stage:  matchedUser.academic_stage,
        admission_letter: matchedUser.admission_letter,
        must_change_password: mustChangePassword,
      },
    }
  }

  async getStudentProfile(admissionNumber: string) {
    try {
      const candidates = await this.frappe.listDocs<any>('VTC Student', {
        filters: JSON.stringify([['admission_number', '=', admissionNumber]]),
        fields: JSON.stringify(['name', 'email', 'admission_number', 'student_name', 'vtc_center', 'course', 'current_academic_status', 'phone_number', 'status', 'admission_letter']),
        limit_page_length: 1,
      });
      if (candidates && candidates.length > 0) {
        return candidates[0];
      }
    } catch (err: any) {
      this.logger.error(`[getStudentProfile] Failed to fetch student profile for ${admissionNumber}: ${err.message}`);
    }
    return null;
  }

  async changePassword(user: any, currentPassword: string, newPassword: string): Promise<{ access_token: string; user: any }> {
    if (newPassword.length < 8) {
      throw new HttpException('New password must be at least 8 characters', HttpStatus.BAD_REQUEST)
    }

    const email = user.email

    // ── 1. Validate current password against Frappe first ──
    try {
      await this.frappe.loginWithCredentials(email, currentPassword)
    } catch (err: any) {
      throw new HttpException('Current password is incorrect', HttpStatus.UNAUTHORIZED)
    }

    // ── 2. Since Frappe uses User.new_password to set passwords, put it there! ──
    try {
      await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
        new_password: newPassword,
      })
      this.logger.log(`[AUTH] Successfully changed password on remote Frappe CRM for ${email}`)
    } catch (err: any) {
      this.logger.error(`Failed to update password for ${email} on Frappe: ${err.message}`)
      throw new HttpException(`Failed to update password on Frappe: ${err.message}`, HttpStatus.INTERNAL_SERVER_ERROR)
    }

    // Generate fresh JWT with must_change_password: false
    const payload = {
      sub:             user.userId,
      username:        user.username,
      full_name:       user.full_name,
      email:           user.email,
      roles:           user.roles,
      admission_number: user.admission_number,
      vtc_center:      user.vtc_center,
      vtc_course:      user.vtc_course,
      academic_stage:  user.academic_stage,
      admission_letter: user.admission_letter,
      sid:             user.frappeSession,
      must_change_password: false,
    }

    const updatedUser = {
      username:        user.username,
      full_name:       user.full_name,
      email:           user.email,
      roles:           user.roles,
      admission_number: user.admission_number,
      vtc_center:      user.vtc_center,
      vtc_course:      user.vtc_course,
      academic_stage:  user.academic_stage,
      admission_letter: user.admission_letter,
      must_change_password: false,
    }

    return {
      access_token: this.jwt.sign(payload),
      user: updatedUser,
    }
  }
}

