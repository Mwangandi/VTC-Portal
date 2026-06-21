import { Module } from '@nestjs/common'
import { UsersService } from './users.service'
import { UsersController, UsersWebhookController } from './users.controller'
import { SmsService } from '../auth/sms.service'

@Module({
  controllers: [UsersController, UsersWebhookController],
  providers: [UsersService, SmsService],
  exports: [UsersService],
})
export class UsersModule {}
