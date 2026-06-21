import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UploadedFiles,
  UseInterceptors,
  ValidationPipe,
  UseGuards,
  Request,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { VtcApplicationService } from './vtc-application.service';
import { CreateVtcApplicationDto } from './dto/create-vtc-application.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy';

@Controller('applications')
export class VtcApplicationController {
  constructor(private readonly service: VtcApplicationService) {}

  /**
   * GET /applications/student/me
   * Securely list logged-in student's applications
   */
  @Get('student/me')
  @UseGuards(JwtAuthGuard)
  async getStudentApplications(@Request() req: { user: AuthenticatedUser }) {
    return this.service.findByEmail(req.user.email);
  }

  /**
   * POST /applications
   * Accepts multipart/form-data with:
   *   - All DTO fields as form fields
   *   - national_id_file  – National ID / Birth Certificate
   *   - academic_cert_file – Academic Certificate
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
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
  async create(
    @Body(new ValidationPipe({ whitelist: true, transform: true }))
    dto: CreateVtcApplicationDto,
    @UploadedFiles()
    files: {
      national_id_file?: Express.Multer.File[];
      academic_cert_file?: Express.Multer.File[];
      proof_of_grade_iii_file?: Express.Multer.File[];
      proof_of_grade_ii_file?: Express.Multer.File[];
    },
  ) {
    const idFile       = files?.national_id_file?.[0];
    const certFile     = files?.academic_cert_file?.[0];
    const grade3File   = files?.proof_of_grade_iii_file?.[0];
    const grade2File   = files?.proof_of_grade_ii_file?.[0];
    return this.service.create(dto, idFile, certFile, grade3File, grade2File);
  }

  /**
   * GET /applications/:name
   * Retrieve a submitted application by its Frappe reference (e.g. VTC-APP-2026-00001)
   */
  @Get(':name')
  findOne(@Param('name') name: string) {
    return this.service.findOne(name);
  }
}
