import { Controller, Get, Param, Query } from '@nestjs/common';
import { IntakeCyclesService } from './intake-cycles.service';

@Controller('intake-cycles')
export class IntakeCyclesController {
  constructor(private readonly service: IntakeCyclesService) {}

  /**
   * GET /intake-cycles           — active intake cycles
   * GET /intake-cycles?all=true  — all intake cycles
   */
  @Get()
  findAll(@Query('all') all?: string) {
    const activeOnly = all !== 'true';
    return this.service.findAll(activeOnly);
  }

  /** GET /intake-cycles/:name */
  @Get(':name')
  findOne(@Param('name') name: string) {
    return this.service.findOne(name);
  }
}
