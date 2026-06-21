import { Module } from '@nestjs/common';
import { VtcController } from './vtc.controller';
import { VtcService } from './vtc.service';
import { FrappeModule } from '../frappe/frappe.module';

@Module({
  imports: [FrappeModule],
  controllers: [VtcController],
  providers: [VtcService],
  exports: [VtcService],
})
export class VtcModule {}
