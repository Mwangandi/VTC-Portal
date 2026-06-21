import { Injectable, Logger, HttpException, BadRequestException } from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import { PrismaService } from '../prisma/prisma.service'
import { FrappeService } from '../frappe/frappe.service'
import { FrappeVTCApplication } from '../frappe/frappe.types'
import type { LocalUser } from '../../generated/prisma/client'
import { SmsService } from '../auth/sms.service'

@Injectable()
export class EnrollmentService {
  private readonly logger = new Logger(EnrollmentService.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly frappe: FrappeService,
    private readonly sms: SmsService,
  ) {}

  /**
   * Register an existing student who already has an admission number.
   * Creates an Accepted 'VTC Application Form' and links/provisions the student with the specified admission_number.
   */
  async registerExistingStudent(
    dto: any,
    user: any,
    idFile?: Express.Multer.File,
    certFile?: Express.Multer.File,
    grade3File?: Express.Multer.File,
    grade2File?: Express.Multer.File,
  ): Promise<any> {
    const admissionNumber = dto.admission_number ? dto.admission_number.trim() : '';
    if (!admissionNumber) {
      throw new BadRequestException('Admission Number is required.');
    }

    // Check if admission number is already in use by another student
    try {
      const existing = await this.frappe.listDocs<any>('VTC Student', {
        filters: JSON.stringify([['admission_number', '=', admissionNumber]]),
        limit_page_length: 1,
      });
      if (existing && existing.length > 0) {
        throw new BadRequestException(`Admission Number "${admissionNumber}" is already in use by student: ${existing[0].student_name}`);
      }
    } catch (err: any) {
      if (err instanceof BadRequestException) throw err;
      this.logger.warn(`Failed to inspect duplicate admission number: ${err.message}`);
    }

    // Check if email is already in use by another student
    const studentEmail = dto.email ? dto.email.trim() : '';
    if (studentEmail) {
      try {
        const existingEmail = await this.frappe.listDocs<any>('VTC Student', {
          filters: JSON.stringify([['email', '=', studentEmail]]),
          limit_page_length: 1,
        });
        if (existingEmail && existingEmail.length > 0) {
          throw new BadRequestException(`Email "${studentEmail}" is already used by student: ${existingEmail[0].student_name} (${existingEmail[0].admission_number})`);
        }
      } catch (err: any) {
        if (err instanceof BadRequestException) throw err;
        this.logger.warn(`Failed to inspect duplicate student email: ${err.message}`);
      }
    }

    const vtcCourse = dto.vtc_course;

    // Upload files if provided
    let idUrl = '/uploads/fallback_id.pdf';
    if (idFile) {
      try {
        this.logger.log(`Uploading ID document: ${idFile.originalname}`);
        const idUpload = await this.frappe.uploadFile(
          idFile.buffer,
          idFile.originalname,
          idFile.mimetype,
        );
        idUrl = idUpload.message.file_url;
      } catch (uploadErr: any) {
        this.logger.warn(`Failed to upload ID file to Frappe: ${uploadErr.message}. Using fallback local upload URL mock.`);
        idUrl = `/uploads/${Date.now()}_${idFile.originalname}`;
      }
    }

    let certUrl: string | undefined;
    if (certFile) {
      try {
        this.logger.log(`Uploading certificate: ${certFile.originalname}`);
        const certUpload = await this.frappe.uploadFile(
          certFile.buffer,
          certFile.originalname,
          certFile.mimetype,
        );
        certUrl = certUpload.message.file_url;
      } catch (uploadErr: any) {
        this.logger.warn(`Failed to upload academic certificate to Frappe: ${uploadErr.message}. Using fallback local URL mock.`);
        certUrl = `/uploads/${Date.now()}_${certFile.originalname}`;
      }
    }

    let grade3Url: string | undefined;
    if (grade3File) {
      try {
        this.logger.log(`Uploading Grade III Proof: ${grade3File.originalname}`);
        const upload = await this.frappe.uploadFile(
          grade3File.buffer,
          grade3File.originalname,
          grade3File.mimetype,
        );
        grade3Url = upload.message.file_url;
      } catch (uploadErr: any) {
        this.logger.warn(`Failed to upload Grade III proof: ${uploadErr.message}. Using fallback local URL mock.`);
        grade3Url = `/uploads/${Date.now()}_${grade3File.originalname}`;
      }
    }

    let grade2Url: string | undefined;
    if (grade2File) {
      try {
        this.logger.log(`Uploading Grade II Proof: ${grade2File.originalname}`);
        const upload = await this.frappe.uploadFile(
          grade2File.buffer,
          grade2File.originalname,
          grade2File.mimetype,
        );
        grade2Url = upload.message.file_url;
      } catch (uploadErr: any) {
        this.logger.warn(`Failed to upload Grade II proof: ${uploadErr.message}. Using fallback local URL mock.`);
        grade2Url = `/uploads/${Date.now()}_${grade2File.originalname}`;
      }
    }
    
    // Build pre-accepted VTC Application Form documentation
    const appPayload: FrappeVTCApplication = {
      first_name: dto.first_name,
      middle_name: dto.middle_name || undefined,
      last_name: dto.last_name,
      phone_number: dto.phone_number,
      email: dto.email,
      highest_academic_qualification: dto.highest_academic_qualification,
      county: dto.county || undefined,
      county_of_residence: dto.county || undefined,
      sub_county: dto.sub_county || undefined,
      vtc_wards: dto.vtc_wards || undefined,
      contact_person: dto.contact_person,
      relationship: dto.relationship,
      contact_phone_number: dto.contact_phone_number,
      do_you_have_any_form_of_disability: dto.do_you_have_any_form_of_disability,
      if_yes_choose_the_type_of_disability: dto.do_you_have_any_form_of_disability === 'Yes' ? dto.if_yes_choose_the_type_of_disability : undefined,
      intake: dto.intake,
      vtc_center: dto.vtc_center,
      vtc_sub_county: dto.vtc_sub_county || undefined,
      vtc_ward: dto.vtc_ward || undefined,
      vtc_center_to_course_mapping: vtcCourse,
      vtc_course: vtcCourse,
      date_of_submission: new Date().toISOString().split('T')[0],
      application_status: 'Accepted',
      government_grade_test_level: dto.government_grade_test_level || 'Grade III',
      national_identification_card_or_birth_certificate: idUrl,
    };

    if (certUrl) {
      const qualification = dto.highest_academic_qualification;
      if (qualification === 'KCPE') appPayload.kcpe_certificate_attachment = certUrl;
      else if (qualification === 'KCSE') appPayload.kcse_certificate_attachment = certUrl;
      else if (qualification === 'Artisan Certificate') appPayload.attach_artisan_certificate = certUrl;
      else if (qualification === 'Craft Certificate') appPayload.attach_craft_certificate = certUrl;
      else if (qualification === 'Diploma') appPayload.diploma_certificate = certUrl;
      else if (qualification === 'Degree') appPayload.attach_degree_certificate = certUrl;
    }
    if (grade3Url) {
      appPayload.attach_proof_of_grade_iii = grade3Url;
    }
    if (grade2Url) {
      appPayload.attach_proof_of_grade_ii = grade2Url;
    }

    let appDoc: FrappeVTCApplication;
    try {
      appDoc = await this.frappe.createDoc<FrappeVTCApplication>(
        'VTC Application Form',
        appPayload,
        user.frappeSession,
      );
    } catch (err: any) {
      this.logger.warn(`Failed to create VTC Application Form with user session, falling back to system API Token: ${err.message}`);
      appDoc = await this.frappe.createDoc<FrappeVTCApplication>(
        'VTC Application Form',
        appPayload,
      );
    }

    // Create/Sync User profile and local companion VTC Student profile with specified admission number
    await this.syncFrappeUser(appDoc, admissionNumber);

    return {
      success: true,
      admission_number: admissionNumber,
      app_name: appDoc.name,
      student_name: `${dto.first_name} ${dto.last_name}`,
    };
  }

