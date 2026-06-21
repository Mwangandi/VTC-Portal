import { Injectable, Logger } from '@nestjs/common';
import { FrappeService } from '../frappe/frappe.service';
import { FrappeIntakeCycle } from '../frappe/frappe.types';

const FALLBACK_INTAKES: FrappeIntakeCycle[] = [
  { name: 'January-2026', cycle_name: 'January-2026', start_date: '2026-01-05', end_date: '2026-01-31', is_active: 1 },
  { name: 'May-2026', cycle_name: 'May-2026', start_date: '2026-05-04', end_date: '2026-05-30', is_active: 1 },
  { name: 'September-2025', cycle_name: 'September-2025', start_date: '2025-09-01', end_date: '2025-09-30', is_active: 0 },
];

@Injectable()
export class IntakeCyclesService {
  private readonly logger = new Logger(IntakeCyclesService.name);

  constructor(private readonly frappe: FrappeService) {}

  /** List intake cycles. Pass activeOnly=true to filter only active ones. */
  async findAll(activeOnly = true): Promise<FrappeIntakeCycle[]> {
    try {
      const params: Record<string, any> = {
        fields: JSON.stringify(['name', 'start_date', 'end_date', 'is_active']),
        limit_page_length: 100,
        order_by: 'name desc',
      };

      if (activeOnly) {
        params.filters = JSON.stringify([['is_active', '=', 1]]);
      }

      return await this.frappe.listDocs<FrappeIntakeCycle>('VTC Intake Cycle', params);
    } catch (err: any) {
      this.logger.warn(`Failed to fetch intake cycles from Frappe: ${err.message}. Returning local fallback cycles.`);
      if (activeOnly) {
        return FALLBACK_INTAKES.filter(i => i.is_active === 1);
      }
      return FALLBACK_INTAKES;
    }
  }

  async findOne(name: string): Promise<FrappeIntakeCycle> {
    try {
      return await this.frappe.getDoc<FrappeIntakeCycle>('VTC Intake Cycle', name);
    } catch (err: any) {
      this.logger.warn(`Failed to fetch intake cycle "${name}" from Frappe: ${err.message}. Returning local fallback.`);
      const local = FALLBACK_INTAKES.find((i) => i.name.toLowerCase() === name.toLowerCase());
      if (local) return local;
      throw err;
    }
  }
}
