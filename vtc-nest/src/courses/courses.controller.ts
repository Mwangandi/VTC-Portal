import { Controller, Get, Param, Query } from '@nestjs/common';
import { CoursesService } from './courses.service';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  /**
   * GET /courses                     — all mapping records
   * GET /courses?vtc_center=NAME     — mappings for a specific VTC Centre
   */
  @Get()
  findAll(@Query('vtc_center') vtcCenter?: string) {
    return this.coursesService.findAll(vtcCenter);
  }

  /**
   * GET /courses/:name               — detailed VTC Course record including units
   */
  @Get(':name')
  findOne(@Param('name') name: string) {
    return this.coursesService.findOne(name);
  }
}