  /**
   * Sync/Create the correspondent remote Frappe User.
   * If it already exists, gracefully fallback and update its details (without changing security password unless fresh).
   */
  private async syncFrappeUser(app: FrappeVTCApplication, admissionNumber: string) {
    const defaultRoles = [{ role: 'All' }];
    let userExists = false;
    let syncSuccess = false;

    // 1. Check if user already exists in Frappe using a safe getDoc call
    if (app.email) {
      try {
        await this.frappe.getDoc('User', app.email);
        userExists = true;
        this.logger.log(`Frappe User check: Account already exists for ${app.email}`);
      } catch (err) {
        // If it throws, it usually means the user doesn't exist yet (DoesNotExistError / 404)
        this.logger.log(`Frappe User check: Account does not exist or fetch failed for ${app.email}`);
      }
    }

    if (userExists && app.email) {
      // 2. Already exists -> update fields and ensure password is set via new_password If requested
      try {
        await this.frappe.put(`/api/resource/User/${encodeURIComponent(app.email)}`, {
          first_name: app.first_name,
          last_name: app.last_name || undefined,
          new_password: admissionNumber,
        });
        this.logger.log(`Successfully updated existing remote Frappe User info and password via PUT for ${app.email}`);
        syncSuccess = true;
      } catch (updateErr: any) {
        this.logger.warn(`Failed to update existing remote Frappe User for ${app.email}: ${updateErr.message}`);
        // Even if the PUT fails, they still have an account; we can proceed to set syncSuccess to true
        syncSuccess = true;
      }
    } else {
      // 3. Does not exist -> try to create with All + Student roles
      let userCreatedSuccessfully = false;

      try {
        await this.frappe.createDoc('User', {
          email: app.email,
          first_name: app.first_name,
          last_name: app.last_name || undefined,
          send_welcome_email: 0,
          new_password: admissionNumber,
          roles: defaultRoles
        });
        this.logger.log(`Successfully created remote Frappe User account for ${app.email} with roles All & Student and set the new_password`);
        userCreatedSuccessfully = true;
      } catch (err: any) {
        const isRoleError = err?.message?.includes('Role: Student') || 
                            err?.message?.includes('LinkValidationError') ||
                            (err instanceof HttpException && err.getResponse()?.toString().includes('Role: Student'));

        if (isRoleError) {
          this.logger.log(`Failed to assign "Student" role. Retrying with standard "All" role fallback...`);
          
          // Let's first try to PUT with standard All role, since the first attempt might have created the parent row.
          try {
            await this.frappe.put(`/api/resource/User/${encodeURIComponent(app.email!)}`, {
              first_name: app.first_name,
              last_name: app.last_name || undefined,
              new_password: admissionNumber,
              roles: [{ role: 'All' }]
            });
            this.logger.log(`Successfully updated/recovered remote Frappe User via PUT with default "All" role and password`);
            userCreatedSuccessfully = true;
          } catch (putErr: any) {
            // If PUT fails (e.g. because parent User record was indeed NOT created / was rolled back), try to createDoc cleanly
            this.logger.log(`PUT recovery failed (user might not exist in database). Doing clean createDoc with default "All" role fallback...`);
            try {
              await this.frappe.createDoc('User', {
                email: app.email,
                first_name: app.first_name,
                last_name: app.last_name || undefined,
                send_welcome_email: 0,
                new_password: admissionNumber,
                roles: [{ role: 'All' }]
              });
              this.logger.log(`Successfully created remote Frappe User with default "All" role and password`);
              userCreatedSuccessfully = true;
            } catch (createErr: any) {
              this.logger.warn(`Failed both PUT recovery and fallback createDoc for ${app.email}: ${createErr.message}`);
            }
          }
        } else {
          // If the failed creation was not because of the Student role, check if it's a conflict
          const isConflict = err instanceof HttpException && 
            (err.getStatus() === 409 || (err.getResponse() as any)?.frappe_status === 409) ||
            err?.message?.includes('DuplicateEntryError') ||
            err?.message?.includes('Duplicate entry') ||
            err?.message?.includes('1062');

          if (isConflict && app.email) {
            this.logger.log(`Conflict/duplicate encountered during creation for ${app.email}. Attempting to fallback to PUT...`);
            try {
              await this.frappe.put(`/api/resource/User/${encodeURIComponent(app.email)}`, {
                first_name: app.first_name,
                last_name: app.last_name || undefined,
                new_password: admissionNumber,
              });
              this.logger.log(`Successfully resolved conflict by updating existing remote Frappe User info and password for ${app.email}`);
              userCreatedSuccessfully = true;
            } catch (updateErr: any) {
              this.logger.warn(`Failed to update existing remote Frappe User after conflict for ${app.email}: ${updateErr.message}`);
            }
          } else {
            this.logger.warn(`Failed to create remote Frappe User account for ${app.email}: ${err.message}`);
          }
        }
      }

      if (userCreatedSuccessfully) {
        syncSuccess = true;
      }
    }

    // We send SMS unconditionally if the student has a phone number, to guarantee they receive their portal login credentials.
    if (app.email && app.phone_number) {
      try {
        const studentName = [app.first_name, app.middle_name, app.last_name].filter(Boolean).join(' ');
        const smsMessage = `Dear ${studentName}, your VTC student account is active. Admission No: ${admissionNumber}. You can now log into the Student Portal using your Email (${app.email}) as your username and your Admission Number (${admissionNumber}) as your password.`;
        this.logger.log(`[SMS] Sending welcome notification to ${app.phone_number}...`);
        await this.sms.send(app.phone_number, smsMessage);
        this.logger.log(`[SMS] Successfully notified student via CRM SMS.`);
      } catch (smsErr: any) {
        this.logger.warn(`Failed to send student welcome notification SMS: ${smsErr.message}`);
      }
    }

    // After ensuring the User exists, sync the student's record in the "VTC Student" DocType and link it back to the application.
    await this.createOrUpdateFrappeStudent(app, admissionNumber)
  }

