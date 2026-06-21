import {
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Matches,
} from 'class-validator';

const QUALIFICATION_OPTIONS = [
  'KCPE',
  'KCSE',
  'Artisan Certificate',
  'Craft Certificate',
  'Diploma',
  'Degree',
];

const RELATIONSHIP_OPTIONS = [
  'Father',
  'Mother',
  'Spouse',
  'Guardian',
  'Sponsor',
  'Brother',
  'Sister',
];

const INTAKE_OPTIONS = ['January', 'May', 'September'];

const GRADE_TEST_OPTIONS = [
  'Grade III',
  'Grade II',
  'Grade I',
];

export class CreateVtcApplicationDto {
  // ── Basic Details ──────────────────────────────────────────
  @IsString()
  @IsNotEmpty()
  first_name: string;

  @IsString()
  @IsOptional()
  middle_name?: string;

  @IsString()
  @IsNotEmpty()
  last_name: string;

  /** Kenyan phone number: 07XXXXXXXX or +2547XXXXXXXX */
  @IsString()
  @Matches(/^(\+?254|0)\d{9}$/, {
    message: 'phone_number must be a valid Kenyan number (e.g. 0712345678)',
  })
  phone_number: string;

  @IsEmail({}, { message: 'email must be a valid email address' })
  email: string;

  @IsString()
  @IsNotEmpty()
  highest_academic_qualification: string;

  // ── Residence ──────────────────────────────────────────────
  @IsString()
  @IsNotEmpty()
  county: string;

  @IsString()
  @IsNotEmpty()
  sub_county: string;

  @IsString()
  @IsNotEmpty()
  vtc_wards: string;

  // ── Contact ────────────────────────────────────────────────
  @IsString()
  @IsNotEmpty()
  contact_person: string;

  @IsIn(RELATIONSHIP_OPTIONS)
  relationship: string;

  @IsString()
  @Matches(/^(\+?254|0)\d{9}$/, {
    message:
      'contact_phone_number must be a valid Kenyan number (e.g. 0712345678)',
  })
  contact_phone_number: string;

  // ── Disability ─────────────────────────────────────────────
  @IsIn(['Yes', 'No'])
  do_you_have_any_form_of_disability: string;

  @IsString()
  @IsOptional()
  if_yes_choose_the_type_of_disability?: string;

  // ── Course Details ─────────────────────────────────────────
  @IsIn(INTAKE_OPTIONS)
  intake: string;

  @IsString()
  @IsNotEmpty()
  vtc_center: string;

  @IsString()
  @IsOptional()
  vtc_sub_county?: string;

  @IsString()
  @IsOptional()
  vtc_ward?: string;

  /** Link to VTC Course To Center Mapping */
  @IsString()
  @IsNotEmpty()
  vtc_center_to_course_mapping: string;

  /** Hidden – actual VTC Course (auto-populated from mapping) */
  @IsString()
  @IsOptional()
  vtc_course?: string;

  @IsIn(GRADE_TEST_OPTIONS)
  government_grade_test_level: string;

  // ── Attachments (Frappe file URLs, set after upload) ───────
  @IsString()
  @IsOptional()
  national_identification_card_or_birth_certificate?: string;

  @IsString()
  @IsOptional()
  highest_academic_certificate?: string;

  @IsString()
  @IsOptional()
  kcpe_certificate_attachment?: string;

  @IsString()
  @IsOptional()
  kcse_certificate_attachment?: string;

  @IsString()
  @IsOptional()
  attach_artisan_certificate?: string;

  @IsString()
  @IsOptional()
  attach_craft_certificate?: string;

  @IsString()
  @IsOptional()
  diploma_certificate?: string;

  @IsString()
  @IsOptional()
  attach_degree_certificate?: string;

  @IsString()
  @IsOptional()
  attach_proof_of_grade_iii?: string;

  @IsString()
  @IsOptional()
  attach_proof_of_grade_ii?: string;

  // ── VTC Manager (auto-filled, stored for reference) ────────
  @IsString()
  @IsOptional()
  vtc_manager_name?: string;

  @IsString()
  @IsOptional()
  vtc_manager_phone_number?: string;

  @IsString()
  @IsOptional()
  vtc_manager_email?: string;
}
