import { Module } from '@nestjs/common';
import { VtcApplicationController } from './vtc-application.controller';
import { FilesController } from './files.controller';
import { VtcApplicationService } from './vtc-application.service';
import { SmsService } from '../auth/sms.service';

@Module({
  controllers: [VtcApplicationController, FilesController],
  providers: [VtcApplicationService, SmsService],
})
export class VtcApplicationModule {}