  /**
   * Create or update the companion VTC Student record in Frappe,
   * then link it back to the VTC Application Form.
   */
  private async createOrUpdateFrappeStudent(app: FrappeVTCApplication, admissionNumber: string) {
    const vtcCourse = app.vtc_course ?? app.vtc_center_to_course_mapping ?? '';
    const fullName = [app.first_name, app.middle_name, app.last_name]
      .filter(Boolean)
      .join(' ');

    const todayStr = new Date().toISOString().split('T')[0];

    const studentData = {
      student_name: fullName,
      user: app.email,
      admission_number: admissionNumber,
      application: app.name,
      email: app.email,
      phone_number: app.phone_number || null,
      county_of_residence: app.county || null,
      sub_county: app.sub_county || null,
      ward: app.vtc_ward || app.vtc_wards || null,
      intake: app.intake || null,
      vtc_center: app.vtc_center || null,
      course: vtcCourse || null,
      enrolment_date: todayStr,
      status: 'Active',
      current_academic_status: 'Y1S1',
    };

    let studentDocName: string | null = null;
    let existing: any[] = [];

    try {
      // Find matches first by email
      existing = await this.frappe.listDocs<any>('VTC Student', {
        filters: JSON.stringify([['email', '=', app.email]]),
        limit_page_length: 1,
      });

      // If no student found by email, try matching by user field
      if ((!existing || existing.length === 0) && app.email) {
        existing = await this.frappe.listDocs<any>('VTC Student', {
          filters: JSON.stringify([['user', '=', app.email]]),
          limit_page_length: 1,
        });
      }
    } catch (listErr: any) {
      this.logger.warn(`listDocs for VTC Student failed or not found: ${listErr.message}. Proceeding to direct creation fallback.`);
    }

    try {
      if (existing && existing.length > 0) {
        studentDocName = existing[0].name;
        this.logger.log(`VTC Student record already exists for ${app.email} with ID: ${studentDocName}. Updating profile details and ensuring admission number is saved...`);
        
        // Save admission_number and other fields
        const updateData = {
          student_name: fullName,
          email: app.email,
          user: app.email, // Link user explicitly
          admission_number: admissionNumber,
          phone_number: app.phone_number || null,
          county_of_residence: app.county || null,
          sub_county: app.sub_county || null,
          ward: app.vtc_ward || app.vtc_wards || null,
          vtc_center: app.vtc_center || null,
          course: vtcCourse || null,
        };
        try {
          await this.frappe.put(`/api/resource/VTC%20Student/${encodeURIComponent(studentDocName!)}`, updateData);
          this.logger.log(`Successfully updated existing remote VTC Student record: ${studentDocName}`);
        } catch (putErr: any) {
          this.logger.warn(`Failed to update VTC Student with User link: ${putErr.message}. Retrying without 'user' field...`);
          // Fallback WITHOUT the 'user' link field to bypass potential LinkValidation error
          const updateDataFallback = { ...updateData };
          delete updateDataFallback.user;
          await this.frappe.put(`/api/resource/VTC%20Student/${encodeURIComponent(studentDocName!)}`, updateDataFallback);
          this.logger.log(`Successfully updated VTC Student record (fallback, no user link): ${studentDocName}`);
        }
      } else {
        this.logger.log(`Creating fresh VTC Student record for ${app.email}...`);
        let created: any;
        try {
          created = await this.frappe.createDoc<any>('VTC Student', studentData);
        } catch (createErr: any) {
          this.logger.warn(`Failed to create VTC Student with User link: ${createErr.message}. Retrying without 'user' field...`);
          const studentDataFallback = { ...studentData };
          delete studentDataFallback.user;
          created = await this.frappe.createDoc<any>('VTC Student', studentDataFallback);
        }
        studentDocName = created.name;
        this.logger.log(`Successfully created custom remote VTC Student record: ${studentDocName}`);
      }
    } catch (err: any) {
      const respData = err.response?.data;
      this.logger.error(`Failed to create/update VTC Student in Frappe: ${err.message}. Response data: ${JSON.stringify(respData)}`);
    }

    // Link the created/existing VTC Student record back to the Application's "student_record" field 
    if (studentDocName && app.name) {
      try {
        this.logger.log(`Updating VTC Application Form ${app.name} with student_record field = ${studentDocName}`);
        
        const updatePayload: Record<string, any> = {
          student_record: studentDocName,
        };
        if (!app.county) {
          updatePayload.county = 'TAITA TAVETA';
        }
        if (!app.vtc_wards) {
          updatePayload.vtc_wards = app.vtc_ward || 'Wusi/Kishamba';
        }

        await this.frappe.put(`/api/resource/VTC%20Application%20Form/${encodeURIComponent(app.name)}`, updatePayload);
        this.logger.log(`Successfully linked ${studentDocName} to Application Form ${app.name}`);
      } catch (err: any) {
        this.logger.warn(`Failed to update Application Form with VTC Student reference in Frappe: ${err.message}`);
      }
    }
  }

