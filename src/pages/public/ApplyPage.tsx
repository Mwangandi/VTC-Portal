import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { vtcApi } from '../../api/vtc.api'
import { coursesApi } from '../../api/courses.api'
import { applicationsApi } from '../../api/applications.api'
import { INTAKE_OPTIONS } from '../../api/intake-cycles.api'
import type { VTC, CourseMappingRecord } from '../../types'

const QUALIFICATIONS = ['KCPE', 'KCSE', 'Artisan Certificate', 'Craft Certificate', 'Diploma', 'Degree']
const DISABILITY_OPTS = ['No', 'Yes']
const RELATIONSHIPS   = ['Father', 'Mother', 'Spouse', 'Guardian', 'Sponsor', 'Brother', 'Sister']
const GRADE_TESTS     = ['Grade III', 'Grade II', 'Grade I']

const STEPS = [
  'Basic & Residence',
  'Contact & Disability',
  'Course Details',
  'Documents & Review',
]

const emptyForm = () => ({
  first_name: '', middle_name: '', last_name: '',
  phone_number: '', email: '',
  highest_academic_qualification: '',
  county: '',
  sub_county: '',
  vtc_wards: '',
  contact_person: '', relationship: '', contact_phone_number: '',
  do_you_have_any_form_of_disability: 'No',
  if_yes_choose_the_type_of_disability: '',
  intake: '',
  vtc_center: '', vtc_sub_county: '', vtc_ward: '',
  vtc_center_to_course_mapping: '',
  vtc_course: '',
  government_grade_test_level: '',
})

const DISABILITY_TYPES = ['Physical', 'Visual', 'Hearing  Impairment', 'Others']

