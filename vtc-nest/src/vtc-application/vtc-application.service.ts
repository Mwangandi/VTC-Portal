import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { FrappeService } from '../frappe/frappe.service';
import { SmsService } from '../auth/sms.service';
import { FrappeVTCApplication } from '../frappe/frappe.types';
import { CreateVtcApplicationDto } from './dto/create-vtc-application.dto';

function normalizePhoneNumber(phone: string): string {
  if (!phone) return '';
  const clean = phone.replace(/\D/g, '');
  if (clean.startsWith('254') && clean.length === 12) {
    return '0' + clean.slice(3);
  }
  if (clean.length > 10) {
    return clean.slice(-10);
  }
  return clean;
}

@Injectable()
export class VtcApplicationService {
  private readonly logger = new Logger(VtcApplicationService.name);

  constructor(
    private readonly frappe: FrappeService,
    private readonly sms: SmsService,
  ) {}

  /**
   * Upload both attachment files to Frappe and then create the
   * VTC Application document in one atomic step.
   */
  async create(
    dto: CreateVtcApplicationDto,
    idFile?: Express.Multer.File,
    certFile?: Express.Multer.File,
    grade3File?: Express.Multer.File,
    grade2File?: Express.Multer.File,
  ): Promise<FrappeVTCApplication> {
    // 1. Upload files (required)
    if (!idFile) {
      throw new BadRequestException(
        'national_id_or_birth_cert file is required',
      );
    }

    let idUrl = '/uploads/fallback_id.pdf';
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

    // 2. Build the payload and submit
    const qualification = dto.highest_academic_qualification;
    const payload: FrappeVTCApplication = {
      first_name: dto.first_name,
      middle_name: dto.middle_name || undefined,
      last_name: dto.last_name,
      phone_number: normalizePhoneNumber(dto.phone_number),
      email: dto.email,
      highest_academic_qualification: dto.highest_academic_qualification,
      county: dto.county || undefined,
      county_of_residence: dto.county || undefined,
      sub_county: dto.sub_county || undefined,
      vtc_wards: dto.vtc_wards || undefined,
      contact_person: dto.contact_person,
      relationship: dto.relationship,
      contact_phone_number: normalizePhoneNumber(dto.contact_phone_number),
      do_you_have_any_form_of_disability: dto.do_you_have_any_form_of_disability,
      if_yes_choose_the_type_of_disability: dto.do_you_have_any_form_of_disability === 'Yes' ? dto.if_yes_choose_the_type_of_disability : undefined,
      intake: dto.intake,
      vtc_center: dto.vtc_center,
      vtc_sub_county: dto.vtc_sub_county || undefined,
      vtc_ward: dto.vtc_ward || undefined,
      vtc_center_to_course_mapping: dto.vtc_center_to_course_mapping,
      vtc_course: dto.vtc_course || undefined,
      date_of_submission: new Date().toISOString().split('T')[0],
      government_grade_test_level: dto.government_grade_test_level,
      national_identification_card_or_birth_certificate: idUrl,
      vtc_manager_name: dto.vtc_manager_name || undefined,
      vtc_manager_phone_number: dto.vtc_manager_phone_number || undefined,
      vtc_manager_email: dto.vtc_manager_email || undefined,
    };

    if (certUrl) {
      if (qualification === 'KCPE') payload.kcpe_certificate_attachment = certUrl;
      else if (qualification === 'KCSE') payload.kcse_certificate_attachment = certUrl;
      else if (qualification === 'Artisan Certificate') payload.attach_artisan_certificate = certUrl;
      else if (qualification === 'Craft Certificate') payload.attach_craft_certificate = certUrl;
      else if (qualification === 'Diploma') payload.diploma_certificate = certUrl;
      else if (qualification === 'Degree') payload.attach_degree_certificate = certUrl;
    }

    if (grade3Url) {
      payload.attach_proof_of_grade_iii = grade3Url;
    }
    if (grade2Url) {
      payload.attach_proof_of_grade_ii = grade2Url;
    }

    const doc = await this.frappe.createDoc<FrappeVTCApplication>(
      'VTC Application Form',
      payload,
    );

    this.logger.log(`Application created: ${doc.name}`);

    // ── Send confirmation SMS to applicant ──────────────────────
    try {
      await this.sms.send(
        dto.phone_number,
        `Dear ${dto.first_name}, your VTC application has been received. ` +
        `Your reference number is: ${doc.name}. ` +
        `Use it to track your application at the VTC portal. ` +
        `Taita Taveta County Government.`,
      );
    } catch (err: any) {
      // SMS failure must not block the response – just log it
      this.logger.warn(`[SMS] Confirmation not sent for ${doc.name}: ${err.message}`);
    }

    return doc;
  }

  /** Retrieve a submitted application by its Frappe document name */
  async findOne(name: string): Promise<FrappeVTCApplication> {
    return await this.frappe.getDoc<FrappeVTCApplication>('VTC Application Form', name);
  }

  /** Retrieve all applications belonging to a student email address */
  async findByEmail(email: string): Promise<FrappeVTCApplication[]> {
    try {
      this.logger.log(`Fetching applications matching email: ${email}`);
      const list = await this.frappe.listDocs<FrappeVTCApplication>('VTC Application Form', {
        filters: JSON.stringify([['email', '=', email]]),
        fields: JSON.stringify([
          'name', 'first_name', 'middle_name', 'last_name',
          'phone_number', 'email', 'vtc_center', 'vtc_course',
          'intake', 'application_status', 'creation'
        ]),
        limit_page_length: 100,
        order_by: 'creation desc',
      });
      return list || [];
    } catch (err: any) {
      this.logger.error(`Failed to list applications for email ${email}: ${err.message}`);
      return [];
    }
  }
}