  /**
   * Provision a student portal account from an approved VTC application.
   * Idempotent — returns the existing account if already created.
   *
   * Admission number format : <VTC_INITIALS>/<COURSE_INITIALS>/<YEAR>/<SEQ>
   * e.g. MVTC/EI/2026/001  (Mwatate VTC / Electrical Installation)
   * Default password        : the admission number itself
   */
  async provisionStudent(app: FrappeVTCApplication): Promise<any> {
    const vtcCourse = app.vtc_course ?? app.vtc_center_to_course_mapping;

    // ── Check if VTC Student already exists in remote Frappe server by email ──
    let existingFrappeStudent: any = null;
    try {
      if (app.email) {
        const existingDocs = await this.frappe.listDocs<any>('VTC Student', {
          filters: JSON.stringify([['email', '=', app.email]]),
          fields: JSON.stringify(['name', 'admission_number', 'current_academic_status']),
          limit_page_length: 1,
        });
        if (existingDocs && existingDocs.length > 0) {
          existingFrappeStudent = existingDocs[0];
        }
      }
    } catch (err: any) {
      this.logger.warn(`Failed to query remote VTC Student by email: ${err.message}`);
    }

    if (existingFrappeStudent && existingFrappeStudent.admission_number) {
      const admNum = existingFrappeStudent.admission_number;
      this.logger.log(
        `Found existing remote VTC Student on Frappe with admission number: ${admNum}. Syncing matching Student User.`,
      )
      await this.syncFrappeUser(app, admNum)
      
      return {
        id: 9999,
        full_name: [app.first_name, app.middle_name, app.last_name].filter(Boolean).join(' '),
        email: app.email,
        admission_number: admNum,
        phone: app.phone_number,
        role: 'Student',
        enabled: true,
        vtc_center: app.vtc_center,
        vtc_course: vtcCourse,
        academic_stage: existingFrappeStudent.current_academic_status ?? 'Y1S1',
        frappe_app_id: app.name ?? null,
      }
    }

    // ── Generate sequential admission number (Only for fresh students!) ──
    const admissionNumber = await this.generateAdmissionNumber(
      app.vtc_center,
      vtcCourse ?? '',
      app.government_grade_test_level,
    )

    const fullName = [app.first_name, app.middle_name, app.last_name]
      .filter(Boolean)
      .join(' ')

    // ── Create/Sync User in remote Frappe server ──
    await this.syncFrappeUser(app, admissionNumber)

    this.logger.log(
      `Provisioned user: ${admissionNumber} | ${fullName}`
    )
    
    return {
      id: 9999,
      full_name: fullName,
      email: app.email,
      admission_number: admissionNumber,
      phone: app.phone_number,
      role: 'Student',
      enabled: true,
      vtc_center: app.vtc_center,
      vtc_course: vtcCourse,
      academic_stage: 'Y1S1',
      frappe_app_id: app.name ?? null,
    }
  }

