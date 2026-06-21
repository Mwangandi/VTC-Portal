import { Controller, Post, Patch, Body, Get, UseGuards, Request, HttpCode } from '@nestjs/common'
import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { VerifyOtpDto } from './dto/verify-otp.dto'
import { ResendOtpDto } from './dto/resend-otp.dto'
import { JwtAuthGuard } from './guards/jwt-auth.guard'
import { IsNotEmpty, MinLength } from 'class-validator'
import { AuthenticatedUser } from './strategies/jwt.strategy'

class StudentLoginDto {
  @IsNotEmpty()
  admissionNumber: string

  @IsNotEmpty()
  @MinLength(1)
  password: string
}

class ChangePasswordDto {
  @IsNotEmpty()
  currentPassword: string

  @IsNotEmpty()
  @MinLength(8)
  newPassword: string
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.username, dto.password)
  }

  @Post('student-login')
  @HttpCode(200)
  studentLogin(@Body() dto: StudentLoginDto) {
    return this.auth.studentLogin(dto.admissionNumber, dto.password)
  }

  @Post('verify-otp')
  @HttpCode(200)
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.auth.verifyOtp(dto.session_token, dto.otp)
  }

  @Post('resend-otp')
  @HttpCode(200)
  resendOtp(@Body() dto: ResendOtpDto) {
    return this.auth.resendOtp(dto.session_token)
  }

  @Post('logout')
  @HttpCode(200)
  logout() {
    return { message: 'Logged out' }
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@Request() req: { user: AuthenticatedUser }) {
    if (req.user && req.user.roles && req.user.roles.includes('Student') && req.user.admission_number) {
      const freshStudent = await this.auth.getStudentProfile(req.user.admission_number);
      if (freshStudent) {
        return {
          ...req.user,
          full_name: freshStudent.student_name || req.user.full_name,
          email: freshStudent.email || req.user.email,
          vtc_center: freshStudent.vtc_center || req.user.vtc_center,
          vtc_course: freshStudent.course || req.user.vtc_course,
          academic_stage: freshStudent.current_academic_status || req.user.academic_stage,
          admission_letter: freshStudent.admission_letter || req.user.admission_letter,
        };
      }
    }
    return req.user;
  }

  @Patch('change-password')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  changePassword(
    @Request() req: { user: AuthenticatedUser },
    @Body() dto: ChangePasswordDto,
  ) {
    return this.auth.changePassword(
      req.user,
      dto.currentPassword,
      dto.newPassword,
    )
  }
}

