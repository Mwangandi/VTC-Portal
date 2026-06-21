/** Generic Frappe REST API response shapes */

export interface FrappeListResponse<T> {
  data: T[];
}

export interface FrappeDocResponse<T> {
  data: T;
}

export interface FrappeErrorResponse {
  exc_type?: string;
  exception?: string;
  _server_messages?: string;
}

/** Frappe DocTypes mirrored as TypeScript interfaces */

export interface FrappeVTC {
  name: string;
  sub_county?: string;
  ward?: string;
  vtc_manager_name?: string;
  vtc_manager_phone_number?: string;
  vtc_manager_email?: string;
}

export interface FrappeVTCCourse {
  name: string;
  course_name: string;
  vtc: string;
}

export interface FrappeIntakeCycle {
  name: string;
  cycle_name?: string;
  start_date?: string;
  end_date?: string;
  is_active: 0 | 1;
}

export interface FrappeVTCApplication {
  name?: string;
  first_name: string;
  middle_name?: string;
  last_name: string;
  phone_number: string;
  email: string;
  highest_academic_qualification: string;
  county?: string;
  county_of_residence?: string;
  sub_county?: string;
  vtc_wards?: string;
  contact_person: string;
  relationship: string;
  contact_phone_number: string;
  do_you_have_any_form_of_disability: string;
  if_yes_choose_the_type_of_disability?: string;
  /** Select: January | May | September */
  intake: string;
  vtc_center: string;
  vtc_sub_county?: string;
  vtc_ward?: string;
  vtc_center_to_course_mapping: string;
  vtc_course?: string;
  date_of_submission?: string;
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
  application_status?: string;
  creation?: string;
}

export interface FrappeUploadResponse {
  message: {
    name: string;
    file_name: string;
    file_url: string;
    is_private: number;
  };
}
