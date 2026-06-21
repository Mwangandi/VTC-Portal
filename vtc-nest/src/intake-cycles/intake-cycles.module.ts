import { Module } from '@nestjs/common';
import { IntakeCyclesController } from './intake-cycles.controller';
import { IntakeCyclesService } from './intake-cycles.service';

@Module({
  controllers: [IntakeCyclesController],
  providers: [IntakeCyclesService],
})
export class IntakeCyclesModule {}
