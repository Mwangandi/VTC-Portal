import { Controller, Get, Post, Patch, Param, Body, Query, UseGuards, Request, UseInterceptors, UploadedFiles } from '@nestjs/common'
import { FileFieldsInterceptor } from '@nestjs/platform-express'
import { memoryStorage } from 'multer'
import { AdminService } from './admin.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/roles.decorator'
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy'
import { IsIn, IsNotEmpty } from 'class-validator'

class UpdateStatusDto {
  @IsNotEmpty()
  @IsIn(['New', 'Pending Approval', 'Accepted', 'Rejected'])
  status: string
}

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('System Manager', 'VTC Administrator', 'VTC Manager')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('applications')
  listApplications(
    @Request() req: { user: AuthenticatedUser },
    @Query('status')     status?: string,
    @Query('vtc_center') vtcCenter?: string,
    @Query('page')       page?: string,
  ) {
    return this.admin.listApplications(
      { status, vtc_center: vtcCenter, page: page ? parseInt(page, 10) : 1 },
      req.user,
    )
  }

  @Patch('applications/:name/status')
  updateStatus(
    @Request() req: { user: AuthenticatedUser },
    @Param('name') name: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.admin.updateStatus(name, dto.status, req.user)
  }

  @Post('register-student')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'national_id_file', maxCount: 1 },
        { name: 'academic_cert_file', maxCount: 1 },
        { name: 'proof_of_grade_iii_file', maxCount: 1 },
        { name: 'proof_of_grade_ii_file', maxCount: 1 },
      ],
      {
        storage: memoryStorage(),
        limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per file
        fileFilter: (_req, file, cb) => {
          const allowed = ['image/jpeg', 'image/png', 'application/pdf'];
          if (allowed.includes(file.mimetype)) {
            cb(null, true);
          } else {
            cb(new Error('Only JPEG, PNG, and PDF files are allowed'), false);
          }
        },
      },
    ),
  )
  registerStudent(
    @Request() req: { user: AuthenticatedUser },
    @Body() dto: any,
    @UploadedFiles()
    files?: {
      national_id_file?: any[];
      academic_cert_file?: any[];
      proof_of_grade_iii_file?: any[];
      proof_of_grade_ii_file?: any[];
    },
  ) {
    const idFile     = files?.national_id_file?.[0];
    const certFile   = files?.academic_cert_file?.[0];
    const grade3File = files?.proof_of_grade_iii_file?.[0];
    const grade2File = files?.proof_of_grade_ii_file?.[0];
    return this.admin.registerStudent(dto, req.user, idFile, certFile, grade3File, grade2File)
  }
}
