import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, UseGuards, Request, ParseIntPipe,
  UseInterceptors, UploadedFile, BadRequestException,
  Logger, InternalServerErrorException, Query,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { diskStorage } from 'multer'
import { join } from 'path'
import * as fs from 'fs'
import { AnnouncementsService, CreateAnnouncementDto, UpdateAnnouncementDto } from './announcements.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/roles.decorator'
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy'

/** Public endpoint — no auth required */
@Controller('announcements')
export class AnnouncementsPublicController {
  private readonly logger = new Logger(AnnouncementsPublicController.name)
  constructor(private readonly svc: AnnouncementsService) {}

  @Get()
  listPublic(@Query('vtc_center') vtcCenter?: string) {
    this.logger.log(`Fetching public announcements. vtcCenter: ${vtcCenter}`)
    return this.svc.listPublic(vtcCenter).catch(err => {
      this.logger.error('Failed to list public announcements', err.stack)
      throw new InternalServerErrorException(err.message)
    })
  }
}

/** Staff-only management endpoints */
@Controller('admin/announcements')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('System Manager', 'VTC Administrator', 'VTC Manager')
export class AnnouncementsAdminController {
  private readonly logger = new Logger(AnnouncementsAdminController.name)
  constructor(private readonly svc: AnnouncementsService) {}

  @Get()
  listAll(@Request() req: { user: AuthenticatedUser }) {
    this.logger.log('Fetching all announcements')
    return this.svc.listAll(req.user).catch(err => {
      this.logger.error('Failed to list all announcements', err.stack)
      throw new InternalServerErrorException(err.message)
    })
  }

  @Post('upload-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (_req, _file, cb) => {
          const dir = join(process.cwd(), 'vtc-nest', 'public', 'uploads', 'announcements')
          // Ensure directory exists
          if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true })
          }
          cb(null, dir)
        },
        filename: (_req, file, cb) => {
          const safeName = file.originalname.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9._-]/g, '')
          cb(null, `${Date.now()}-${safeName}`)
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(new BadRequestException('Only image files are allowed'), false)
        }
        cb(null, true)
      },
    }),
  )
  async uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('No file uploaded')
    this.logger.log(`Uploaded image locally: ${file.filename}`)
    
    try {
      if (fs.existsSync(file.path)) {
        const fileBuffer = fs.readFileSync(file.path);
        const result = await this.svc.uploadFileToFrappe(fileBuffer, file.originalname, file.mimetype);
        if (result && result.message && result.message.file_url) {
          this.logger.log(`Uploaded image to Frappe successfully: ${result.message.file_url}`);
          return { url: result.message.file_url };
        }
      }
    } catch (err: any) {
      this.logger.warn(`Failed to upload to Frappe: ${err.message}. Cascading to local upload URL.`);
    }

    return { url: `/uploads/announcements/${file.filename}` }
  }

  @Post()
  async create(
    @Body() dto: CreateAnnouncementDto,
    @Request() req: { user: AuthenticatedUser },
  ) {
    this.logger.log(`Creating announcement: ${dto.title} by ${req.user.username}`)
    try {
      const result = await this.svc.create(dto, req.user.username ?? 'Staff', req.user)
      this.logger.log(`Announcement created successfully. ID: ${result.id}`)
      return result
    } catch (err: any) {
      this.logger.error(`Error in create announcement: ${err.message}`, err.stack)
      throw new InternalServerErrorException(`Database or Server Error: ${err.message}`)
    }
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateAnnouncementDto,
  ) {
    this.logger.log(`Updating announcement ID: ${id}`)
    try {
      return await this.svc.update(id, dto)
    } catch (err: any) {
      this.logger.error(`Error updating announcement: ${err.message}`, err.stack)
      throw new InternalServerErrorException(`Update error: ${err.message}`)
    }
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    this.logger.log(`Removing announcement ID: ${id}`)
    try {
      return await this.svc.remove(id)
    } catch (err: any) {
      this.logger.error(`Error removing announcement: ${err.message}`, err.stack)
      throw new InternalServerErrorException(`Delete error: ${err.message}`)
    }
  }
}
