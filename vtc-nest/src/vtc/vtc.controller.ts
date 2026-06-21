import { Controller, Get, Param, Query } from '@nestjs/common';
import { VtcService } from './vtc.service';

@Controller('vtc')
export class VtcController {
  constructor(private readonly vtcService: VtcService) {}

  /** GET /vtc/locations/counties — list all active counties */
  @Get('locations/counties')
  findCounties() {
    return this.vtcService.findCounties();
  }

  /** GET /vtc/locations/subcounties — list subcounties, optionally filtered by county */
  @Get('locations/subcounties')
  findSubcounties(@Query('county') county?: string) {
    return this.vtcService.findSubcounties(county);
  }

  /** GET /vtc/locations/wards — list wards, optionally filtered by sub_county */
  @Get('locations/wards')
  findWards(@Query('sub_county') subCounty?: string) {
    return this.vtcService.findWards(subCounty);
  }

  /** GET /vtc/qualifications — list highest academic qualifications from Frappe */
  @Get('qualifications')
  findQualifications() {
    return this.vtcService.findQualifications();
  }

  /** GET /vtc — list all Vocational Training Centers */
  @Get()
  findAll() {
    return this.vtcService.findAll();
  }

  /** GET /vtc/:name — get a single VTC with full details */
  @Get(':name')
  findOne(@Param('name') name: string) {
    return this.vtcService.findOne(name);
  }
}
