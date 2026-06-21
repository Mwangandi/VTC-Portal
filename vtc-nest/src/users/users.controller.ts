import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  Request,
  ForbiddenException,
} from '@nestjs/common'
import { UsersService, CreateUserDto } from './users.service'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { Roles } from '../auth/roles.decorator'
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy'
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  IsIn,
} from 'class-validator'

class CreateUserBody implements CreateUserDto {
  @IsNotEmpty()
  @IsString()
  full_name: string

  @IsEmail()
  email: string

  @IsOptional()
  @IsString()
  admission_number?: string

  @IsOptional()
  @IsString()
  phone?: string

  @IsOptional()
  @IsIn(['Student', 'VTC Administrator'])
  role?: string

  @IsNotEmpty()
  @MinLength(8)
  password: string
}

class CreateStaffBody {
  @IsNotEmpty()
  full_name: string

  @IsEmail()
  email: string

  @IsNotEmpty()
  personal_number: string

  @IsNotEmpty()
  phone: string

  @IsNotEmpty()
  designation: string
}

class CreateVtcManagerBody {
  @IsNotEmpty()
  manager_name: string

  @IsEmail()
  email_address: string

  @IsOptional()
  personal_number?: string

  @IsNotEmpty()
  phone_number: string

  @IsNotEmpty()
  vtc_center: string
}

class ChangeStaffPasswordBody {
  @IsNotEmpty()
  @MinLength(8)
  password: string
}

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('System Manager', 'VTC Manager')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll(@Request() req: { user: AuthenticatedUser }) {
    return this.usersService.findAll(req.user)
  }

  @Post()
  @Roles('System Manager')
  create(@Body() dto: CreateUserBody) {
    return this.usersService.create(dto)
  }

  @Patch(':id/toggle')
  @Roles('System Manager')
  toggle(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.toggleEnabled(id)
  }

  @Delete(':id')
  @Roles('System Manager')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id)
  }

  // ── County Staff Endpoints ──
  @Get('staff')
  @Roles('System Manager')
  listStaff() {
    return this.usersService.listStaff()
  }

  @Post('staff')
  @Roles('System Manager')
  createStaff(@Body() dto: CreateStaffBody) {
    return this.usersService.createStaff(dto)
  }

  @Patch('staff/:name/toggle')
  @Roles('System Manager')
  toggleStaff(@Param('name') name: string, @Body('email') email: string) {
    return this.usersService.toggleStaffEnabled(name, email)
  }

  @Patch('staff/:email/password')
  @Roles('System Manager')
  changeStaffPassword(@Param('email') email: string, @Body() dto: ChangeStaffPasswordBody) {
    return this.usersService.changeStaffPassword(email, dto.password)
  }

  // ── VTC Managers Endpoints ──
  @Get('staff/by-personal-number/:personal_number')
  @Roles('System Manager')
  getStaffByPersonalNumber(@Param('personal_number') personalNumber: string) {
    return this.usersService.getStaffByPersonalNumber(personalNumber)
  }

  @Get('vtc-managers')
  @Roles('System Manager')
  listVtcManagers() {
    return this.usersService.listVtcManagers()
  }

  @Post('vtc-managers')
  @Roles('System Manager')
  createVtcManager(@Body() dto: CreateVtcManagerBody) {
    return this.usersService.createVtcManager(dto)
  }
}

// ── Webhook endpoint (public — bypasses session-level auth checks to allow automated Frappe server-to-server posts)
@Controller('users/webhooks')
export class UsersWebhookController {
  constructor(private readonly usersService: UsersService) {}

  @Post('vtc-manager-created')
  handleWebhook(@Body() payload: any) {
    return this.usersService.handleVtcManagerCreatedWebhook(payload)
  }
}
