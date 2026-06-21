import { Injectable, Logger } from '@nestjs/common';
import { FrappeService } from '../frappe/frappe.service';

export interface CourseMappingRecord {
  name: string;
  vtc_center: string;
  vtc_course: string;
}

const FALLBACK_MAPPINGS: CourseMappingRecord[] = [
  // Mwatate VTC
  { name: 'Mwatate VTC - Plumbing', vtc_center: 'Mwatate VTC', vtc_course: 'Plumbing' },
  { name: 'Mwatate VTC - Electrical Installation', vtc_center: 'Mwatate VTC', vtc_course: 'Electrical Installation' },
  { name: 'Mwatate VTC - Hairdressing & Beauty', vtc_center: 'Mwatate VTC', vtc_course: 'Hairdressing and Beauty Therapy' },
  { name: 'Mwatate VTC - Carpentry & Joinery', vtc_center: 'Mwatate VTC', vtc_course: 'Carpentry and Joinery' },
  { name: 'Mwatate VTC - Motor Vehicle Technology', vtc_center: 'Mwatate VTC', vtc_course: 'Motor Vehicle Technology' },

  // Voi VTC
  { name: 'Voi VTC - Electrical Installation', vtc_center: 'Voi VTC', vtc_course: 'Electrical Installation' },
  { name: 'Voi VTC - Food & Beverage', vtc_center: 'Voi VTC', vtc_course: 'Food and Beverage Service' },
  { name: 'Voi VTC - Fashion Design', vtc_center: 'Voi VTC', vtc_course: 'Fashion Design and Garment Making' },
  { name: 'Voi VTC - ICT', vtc_center: 'Voi VTC', vtc_course: 'Information Communication Technology' },
  { name: 'Voi VTC - Masonry', vtc_center: 'Voi VTC', vtc_course: 'Masonry and Bricklaying' },

  // Wundanyi VTC
  { name: 'Wundanyi VTC - Motor Vehicle Technology', vtc_center: 'Wundanyi VTC', vtc_course: 'Motor Vehicle Technology' },
  { name: 'Wundanyi VTC - Metal Processing', vtc_center: 'Wundanyi VTC', vtc_course: 'Metal Processing Technology' },
  { name: 'Wundanyi VTC - ICT', vtc_center: 'Wundanyi VTC', vtc_course: 'Information Communication Technology' },
  { name: 'Wundanyi VTC - Fashion Design', vtc_center: 'Wundanyi VTC', vtc_course: 'Fashion Design and Garment Making' },

  // Taveta VTC
  { name: 'Taveta VTC - Motor Vehicle Technology', vtc_center: 'Taveta VTC', vtc_course: 'Motor Vehicle Technology' },
  { name: 'Taveta VTC - Cooking and Baking', vtc_center: 'Taveta VTC', vtc_course: 'Cooking and Baking Services' },
  { name: 'Taveta VTC - Electrical Installation', vtc_center: 'Taveta VTC', vtc_course: 'Electrical Installation' },
  { name: 'Taveta VTC - Agriculture', vtc_center: 'Taveta VTC', vtc_course: 'Agribusiness and Modern Agriculture' },
];

@Injectable()
export class CoursesService {
  private readonly logger = new Logger(CoursesService.name);

  constructor(private readonly frappe: FrappeService) {}

  /** List VTC Course To Center Mapping records, optionally filtered by vtc_center */
  async findAll(vtcCenter?: string): Promise<CourseMappingRecord[]> {
    try {
      const params: Record<string, any> = {
        fields: JSON.stringify(['name', 'vtc_center', 'vtc_course']),
        limit_page_length: 500,
        order_by: 'vtc_course asc',
      };

      if (vtcCenter) {
        params.filters = JSON.stringify([['vtc_center', '=', vtcCenter]]);
      }

      return await this.frappe.listDocs<CourseMappingRecord>('VTC Course To Center Mapping', params);
    } catch (err: any) {
      this.logger.warn(`Failed to fetch course mappings from Frappe: ${err.message}. Returning local fallback mappings.`);
      if (vtcCenter) {
        return FALLBACK_MAPPINGS.filter(m => m.vtc_center.toLowerCase() === vtcCenter.toLowerCase());
      }
      return FALLBACK_MAPPINGS;
    }
  }

  /** Fetch details of a single VTC Course, including its course units */
  async findOne(courseName: string): Promise<any> {
    try {
      return await this.frappe.getDoc('VTC Course', courseName);
    } catch (err: any) {
      this.logger.warn(`Failed to fetch VTC Course detail for "${courseName}": ${err.message}`);
      return {
        name: courseName,
        course_name: courseName,
        course_units: []
      };
    }
  }
}
