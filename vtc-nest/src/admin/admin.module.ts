import { Module } from '@nestjs/common'
import { AdminService } from './admin.service'
import { AdminController } from './admin.controller'
import { EnrollmentService } from './enrollment.service'
import { PrismaModule } from '../prisma/prisma.module'
import { FrappeModule } from '../frappe/frappe.module'
import { SmsService } from '../auth/sms.service'

@Module({
  imports: [PrismaModule, FrappeModule],
  providers: [AdminService, EnrollmentService, SmsService],
  controllers: [AdminController],
})
export class AdminModule {}
