// ── Frappe / VTC domain types ──────────────────────────────────────

export interface VTC {
  name: string;
  sub_county?: string;
  ward?: string;
  vtc_manager_name?: string;
  vtc_manager_phone_number?: string;
  vtc_manager_email?: string;
}

export interface Course {
  name: string;
  course_name: string;
  vtc: string;
}

/** A record from the "VTC Course To Center Mapping" DocType */
export interface CourseMappingRecord {
  name: string;
  vtc_center: string;
  vtc_course: string;  // the actual VTC Course name / display label
}

export interface IntakeCycle {
  name: string;
  start_date?: string;
  end_date?: string;
  is_active: 0 | 1;
}

export interface VTCApplication {
  name?: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  phone_number: string;
  email: string;
  highest_academic_qualification: string;
  is_a_resident_of_taita_taveta_county?: string;
  county?: string;
  sub_county?: string;
  ward?: string;
  vtc_wards?: string;
  contact_person: string;
  relationship: string;
  contact_phone_number: string;
  do_you_have_any_form_of_disability: string;
  if_yes_choose_the_type_of_disability?: string;
  /** Select field: January | May | September */
  intake: string;
  /** Link to VTC Centre doctype */
  vtc_center: string;
  vtc_sub_county?: string;
  vtc_ward?: string;
  /** Link to VTC Course To Center Mapping (filtered by vtc_center) */
  vtc_center_to_course_mapping: string;
  /** Hidden linked field – actual VTC Course pulled from mapping */
  vtc_course?: string;
  government_grade_test_level: string;
  attach_proof_of_grade_iii?: string;
  attach_proof_of_grade_ii?: string;
  national_identification_card_or_birth_certificate?: string;
  highest_academic_certificate?: string;
  kcpe_certificate_attachment?: string;
  kcse_certificate_attachment?: string;
  attach_artisan_certificate?: string;
  attach_craft_certificate?: string;
  diploma_certificate?: string;
  attach_degree_certificate?: string;
  vtc_manager_name?: string;
  vtc_manager_phone_number?: string;
  vtc_manager_email?: string;
  application_status?: ApplicationStatus;
  creation?: string;
  modified?: string;
}

export type ApplicationStatus = 'New' | 'Pending Approval' | 'Accepted' | 'Rejected';

// ── Auth / Roles ───────────────────────────────────────────────────

export type UserRole = string;

export interface AuthUser {
  username: string;
  full_name: string;
  email: string;
  roles: UserRole[];
  admission_number?: string | null;
  vtc_center?: string | null;
  vtc_course?: string | null;
  academic_stage?: string | null;
  admission_letter?: string | null;
  must_change_password?: boolean;
  onboarded?: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  // Step 1 — OTP required (login response)
  status?: 'otp_required'
  session_token?: string
  phone_hint?: string
  // Step 2 — fully authenticated (verify-otp response)
  access_token?: string
  user?: AuthUser
}

// ── API response wrappers ─────────────────────────────────────────

export interface ApiList<T> {
  data: T[];
}

export interface ApiError {
  message: string;
  statusCode: number;
}
