import {
  Injectable,
  ConflictException,
  NotFoundException,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { FrappeService } from '../frappe/frappe.service'
import { SmsService } from '../auth/sms.service'
import type { AuthenticatedUser } from '../auth/strategies/jwt.strategy'

export class CreateUserDto {
  full_name: string
  email: string
  admission_number?: string
  phone?: string
  role?: string
  password: string
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private static idToRefMap = new Map<number, { email: string; name?: string }>();
  private static nextId = 1;

  constructor(
    private readonly frappe: FrappeService,
    private readonly sms: SmsService,
  ) {}

  async findAll(user?: AuthenticatedUser): Promise<any[]> {
    try {
      const params: Record<string, any> = {
        fields: JSON.stringify(['name', 'student_name', 'email', 'admission_number', 'phone_number', 'vtc_center', 'course', 'current_academic_status', 'status', 'creation']),
        limit_page_length: 200,
      };

      if (user && user.roles.includes('VTC Manager')) {
        if (!user.vtc_center) {
          throw new HttpException('Check permissions', HttpStatus.FORBIDDEN);
        }
        params.filters = JSON.stringify([['vtc_center', '=', user.vtc_center]]);
      }

      const students = await this.frappe.listDocs<any>('VTC Student', params);

      return students.map((s) => {
        let existingId: number | null = null;
        for (const [id, ref] of UsersService.idToRefMap.entries()) {
          if (ref.email === s.email) {
            existingId = id;
            break;
          }
        }

        const id = existingId ?? UsersService.nextId++;
        UsersService.idToRefMap.set(id, { email: s.email, name: s.name });

        return {
          id,
          full_name: s.student_name || 'VTC Student',
          email: s.email,
          admission_number: s.admission_number || null,
          phone: s.phone_number || null,
          role: 'Student',
          enabled: s.status === 'Active',
          vtc_center: s.vtc_center || null,
          vtc_course: s.course || null,
          academic_stage: s.current_academic_status || 'Y1S1',
          frappe_app_id: s.application || null,
          created_at: s.creation ? new Date(s.creation).toISOString() : new Date().toISOString(),
          updated_at: s.creation ? new Date(s.creation).toISOString() : new Date().toISOString(),
        };
      });
    } catch (err: any) {
      this.logger.warn(`Failed to list VTC Students from Frappe: ${err.message}`);
      return [];
    }
  }

  async create(dto: CreateUserDto): Promise<any> {
    // 1. Verify conflict
    try {
      await this.frappe.getDoc('User', dto.email);
      throw new ConflictException('Email already in use on Frappe');
    } catch (err: any) {
      if (err instanceof ConflictException) throw err;
    }

    // 2. Create User on Frappe
    const fullNameParts = dto.full_name.trim().split(/\s+/);
    const firstName = fullNameParts[0];
    const lastName = fullNameParts.slice(1).join(' ') || undefined;

    try {
      await this.frappe.createDoc('User', {
        email: dto.email,
        first_name: firstName,
        last_name: lastName,
        new_password: dto.password,
        send_welcome_email: 1,
        roles: [{ role: 'All' }]
      });
    } catch (err: any) {
      this.logger.warn(`Failed to create remote User doc for ${dto.email}: ${err.message}`);
    }

    // 3. Create companion VTC Student profile
    let studentRefName: string | undefined = undefined;
    if (dto.role === 'Student' || !dto.role) {
      try {
        const created = await this.frappe.createDoc<any>('VTC Student', {
          student_name: dto.full_name,
          user: dto.email,
          admission_number: dto.admission_number || `VTC-${Date.now()}`,
          email: dto.email,
          phone_number: dto.phone || null,
          status: 'Active',
          current_academic_status: 'Y1S1',
        });
        studentRefName = created.name;
      } catch (err: any) {
        this.logger.warn(`Failed to create remote VTC Student record for ${dto.email}: ${err.message}`);
      }
    }

    const id = UsersService.nextId++;
    UsersService.idToRefMap.set(id, { email: dto.email, name: studentRefName });

    return {
      id,
      full_name: dto.full_name,
      email: dto.email,
      admission_number: dto.admission_number || null,
      phone: dto.phone || null,
      role: dto.role || 'Student',
      enabled: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  async toggleEnabled(id: number): Promise<any> {
    const ref = UsersService.idToRefMap.get(id);
    if (!ref) throw new NotFoundException('User not found');

    try {
      let currentStatus = 'Active';
      let studentName = '';
      let admissionNumber = '';
      let phone = '';

      if (ref.name) {
        const doc = await this.frappe.getDoc<any>('VTC Student', ref.name);
        currentStatus = doc.status || 'Active';
        studentName = doc.student_name || '';
        admissionNumber = doc.admission_number || '';
        phone = doc.phone_number || '';
      }

      const nextStatus = currentStatus === 'Active' ? 'Disabled' : 'Active';

      if (ref.name) {
        await this.frappe.put(`/api/resource/VTC%20Student/${encodeURIComponent(ref.name)}`, {
          status: nextStatus,
        });
      }

      await this.frappe.put(`/api/resource/User/${encodeURIComponent(ref.email)}`, {
        enabled: nextStatus === 'Active' ? 1 : 0,
      });

      return {
        id,
        full_name: studentName,
        email: ref.email,
        admission_number: admissionNumber,
        phone,
        role: 'Student',
        enabled: nextStatus === 'Active',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    } catch (err: any) {
      throw new HttpException(`Failed to toggle user: ${err.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async remove(id: number): Promise<void> {
    const ref = UsersService.idToRefMap.get(id);
    if (!ref) throw new NotFoundException('User not found');

    try {
      if (ref.name) {
        await this.frappe.put(`/api/resource/VTC%20Student/${encodeURIComponent(ref.name)}`, {
          status: 'Disabled',
        });
      }
      await this.frappe.put(`/api/resource/User/${encodeURIComponent(ref.email)}`, {
        enabled: 0,
      });
      UsersService.idToRefMap.delete(id);
    } catch (err: any) {
      this.logger.warn(`Failed to cleanly disable/remove student: ${err.message}`);
    }
  }

  // ── County Staff Methods ──
  async listStaff(): Promise<any[]> {
    try {
      return await this.frappe.listDocs<any>('County Staff', {
        fields: JSON.stringify(['name', 'personal_number', 'full_name', 'designation', 'phone_number', 'user', 'creation']),
        limit_page_length: 200,
      });
    } catch (err: any) {
      this.logger.error(`Failed to list County Staff: ${err.message}`);
      return [];
    }
  }

  async createStaff(dto: any): Promise<any> {
    const email = dto.email.trim();
    const fullNameParts = dto.full_name.trim().split(/\s+/);
    const firstName = fullNameParts[0];
    const lastName = fullNameParts.slice(1).join(' ') || undefined;

    try {
      await this.frappe.createDoc('User', {
        email: email,
        first_name: firstName,
        last_name: lastName,
        new_password: dto.personal_number,
        mobile_no: dto.phone,
        send_welcome_email: 0,
        enabled: 1,
        roles: [{ role: 'All' }]
      });
    } catch (err: any) {
      this.logger.warn(`Frappe User already exists or error: ${err.message}. Force-enabling and updating user...`);
      try {
        await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
          mobile_no: dto.phone,
          enabled: 1,
          roles: [{ role: 'All' }]
        });
      } catch (putErr: any) {
        this.logger.error(`Failed to force-enable existing County Staff's User record: ${putErr.message}`);
      }
    }

    try {
      return await this.frappe.createDoc('County Staff', {
        personal_number: dto.personal_number,
        full_name: dto.full_name,
        designation: dto.designation,
        phone_number: dto.phone,
        email_address: email,
        user: email
      });
    } catch (err: any) {
      throw new HttpException(`Failed to create remote County Staff record: ${err.message}`, HttpStatus.BAD_REQUEST);
    }
  }

  async toggleStaffEnabled(name: string, email: string): Promise<any> {
    try {
      const user = await this.frappe.getDoc<any>('User', email);
      const nextEnabled = user.enabled ? 0 : 1;
      await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
        enabled: nextEnabled,
      });
      return { success: true, enabled: nextEnabled === 1 };
    } catch (err: any) {
      throw new HttpException(`Failed to toggle staff status: ${err.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async changeStaffPassword(email: string, password: string): Promise<any> {
    try {
      await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
        new_password: password,
      });
      return { success: true };
    } catch (err: any) {
      throw new HttpException(`Failed to change staff password: ${err.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // ── VTC Manager Methods ──
  async listVtcManagers(): Promise<any[]> {
    try {
      return await this.frappe.listDocs<any>('VTC Manager', {
        fields: JSON.stringify(['name', 'manager_name', 'vtc_center', 'email_address', 'phone_number', 'status', 'user', 'creation']),
        limit_page_length: 200,
      });
    } catch (err: any) {
      this.logger.error(`Failed to list VTC Managers: ${err.message}`);
      return [];
    }
  }

  async createVtcManager(dto: any): Promise<any> {
    const email = dto.email_address.trim();
    let personalNumber = (dto.personal_number && dto.personal_number.trim()) || 'PM-' + Date.now().toString().slice(-6);
    const defaultPassword = 'default123';

    // 1. Query if their data is in County Staff, if not create one
    let linkedStaffId = '';
    let foundStaff: any = null;
    try {
      if (dto.personal_number && dto.personal_number.trim()) {
        const trimmedNo = dto.personal_number.trim();
        // Try direct getDoc lookups using the trimmed number as the Doc Name (ID) first
        try {
          foundStaff = await this.frappe.getDoc<any>('County Staff', trimmedNo);
        } catch (e) {}

        // Fallback to filtering by personal_number field
        if (!foundStaff) {
          const staffList = await this.frappe.listDocs<any>('County Staff', {
            filters: JSON.stringify([['personal_number', '=', trimmedNo]]),
            fields: JSON.stringify(['name', 'personal_number', 'email_address', 'phone_number', 'user']),
            limit_page_length: 1
          });
          if (staffList && staffList.length > 0) {
            foundStaff = staffList[0];
          }
        }

        // Fallback to filtering by name field
        if (!foundStaff) {
          const staffList = await this.frappe.listDocs<any>('County Staff', {
            filters: JSON.stringify([['name', '=', trimmedNo]]),
            fields: JSON.stringify(['name', 'personal_number', 'email_address', 'phone_number', 'user']),
            limit_page_length: 1
          });
          if (staffList && staffList.length > 0) {
            foundStaff = staffList[0];
          }
        }
      }

      if (!foundStaff) {
        const staffListByEmail = await this.frappe.listDocs<any>('County Staff', {
          filters: JSON.stringify([['email_address', '=', email]]),
          fields: JSON.stringify(['name', 'personal_number', 'email_address', 'phone_number', 'user']),
          limit_page_length: 1
        });
        if (staffListByEmail && staffListByEmail.length > 0) {
          foundStaff = staffListByEmail[0];
        }
      }

      if (foundStaff) {
        linkedStaffId = foundStaff.name;
        if (foundStaff.personal_number) {
          personalNumber = foundStaff.personal_number;
        }
        // Force-update email association on existing staff if needed
        try {
          await this.frappe.put(`/api/resource/County Staff/${encodeURIComponent(linkedStaffId)}`, {
            user: email,
            phone_number: dto.phone_number || foundStaff.phone_number,
          });
        } catch (putStaffErr) {}
      } else {
        const createdStaffObj = await this.frappe.createDoc<any>('County Staff', {
          personal_number: personalNumber,
          full_name: dto.manager_name,
          designation: 'VTC Manager',
          phone_number: dto.phone_number,
          email_address: email,
          user: email
        });
        if (createdStaffObj && createdStaffObj.name) {
          linkedStaffId = createdStaffObj.name;
        }
      }
    } catch (err: any) {
      this.logger.warn(`Could not verify/create companion County Staff: ${err.message}`);
    }

    if (!linkedStaffId) {
      linkedStaffId = personalNumber; // Fallback
    }

    // 2. Create or update companion standard User Doc with default password set to 'default123'
    const fullNameParts = dto.manager_name.trim().split(/\s+/);
    const firstName = fullNameParts[0];
    const lastName = fullNameParts.slice(1).join(' ') || undefined;

    let userExists = false;
    try {
      await this.frappe.getDoc('User', email);
      userExists = true;
      this.logger.log(`Frappe User check: Account already exists for VTC Manager: ${email}`);
    } catch (err) {
      this.logger.log(`Frappe User check: Account does not exist or fetch failed for VTC Manager: ${email}`);
    }

    if (userExists) {
      try {
        await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
          first_name: firstName,
          last_name: lastName || undefined,
          new_password: defaultPassword,
          mobile_no: dto.phone_number,
          enabled: 1,
          roles: [{ role: 'All' }, { role: 'VTC Manager' }]
        });
        this.logger.log(`Successfully updated existing Frappe User details/password/roles for VTC Manager: ${email}`);
      } catch (err: any) {
        this.logger.warn(`Failed to PUT full details/roles for existing User ${email}: ${err.message}. Retrying PUT without roles...`);
        try {
          await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
            first_name: firstName,
            last_name: lastName || undefined,
            new_password: defaultPassword,
            mobile_no: dto.phone_number,
            enabled: 1,
          });
          this.logger.log(`Successfully updated existing Frappe User details/password (without roles) for VTC Manager: ${email}`);
        } catch (err2: any) {
          this.logger.error(`Critical: Failed standard PUT for existing User ${email}: ${err2.message}`);
        }
      }
    } else {
      try {
        await this.frappe.createDoc('User', {
          email: email,
          first_name: firstName,
          last_name: lastName || undefined,
          new_password: defaultPassword,
          mobile_no: dto.phone_number,
          send_welcome_email: 0,
          enabled: 1,
          roles: [{ role: 'All' }, { role: 'VTC Manager' }]
        });
        this.logger.log(`Successfully created new Frappe User for VTC Manager: ${email}`);
      } catch (err: any) {
        this.logger.warn(`Failed to create Doc for User ${email}: ${err.message}. Retrying PUT fallback if somehow user was partially written...`);
        try {
          await this.frappe.put(`/api/resource/User/${encodeURIComponent(email)}`, {
            first_name: firstName,
            last_name: lastName || undefined,
            new_password: defaultPassword,
            mobile_no: dto.phone_number,
            enabled: 1,
          });
          this.logger.log(`Successfully synchronized existing/partial User password via PUT fallback: ${email}`);
        } catch (err2: any) {
          this.logger.error(`Critical: Failed all user creation paths for VTC Manager: ${email} - ${err2.message}`);
        }
      }
    }

    // Explicitly update/link the County Staff record's `user` field to point to the newly created User email
    try {
      await this.frappe.put(`/api/resource/County Staff/${encodeURIComponent(linkedStaffId)}`, {
        user: email,
        email_address: email,
        phone_number: dto.phone_number
      });
      this.logger.log(`Successfully linked County Staff ${linkedStaffId} to user ${email}`);
    } catch (putStaffErr: any) {
      this.logger.warn(`Failed to link County Staff ${linkedStaffId} to user ${email}: ${putStaffErr.message}`);
    }

    // 3. Create or update VTC Manager record in Frappe linking both User and County Staff
    let vtcManagerObj: any;
    try {
      vtcManagerObj = await this.frappe.createDoc('VTC Manager', {
        manager_name: dto.manager_name,
        email_address: email,
        phone_number: dto.phone_number,
        vtc_center: dto.vtc_center,
        status: 'Active',
        user: email,
        county_staff: linkedStaffId,
      });
    } catch (err: any) {
      this.logger.warn(`VTC Manager record may already exist or error: ${err.message}. Force-updating VTC Manager doc...`);
      try {
        const listEx = await this.frappe.listDocs<any>('VTC Manager', {
          filters: JSON.stringify([['email_address', '=', email]]),
          limit_page_length: 1
        });
        if (listEx && listEx.length > 0) {
          const docName = listEx[0].name;
          vtcManagerObj = await this.frappe.put(`/api/resource/VTC Manager/${encodeURIComponent(docName)}`, {
            manager_name: dto.manager_name,
            phone_number: dto.phone_number,
            vtc_center: dto.vtc_center,
            status: 'Active',
            user: email,
            county_staff: linkedStaffId,
          });
        } else {
          throw err;
        }
      } catch (putErr: any) {
        throw new HttpException(`Failed to create/update VTC Manager doc: ${putErr.message}`, HttpStatus.BAD_REQUEST);
      }
    }

    // 4. Send SMS credentials via shortcode
    const rawSms = `Dear ${dto.manager_name}, your Account has been created on the VTC Staff Portal. Login using your email ${email}. Password is: ${defaultPassword}. Please check permissions.`;
    try {
      await this.sms.send(dto.phone_number, rawSms);
    } catch (err: any) {
      this.logger.error(`Failed to send shortcode SMS notification: ${err.message}`);
    }

    return vtcManagerObj;
  }

  async handleVtcManagerCreatedWebhook(payload: any): Promise<any> {
    const email = (payload.email_address || '').trim();
    if (!email) {
      throw new HttpException('Email address is required in webhook payload', HttpStatus.BAD_REQUEST);
    }

    // Find personal number in County Staff (if exists) or fallback
    let personalNumber = '';
    try {
      const staffList = await this.frappe.listDocs<any>('County Staff', {
        filters: JSON.stringify([['email_address', '=', email]]),
        limit_page_length: 1
      });
      if (staffList && staffList.length > 0) {
        personalNumber = staffList[0].personal_number;
      }
    } catch (err) {}

    if (!personalNumber) {
      personalNumber = 'PM-' + Date.now().toString().slice(-6);
    }

    return this.createVtcManager({
      manager_name: payload.manager_name || 'VTC Manager',
      email_address: email,
      personal_number: personalNumber,
      phone_number: payload.phone_number || '',
      vtc_center: payload.vtc_center || '',
    });
  }

  async getStaffByPersonalNumber(personalNumber: string): Promise<any> {
    try {
      const trimmed = personalNumber.trim();
      if (!trimmed) return null;

      // 1. Try direct getDoc lookups using the trimmed number as the Doc Name (ID) first
      try {
        const directDoc = await this.frappe.getDoc<any>('County Staff', trimmed);
        if (directDoc) {
          return {
            name: directDoc.name,
            personal_number: directDoc.personal_number || directDoc.name,
            full_name: directDoc.full_name || `${directDoc.first_name || ''} ${directDoc.last_name || ''}`.trim() || directDoc.name,
            email_address: directDoc.email_address,
            phone_number: directDoc.phone_number,
            user: directDoc.user,
            designation: directDoc.designation,
          };
        }
      } catch (e: any) {
        this.logger.debug(`direct getDoc for County Staff ${trimmed} failed: ${e.message}`);
      }

      // 2. Try by filters: name = trimmed
      try {
        const staffListByName = await this.frappe.listDocs<any>('County Staff', {
          filters: JSON.stringify([['name', '=', trimmed]]),
          fields: JSON.stringify(['name', 'personal_number', 'full_name', 'first_name', 'last_name', 'email_address', 'phone_number', 'user', 'designation']),
          limit_page_length: 1
        });
        if (staffListByName && staffListByName.length > 0) {
          const s = staffListByName[0];
          return {
            name: s.name,
            personal_number: s.personal_number || s.name,
            full_name: s.full_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name,
            email_address: s.email_address,
            phone_number: s.phone_number,
            user: s.user,
            designation: s.designation,
          };
        }
      } catch (e: any) {
        this.logger.warn(`listDocs by name failed: ${e.message}`);
      }

      // 3. Try by filters: personal_number = trimmed
      try {
        const staffListByPersonalNo = await this.frappe.listDocs<any>('County Staff', {
          filters: JSON.stringify([['personal_number', '=', trimmed]]),
          fields: JSON.stringify(['name', 'personal_number', 'full_name', 'first_name', 'last_name', 'email_address', 'phone_number', 'user', 'designation']),
          limit_page_length: 1
        });
        if (staffListByPersonalNo && staffListByPersonalNo.length > 0) {
          const s = staffListByPersonalNo[0];
          return {
            name: s.name,
            personal_number: s.personal_number || s.name,
            full_name: s.full_name || `${s.first_name || ''} ${s.last_name || ''}`.trim() || s.name,
            email_address: s.email_address,
            phone_number: s.phone_number,
            user: s.user,
            designation: s.designation,
          };
        }
      } catch (e: any) {
        this.logger.warn(`listDocs by personal_number failed: ${e.message}`);
      }

      return null;
    } catch (err: any) {
      this.logger.error(`Failed to find staff by personal number: ${err.message}`);
      return null;
    }
  }
}