export function ApplyPage() {

  const [step, setStep]           = useState(0)
  const [vtcs, setVtcs]           = useState<VTC[]>([])
  const [mappings, setMappings]   = useState<CourseMappingRecord[]>([])
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [refNo, setRefNo]         = useState('')

  const [form, setForm] = useState(emptyForm())
  const [idFile, setIdFile]             = useState<File | null>(null)
  const [certFile, setCertFile]         = useState<File | null>(null)
  const [proofOfGrade3File, setProofOfGrade3File] = useState<File | null>(null)
  const [proofOfGrade2File, setProofOfGrade2File] = useState<File | null>(null)
  const [sizeAlert, setSizeAlert] = useState<string | null>(null)
  const [errors, setErrors]     = useState<Partial<typeof form & { idFile: string; certFile: string; proofOfGrade3File: string; proofOfGrade2File: string }>>({})

  const handleFileChange = (
    file: File | null,
    setter: (f: File | null) => void,
    fieldName: string,
    errorKey: 'idFile' | 'certFile' | 'proofOfGrade3File' | 'proofOfGrade2File'
  ) => {
    if (file && file.size > 5 * 1024 * 1024) {
      const msg = `The selected file "${file.name}" for "${fieldName}" exceeds the maximum size of 5 MB. Please upload a document under 5 MB.`;
      setSizeAlert(msg);
      alert(msg);
      setErrors(prev => ({ ...prev, [errorKey]: 'File size is greater than 5 MB' }));
    } else {
      setSizeAlert(null);
      setErrors(prev => {
        const copy = { ...prev };
        delete copy[errorKey];
        return copy;
      });
    }
    setter(file);
  }

  const [counties, setCounties] = useState<{ name: string; county?: string }[]>([])
  const [subCounties, setSubCounties] = useState<{ name: string; parent_county: string; subcounty_name: string }[]>([])
  const [wards, setWards] = useState<{ name: string; parent_sub_county: string; ward_name: string }[]>([])
  const [qualifications, setQualifications] = useState<string[]>(QUALIFICATIONS)

  useEffect(() => {
    vtcApi.list().then(setVtcs)
    vtcApi.listCounties().then(setCounties).catch(() => {})
    vtcApi.listQualifications().then(setQualifications).catch(() => {})
  }, [])

  useEffect(() => {
    if (!form.vtc_center) { setMappings([]); return }
    coursesApi.listMappings(form.vtc_center).then(setMappings)
    const selected = vtcs.find((v) => v.name === form.vtc_center)
    setForm((f) => ({
      ...f,
      vtc_sub_county: selected?.sub_county ?? '',
      vtc_ward:       selected?.ward       ?? '',
      vtc_center_to_course_mapping: '',
      vtc_course: '',
    }))
  }, [form.vtc_center, vtcs])

  // Fetch Subcounties when form.county changes
  useEffect(() => {
    if (!form.county) {
      setSubCounties([]);
      return;
    }
    vtcApi.listSubcounties(form.county).then(setSubCounties).catch(() => {})
    setForm((f) => ({ ...f, sub_county: '', vtc_wards: '' }))
  }, [form.county])

  // Fetch Wards when form.sub_county changes
  useEffect(() => {
    if (!form.sub_county) {
      setWards([]);
      return;
    }
    vtcApi.listWards(form.sub_county).then(setWards).catch(() => {})
    setForm((f) => ({ ...f, vtc_wards: '' }))
  }, [form.sub_county])

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))

  // Validate only fields relevant to the current step
  const validateStep = (s: number): boolean => {
    const e: typeof errors = {}
    if (s === 0) {
      if (!form.first_name.trim())  e.first_name  = 'Required'
      if (!form.last_name.trim())   e.last_name   = 'Required'
      if (!/^(\+254|0)[17]\d{8}$/.test(form.phone_number)) e.phone_number = 'Enter a valid Kenyan phone number'
      if (!form.email.trim())                                              e.email = 'Required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))          e.email = 'Invalid email'
      if (!form.highest_academic_qualification) e.highest_academic_qualification = 'Required'
      if (!form.county)     e.county     = 'Required'
      if (!form.sub_county) e.sub_county = 'Required'
      if (!form.vtc_wards)  e.vtc_wards  = 'Required'
    }
    if (s === 1) {
      if (!form.contact_person.trim()) e.contact_person  = 'Required'
      if (!form.relationship)          e.relationship    = 'Required'
      if (!/^(\+254|0)[17]\d{8}$/.test(form.contact_phone_number)) e.contact_phone_number = 'Enter a valid Kenyan phone number'
      if (form.do_you_have_any_form_of_disability === 'Yes') {
        if (!form.if_yes_choose_the_type_of_disability || form.if_yes_choose_the_type_of_disability === 'Others') e.if_yes_choose_the_type_of_disability = 'Required'
      }
    }
    if (s === 2) {
      if (!form.intake)      e.intake      = 'Required'
      if (!form.vtc_center)  e.vtc_center  = 'Required'
      if (!form.vtc_center_to_course_mapping) e.vtc_center_to_course_mapping = 'Required'
      if (!form.government_grade_test_level) e.government_grade_test_level = 'Required'
    }
    if (s === 3) {
      if (!idFile) {
        e.idFile = 'National ID / Birth Cert copy is required'
      } else if (idFile.size > 5 * 1024 * 1024) {
        e.idFile = 'National ID / Birth Cert copy exceeds the maximum limit of 5 MB'
      }

      if (!certFile) {
        const qual = form.highest_academic_qualification || 'Academic Qualification'
        e.certFile = `${qual} Certificate copy is required`
      } else if (certFile.size > 5 * 1024 * 1024) {
        e.certFile = 'Academic Certificate copy exceeds the maximum limit of 5 MB'
      }

      if (form.government_grade_test_level === 'Grade II') {
        if (!proofOfGrade3File) {
          e.proofOfGrade3File = 'Proof of Grade III Certificate is required'
        } else if (proofOfGrade3File.size > 5 * 1024 * 1024) {
          e.proofOfGrade3File = 'Proof of Grade III Certificate Copy exceeds the maximum limit of 5 MB'
        }
      }

      if (form.government_grade_test_level === 'Grade I') {
        if (!proofOfGrade2File) {
          e.proofOfGrade2File = 'Proof of Grade II Certificate is required'
        } else if (proofOfGrade2File.size > 5 * 1024 * 1024) {
          e.proofOfGrade2File = 'Proof of Grade II Certificate Copy exceeds the maximum limit of 5 MB'
        }
      }
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (validateStep(step)) setStep((s) => s + 1)
  }

  const back = () => {
    setErrors({})
    setStep((s) => s - 1)
  }

  const handleSubmit = async () => {
    if (!validateStep(3)) return
    setLoading(true)
    setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      if (idFile)   fd.append('national_id_file',   idFile)
      if (certFile) fd.append('academic_cert_file', certFile)
      if (proofOfGrade3File) fd.append('proof_of_grade_iii_file', proofOfGrade3File)
      if (proofOfGrade2File) fd.append('proof_of_grade_ii_file', proofOfGrade2File)
      const res = await applicationsApi.submit(fd)
      setRefNo(res.name ?? 'N/A')
      setSubmitted(true)
    } catch (err: unknown) {
      const respData = (err as { response?: { data?: { message?: string | string[] } } })?.response?.data
      const msg = respData?.message
      if (Array.isArray(msg)) {
        setError(msg.join(', '))
      } else {
        setError(msg ?? 'Submission failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  // ── Success screen ──────────────────────────────────────────────
  if (submitted) {
    return (
      <div className="form-container" style={{ textAlign: 'center', paddingTop: '3rem' }}>
          <h2 style={{ color: 'var(--primary)', marginBottom: '.5rem' }}>Application Submitted!</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>Your reference number is:</p>
          <div style={{ background: '#eafaf1', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', padding: '1rem 2rem', display: 'inline-block', fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '1.5rem' }}>
            {refNo}
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '.75rem' }}>
            A confirmation SMS has been sent to your registered phone number with this reference.
          </p>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Please save this number. You can use it at any time to check your application status.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to={`/track?ref=${encodeURIComponent(refNo)}`} className="btn btn-primary">
              Track My Application
            </Link>
            <button className="btn btn-outline" onClick={() => { setForm(emptyForm()); setStep(0); setSubmitted(false) }}>
              Submit Another Application
            </button>
          </div>
      </div>
    )
  }

  // ── Helper: single text field ────────────────────────────────────
  const field = (label: string, key: keyof typeof form, required = false, hint?: string) => (
    <div className="form-group">
      <label className="form-label">{label}{required && <span className="required">*</span>}</label>
      <input className={`form-control${errors[key] ? ' error' : ''}`} value={form[key]} onChange={set(key)} />
      {hint && <span className="form-hint">{hint}</span>}
      {errors[key] && <span className="form-error">{errors[key]}</span>}
    </div>
  )

  // ── Step content ─────────────────────────────────────────────────
  const stepContent = [
    // Step 0 – Basic Details + Residence Details
    <div key="s0">
      {/* ── Basic Details ── */}
      <div className="card form-section">
        <p className="form-section__title">Basic Details</p>
        <div className="form-grid">
          {field('First Name', 'first_name', true)}
          {field('Phone Number', 'phone_number', true, '07XX or +2547XX')}
          {field('Middle Name', 'middle_name')}
          <div className="form-group">
            <label className="form-label">Email<span className="required">*</span></label>
            <input
              className={`form-control${errors.email ? ' error' : ''}`}
              type="email"
              value={form.email}
              onChange={set('email')}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>
          {field('Last Name', 'last_name', true)}
          <div className="form-group">
            <label className="form-label">Highest Academic Qualification<span className="required">*</span></label>
            <select
              className={`form-control${errors.highest_academic_qualification ? ' error' : ''}`}
              value={form.highest_academic_qualification}
              onChange={set('highest_academic_qualification')}
            >
              <option value="">-- Select --</option>
              {qualifications.map((q) => <option key={q}>{q}</option>)}
            </select>
            {errors.highest_academic_qualification && <span className="form-error">{errors.highest_academic_qualification}</span>}
          </div>
        </div>
      </div>

      {/* ── Residence Details ── */}
      <div className="card form-section" style={{ marginTop: '1rem' }}>
        <p className="form-section__title">Residence Details</p>
        <div className="form-grid">
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">County of Residence<span className="required">*</span></label>
            <select
              className={`form-control${errors.county ? ' error' : ''}`}
              value={form.county}
              onChange={set('county')}
            >
              <option value="">-- Select County --</option>
              {counties.map((c) => <option key={c.name} value={c.name}>{c.county || c.name}</option>)}
            </select>
            {errors.county && <span className="form-error">{errors.county}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Sub-County<span className="required">*</span></label>
            {subCounties.length > 0 ? (
              <select
                className={`form-control${errors.sub_county ? ' error' : ''}`}
                value={form.sub_county}
                onChange={set('sub_county')}
                disabled={!form.county}
              >
                <option value="">-- Select Sub-County --</option>
                {subCounties.map((s) => <option key={s.name} value={s.name}>{s.subcounty_name || s.name}</option>)}
              </select>
            ) : (
              <input
                type="text"
                className={`form-control${errors.sub_county ? ' error' : ''}`}
                value={form.sub_county}
                onChange={set('sub_county')}
                placeholder="Enter Sub-County"
                disabled={!form.county}
              />
            )}
            {errors.sub_county && <span className="form-error">{errors.sub_county}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Ward (Select the Sub-County first)<span className="required">*</span></label>
            {wards.length > 0 ? (
              <select
                className={`form-control${errors.vtc_wards ? ' error' : ''}`}
                value={form.vtc_wards}
                onChange={set('vtc_wards')}
                disabled={!form.sub_county}
              >
                <option value="">-- Select Ward --</option>
                {wards.map((w) => <option key={w.name} value={w.name}>{w.ward_name || w.name}</option>)}
              </select>
            ) : (
              <input
                type="text"
                className={`form-control${errors.vtc_wards ? ' error' : ''}`}
                value={form.vtc_wards}
                onChange={set('vtc_wards')}
                placeholder="Enter Ward"
                disabled={!form.sub_county}
              />
            )}
            {errors.vtc_wards && <span className="form-error">{errors.vtc_wards}</span>}
          </div>
        </div>
      </div>
    </div>,

    // Step 1 – Contact Details + Disability
    <div key="s1">
      {/* ── Contact Details ── */}
      <div className="card form-section">
        <p className="form-section__title">Contact Details</p>
        <div className="form-grid">
          {field('Contact Person Name', 'contact_person', true)}
          <div className="form-group">
            <label className="form-label">Relationship<span className="required">*</span></label>
            <select className={`form-control${errors.relationship ? ' error' : ''}`} value={form.relationship} onChange={set('relationship')}>
              <option value="">-- Select --</option>
              {RELATIONSHIPS.map((r) => <option key={r}>{r}</option>)}
            </select>
            {errors.relationship && <span className="form-error">{errors.relationship}</span>}
          </div>
          {field('Contact Phone Number', 'contact_phone_number', true, '07XX or +2547XX')}
        </div>
      </div>

      {/* ── Disability ── */}
      <div className="card form-section" style={{ marginTop: '1rem' }}>
        <p className="form-section__title">Disability</p>
        <div className="form-grid">
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Do you have any form of Disability?<span className="required">*</span></label>
            <select className="form-control" value={form.do_you_have_any_form_of_disability} onChange={set('do_you_have_any_form_of_disability')}>
              {DISABILITY_OPTS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>

          {form.do_you_have_any_form_of_disability === 'Yes' && (
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Type of Disability<span className="required">*</span></label>
              <select
                className={`form-control${errors.if_yes_choose_the_type_of_disability ? ' error' : ''}`}
                value={
                  ['Physical', 'Visual', 'Hearing  Impairment', ''].includes(form.if_yes_choose_the_type_of_disability ?? '')
                    ? form.if_yes_choose_the_type_of_disability
                    : 'Others'
                }
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({ ...f, if_yes_choose_the_type_of_disability: val }));
                }}
              >
                <option value="">-- Choose Type --</option>
                {DISABILITY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {errors.if_yes_choose_the_type_of_disability && <span className="form-error">{errors.if_yes_choose_the_type_of_disability}</span>}

              {(form.if_yes_choose_the_type_of_disability === 'Others' || (form.if_yes_choose_the_type_of_disability && !['Physical', 'Visual', 'Hearing  Impairment'].includes(form.if_yes_choose_the_type_of_disability))) && (
                <div style={{ marginTop: '0.75rem' }}>
                  <label className="form-label">Specify Type of Disability<span className="required">*</span></label>
                  <input
                    type="text"
                    className={`form-control${form.if_yes_choose_the_type_of_disability === 'Others' && errors.if_yes_choose_the_type_of_disability ? ' error' : ''}`}
                    placeholder="Type your disability here"
                    value={form.if_yes_choose_the_type_of_disability === 'Others' ? '' : form.if_yes_choose_the_type_of_disability}
                    onChange={(e) => {
                      const val = e.target.value;
                      setForm((f) => ({ ...f, if_yes_choose_the_type_of_disability: val === '' ? 'Others' : val }));
                    }}
                  />
                  {form.if_yes_choose_the_type_of_disability === 'Others' && errors.if_yes_choose_the_type_of_disability && (
                    <span className="form-error">Please fill in your custom type of disability</span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>,

    // Step 2 – Course Details
    <div key="s2" className="card form-section">
      <p className="form-section__title">Course Details</p>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Intake Cycle<span className="required">*</span></label>
          <select className={`form-control${errors.intake ? ' error' : ''}`} value={form.intake} onChange={set('intake')}>
            <option value="">-- Select --</option>
            {INTAKE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
          </select>
          {errors.intake && <span className="form-error">{errors.intake}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Vocational Training Centre<span className="required">*</span></label>
          <select className={`form-control${errors.vtc_center ? ' error' : ''}`} value={form.vtc_center} onChange={set('vtc_center')}>
            <option value="">-- Select VTC --</option>
            {vtcs.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
          </select>
          {errors.vtc_center && <span className="form-error">{errors.vtc_center}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">VTC Sub-County</label>
          <input className="form-control" value={form.vtc_sub_county} readOnly style={{ background: '#f4f6f9' }} />
        </div>
        <div className="form-group">
          <label className="form-label">VTC Ward</label>
          <input className="form-control" value={form.vtc_ward} readOnly style={{ background: '#f4f6f9' }} />
        </div>
        <div className="form-group" style={{ gridColumn: '1 / -1' }}>
          <label className="form-label">Course Applying For<span className="required">*</span></label>
          <select
            className={`form-control${errors.vtc_center_to_course_mapping ? ' error' : ''}`}
            value={form.vtc_center_to_course_mapping}
            onChange={(e) => {
              const mapping = mappings.find((m) => m.name === e.target.value)
              setForm((f) => ({ ...f, vtc_center_to_course_mapping: e.target.value, vtc_course: mapping?.vtc_course ?? '' }))
            }}
            disabled={mappings.length === 0}
          >
            <option value="">-- Select VTC first --</option>
            {mappings.map((m) => <option key={m.name} value={m.name}>{m.vtc_course}</option>)}
          </select>
          {errors.vtc_center_to_course_mapping && <span className="form-error">{errors.vtc_center_to_course_mapping}</span>}
        </div>
        <div className="form-group">
          <label className="form-label">Government Grade Test Level<span className="required">*</span></label>
          <select className={`form-control${errors.government_grade_test_level ? ' error' : ''}`} value={form.government_grade_test_level} onChange={set('government_grade_test_level')}>
            <option value="">-- Select Grade Test Level --</option>
            {GRADE_TESTS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
          {errors.government_grade_test_level && <span className="form-error">{errors.government_grade_test_level}</span>}
        </div>
      </div>
    </div>,

    // Step 3 – Documents & Review
    <div key="s3">
      <div className="card form-section">
        <p className="form-section__title">Supporting Documents</p>
        {sizeAlert && (
          <div className="alert alert-error" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>⚠️</span>
            <span>{sizeAlert}</span>
          </div>
        )}
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">National ID / Birth Certificate Copy<span className="required">*</span></label>
            <input type="file" className={`form-control${errors.idFile ? ' error' : ''}`} accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => handleFileChange(e.target.files?.[0] ?? null, setIdFile, 'National ID / Birth Certificate Copy', 'idFile')} />
            <span className="form-hint">JPEG, PNG or PDF – max 5 MB</span>
            {errors.idFile && <span className="form-error">{errors.idFile}</span>}
          </div>
          <div className="form-group">
            <label className="form-label">
              {form.highest_academic_qualification 
                ? `Attach ${form.highest_academic_qualification} Certificate` 
                : 'Academic Certificate Copy'}
              <span className="required">*</span>
            </label>
            <input type="file" className={`form-control${errors.certFile ? ' error' : ''}`} accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => handleFileChange(e.target.files?.[0] ?? null, setCertFile, form.highest_academic_qualification ? `${form.highest_academic_qualification} Certificate` : 'Academic Certificate Copy', 'certFile')} />
            <span className="form-hint">JPEG, PNG or PDF – max 5 MB</span>
            {errors.certFile && <span className="form-error">{errors.certFile}</span>}
          </div>

          {form.government_grade_test_level === 'Grade II' && (
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Proof of Grade III Certificate Copy<span className="required">*</span></label>
              <input type="file" className={`form-control${errors.proofOfGrade3File ? ' error' : ''}`} accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => handleFileChange(e.target.files?.[0] ?? null, setProofOfGrade3File, 'Proof of Grade III Certificate Copy', 'proofOfGrade3File')} />
              <span className="form-hint">JPEG, PNG or PDF – max 5 MB (Required for Grade II test level entry)</span>
              {errors.proofOfGrade3File && <span className="form-error">{errors.proofOfGrade3File}</span>}
            </div>
          )}

          {form.government_grade_test_level === 'Grade I' && (
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Proof of Grade II Certificate Copy<span className="required">*</span></label>
              <input type="file" className={`form-control${errors.proofOfGrade2File ? ' error' : ''}`} accept=".jpg,.jpeg,.png,.pdf" onChange={(e) => handleFileChange(e.target.files?.[0] ?? null, setProofOfGrade2File, 'Proof of Grade II Certificate Copy', 'proofOfGrade2File')} />
              <span className="form-hint">JPEG, PNG or PDF – max 5 MB (Required for Grade I test level entry)</span>
              {errors.proofOfGrade2File && <span className="form-error">{errors.proofOfGrade2File}</span>}
            </div>
          )}
        </div>
      </div>

      {/* Review summary */}
      <div className="card form-section">
        <p className="form-section__title">Review Your Details</p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem 2rem', fontSize: '.875rem' }}>
          {[
            ['Full Name', [form.first_name, form.middle_name, form.last_name].filter(Boolean).join(' ')],
            ['Phone', form.phone_number],
            ['Email', form.email || '—'],
            ['Qualification', form.highest_academic_qualification],
            ['County of Residence', form.county || '—'],
            ['Sub-County', form.sub_county || '—'],
            ['Ward', form.vtc_wards || '—'],
            ['Disability', form.do_you_have_any_form_of_disability + (form.do_you_have_any_form_of_disability === 'Yes' && form.if_yes_choose_the_type_of_disability ? ` (${form.if_yes_choose_the_type_of_disability})` : '')],
            ['Emergency Contact', form.contact_person],
            ['Relationship', form.relationship],
            ['Contact Phone', form.contact_phone_number],
            ['Intake', form.intake],
            ['VTC Centre', form.vtc_center],
            ['Course', form.vtc_course || '—'],
            ['Grade Test Level', form.government_grade_test_level],
            ['ID/Birth Cert File', idFile?.name ?? '—'],
            [form.highest_academic_qualification ? `${form.highest_academic_qualification} Copy` : 'Academic Certificate Copy', certFile?.name ?? '—'],
            ...(form.government_grade_test_level === 'Grade II'
              ? [['Grade III Proof File', proofOfGrade3File?.name ?? '—']] as [string, string][]
              : []),
            ...(form.government_grade_test_level === 'Grade I'
              ? [['Grade II Proof File', proofOfGrade2File?.name ?? '—']] as [string, string][]
              : []),
          ].map(([label, value]) => (
            <div key={label}>
              <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{label}: </span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>,
  ]

  return (
    <div className="form-container">
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ color: 'var(--secondary)', fontSize: '1.4rem' }}>VTC Application Form</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '.9rem' }}>
            Taita Taveta County – Vocational Training Centre Enrolment
          </p>
        </div>

        {/* Step indicator */}
        <div className="steps">
          {STEPS.map((label, i) => (
            <div
              key={label}
              className={`step${i === step ? ' step--active' : i < step ? ' step--done' : ''}`}
            >
              <div className="step__circle">
                {i < step ? '✓' : i + 1}
              </div>
              <span className="step__label">{label}</span>
            </div>
          ))}
        </div>

        {/* Current step content */}
        {stepContent[step]}

        {/* Error */}
        {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        {/* Navigation buttons */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={back}
            disabled={step === 0}
          >
            ← Back
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={next}>
              Next →
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Application'}
            </button>
          )}
        </div>
    </div>
  )
}