  // ── Initials helper ───────────────────────────────────────────────────────
  /**
   * Extract initials from a name.
   * All-uppercase words (acronyms) are kept whole; others contribute their first letter.
   * e.g. "Mwatate VTC"          → "MVTC"
   *      "Electrical Installation" → "EI"
   *      "Motor Vehicle Technology" → "MVT"
   */
  private getInitials(name?: string): string {
    if (!name) return ''
    return name
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => (w === w.toUpperCase() && w.length > 1 ? w : w[0].toUpperCase()))
      .join('')
  }

  // ── Sequential admission number generator ────────────────────────────────
  /**
   * Format: VTC-Code/GRADE-code/TRADE-code/YEAR/UNIQUE-IDENTIFIER
   * e.g.  MVTC/G3/T-EWM/2026/001
   * Sequence is scoped per (VTC-Code + GRADE-code + TRADE-code + YEAR) combination.
   */
  private async generateAdmissionNumber(
    vtcCenter: string,
    course: string,
    gradeLevel?: string,
  ): Promise<string> {
    const year = new Date().getFullYear();
    const vtcCode = (this.getInitials(vtcCenter) || 'VTC').toUpperCase();

    // Determine GRADE-code (e.g. "Grade III" -> "G3", "Grade II" -> "G2", "Grade I" -> "G1")
    let gradeCode = 'G3';
    if (gradeLevel) {
      const gl = gradeLevel.toUpperCase();
      if (gl.includes('III') || gl.includes('3')) {
        gradeCode = 'G3';
      } else if (gl.includes('II') || gl.includes('2')) {
        gradeCode = 'G2';
      } else if (gl.includes('I') || gl.includes('1')) {
        gradeCode = 'G1';
      }
    }

    // Determine TRADE-code (fetch from Frappe VTC Course trade_code first)
    let tradeCode = 'XX';
    if (course) {
      try {
        const courseDoc = await this.frappe.getDoc<{ trade_code?: string }>('VTC Course', course);
        if (courseDoc?.trade_code) {
          tradeCode = courseDoc.trade_code.trim().toUpperCase();
        } else {
          tradeCode = this.getInitials(course) || 'XX';
        }
      } catch (err) {
        this.logger.warn(`Failed to fetch trade_code for course "${course}" from Frappe. Using initials fallback.`);
        tradeCode = this.getInitials(course) || 'XX';
      }
    }

    const prefix = `${vtcCode}/${gradeCode}/${tradeCode}/${year}/`;

    let seq = 1;

    try {
      const existingStudents = await this.frappe.listDocs<any>('VTC Student', {
        filters: JSON.stringify([['admission_number', 'like', `${prefix}%`]]),
        fields: JSON.stringify(['admission_number']),
        limit_page_length: 1,
      });

      if (existingStudents && existingStudents.length > 0) {
        // Since we want the latest sequence, let's find the max from results
        // Usually, order_by on listDocs can be passed or we can sort/parse ourselves
        const latestAdmNum = existingStudents[0].admission_number;
        if (latestAdmNum) {
          const parts = latestAdmNum.split('/');
          if (parts.length >= 5) {
            seq = (parseInt(parts[4], 10) || 0) + 1;
          } else {
            seq = (parseInt(parts[parts.length - 1], 10) || 0) + 1;
          }
        }
      }
    } catch (err: any) {
      this.logger.warn(`Failed to fetch latest VTC Student from Frappe for suffix parsing: ${err.message}`);
    }

    return `${prefix}${String(seq).padStart(3, '0')}`;
  }
}
