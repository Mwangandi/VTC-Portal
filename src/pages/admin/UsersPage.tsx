import { useEffect, useState } from 'react'
import { Layout } from '../../components/Layout/Layout'
import { Modal } from '../../components/ui/Modal'
import { usersApi, type LocalUser, type CreateUserPayload, type VtcManager } from '../../api/users.api'
import { vtcApi } from '../../api/vtc.api'
import { coursesApi } from '../../api/courses.api'
import type { VTC, CourseMappingRecord } from '../../types'

const ROLES = ['Student', 'VTC Administrator']

const emptyForm = (): CreateUserPayload => ({
  full_name: '',
  email: '',
  admission_number: '',
  phone: '',
  role: 'Student',
  password: '',
})

const emptyStudentForm = () => ({
  first_name: '',
  middle_name: '',
  last_name: '',
  phone_number: '',
  email: '',
  highest_academic_qualification: 'KCSE',
  county: 'TAITA TAVETA',
  sub_county: '',
  vtc_wards: '',
  contact_person: '',
  relationship: 'Parent',
  contact_phone_number: '',
  do_you_have_any_form_of_disability: 'No',
  if_yes_choose_the_type_of_disability: '',
  intake: 'January',
  vtc_center: '',
  vtc_sub_county: '',
  vtc_ward: '',
  vtc_center_to_course_mapping: '',
  vtc_course: '',
  government_grade_test_level: '',
  admission_number: '',
})

export function UsersPage() {
  const [activeTab, setActiveTab ] = useState<'users' | 'managers'>('users')
  const [users, setUsers]         = useState<LocalUser[]>([])
  const [managers, setManagers]   = useState<VtcManager[]>([])
  const [vtcs, setVtcs]           = useState<VTC[]>([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState('')
  const [search, setSearch]       = useState('')

  // create standard user modal
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm]             = useState<CreateUserPayload>(emptyForm())
  const [formError, setFormError]   = useState('')
  const [saving, setSaving]         = useState(false)

  // create VTC Manager modal
  const [showCreateManager, setShowCreateManager] = useState(false)
  const [managerForm, setManagerForm]             = useState({
    manager_name: '',
    email_address: '',
    personal_number: '',
    phone_number: '',
    vtc_center: '',
  })
  const [fetchingStaff, setFetchingStaff]         = useState(false)
  const [staffFound, setStaffFound]               = useState<boolean | null>(null)

  // Reset Password Modal
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)
  const [resetEmail, setResetEmail]                         = useState('')
  const [newPasswordVal, setNewPasswordVal]                 = useState('')
  const [resettingPassword, setResettingPassword]           = useState(false)
  const [resetSuccessMessage, setResetSuccessMessage]       = useState('')
  const [resetErrorMessage, setResetErrorMessage]           = useState('')

  // create existing student modal
  const [showCreateStudent, setShowCreateStudent] = useState(false)
  const [studentForm, setStudentForm]             = useState(emptyStudentForm())
  const [studentFormError, setStudentFormError]   = useState('')
  const [studentStep, setStudentStep]             = useState(0)
  const [studentFormErrors, setStudentFormErrors] = useState<Record<string, string>>({})
  const [mappings, setMappings]                   = useState<CourseMappingRecord[]>([])

  const [idFile, setIdFile]                       = useState<File | null>(null)
  const [certFile, setCertFile]                   = useState<File | null>(null)
  const [proofOfGrade3File, setProofOfGrade3File] = useState<File | null>(null)
  const [proofOfGrade2File, setProofOfGrade2File] = useState<File | null>(null)

  const validateStudentStep = (s: number): boolean => {
    const e: Record<string, string> = {}
    if (s === 0) {
      if (!studentForm.admission_number.trim()) e.admission_number = 'Admission Number is required'
      if (!studentForm.first_name.trim()) e.first_name = 'First name is required'
      if (!studentForm.last_name.trim()) e.last_name = 'Last name is required'
      if (!/^(\+254|0)[17]\d{8}$/.test(studentForm.phone_number)) {
        e.phone_number = 'Enter a valid Kenyan phone number'
      }
      if (!studentForm.email.trim()) {
        e.email = 'Email address is required'
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentForm.email)) {
        e.email = 'Invalid email address'
      }
      if (!studentForm.highest_academic_qualification) e.highest_academic_qualification = 'Qualification is required'
      if (!studentForm.county) e.county = 'County is required'
      if (!studentForm.sub_county) e.sub_county = 'Sub-County is required'
      if (!studentForm.vtc_wards) e.vtc_wards = 'Ward is required'
    }
    if (s === 1) {
      if (!studentForm.contact_person.trim()) e.contact_person = 'Contact description is required'
      if (!studentForm.relationship) e.relationship = 'Relationship is required'
      if (!/^(\+254|0)[17]\d{8}$/.test(studentForm.contact_phone_number)) {
        e.contact_phone_number = 'Enter a valid Kenyan phone number'
      }
      if (studentForm.do_you_have_any_form_of_disability === 'Yes') {
        if (!studentForm.if_yes_choose_the_type_of_disability || studentForm.if_yes_choose_the_type_of_disability === 'Others') {
          e.if_yes_choose_the_type_of_disability = 'Disability type specification is required'
        }
      }
    }
    if (s === 2) {
      if (!studentForm.intake) e.intake = 'Intake cycle is required'
      if (!studentForm.vtc_center) e.vtc_center = 'VTC Centre is required'
      if (!studentForm.vtc_center_to_course_mapping) e.vtc_center_to_course_mapping = 'VTC Course is required'
      if (!studentForm.government_grade_test_level) e.government_grade_test_level = 'Government Grade Test Level is required'
      
      // Document validations
      if (!idFile) e.idFile = 'National ID / Birth Cert copy is required'
      if (!certFile) {
        const qual = studentForm.highest_academic_qualification || 'Academic'
        e.certFile = `${qual} Certificate copy is required`
      }
      if (studentForm.government_grade_test_level === 'Grade II' && !proofOfGrade3File) {
        e.proofOfGrade3File = 'Proof of Grade III Certificate is required'
      }
      if (studentForm.government_grade_test_level === 'Grade I' && !proofOfGrade2File) {
        e.proofOfGrade2File = 'Proof of Grade II Certificate is required'
      }
    }
    setStudentFormErrors(e)
    return Object.keys(e).length === 0
  }
  
  const [counties, setCounties]                   = useState<{ name: string; county?: string }[]>([])
  const [subCounties, setSubCounties]             = useState<{ name: string; parent_county: string; subcounty_name: string }[]>([])
  const [wards, setWards]                         = useState<{ name: string; parent_sub_county: string; ward_name: string }[]>([])
  const [qualifications, setQualifications]       = useState<string[]>(['KCPE', 'KCSE', 'Artisan Certificate', 'Craft Certificate', 'Diploma', 'Degree'])

  useEffect(() => {
    vtcApi.listCounties().then(setCounties).catch(() => {})
    vtcApi.listQualifications().then(setQualifications).catch(() => {})
  }, [])

  useEffect(() => {
    if (!studentForm.county) {
      setSubCounties([]);
      return;
    }
    vtcApi.listSubcounties(studentForm.county).then(setSubCounties).catch(() => {})
    setStudentForm((f) => ({ ...f, sub_county: '', vtc_wards: '' }))
  }, [studentForm.county])

  useEffect(() => {
    if (!studentForm.sub_county) {
      setWards([]);
      return;
    }
    vtcApi.listWards(studentForm.sub_county).then(setWards).catch(() => {})
    setStudentForm((f) => ({ ...f, vtc_wards: '' }))
  }, [studentForm.sub_county])

  useEffect(() => {
    if (!studentForm.vtc_center) {
      setMappings([]);
      return;
    }
    coursesApi.listMappings(studentForm.vtc_center).then(setMappings).catch(() => {})
    const selected = vtcs.find((v) => v.name === studentForm.vtc_center)
    setStudentForm((f) => ({
      ...f,
      vtc_sub_county: selected?.sub_county ?? '',
      vtc_ward:       selected?.ward       ?? '',
      vtc_center_to_course_mapping: '',
      vtc_course: '',
    }))
  }, [studentForm.vtc_center, vtcs])

  const load = () => {
    setLoading(true)
    setError('')
    Promise.all([
      usersApi.list().catch((err: any) => { console.error(err); return [] as LocalUser[] }),
      usersApi.listVtcManagers().catch((err: any) => { console.error(err); return [] as VtcManager[] }),
      vtcApi.list().catch((err: any) => { console.error(err); return [] as VTC[] }),
    ])
      .then(([usersData, managersData, vtcsData]) => {
        setUsers(usersData)
        setManagers(managersData)
        setVtcs(vtcsData)
      })
      .catch(() => setError('Failed to load user management details'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase()
    return (
      !q ||
      u.full_name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q)
    )
  })

  const filteredManagers = managers.filter((m) => {
    const q = search.toLowerCase()
    return (
      !q ||
      m.manager_name?.toLowerCase().includes(q) ||
      m.email_address?.toLowerCase().includes(q) ||
      m.phone_number?.toLowerCase().includes(q) ||
      m.vtc_center?.toLowerCase().includes(q)
    )
  })

  const handleCreate = async () => {
    if (!form.full_name || !form.email || !form.password) {
      setFormError('Full name, email and password are required.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      await usersApi.create(form)
      setShowCreate(false)
      setForm(emptyForm())
      load()
    } catch (err: any) {
      setFormError(err?.response?.data?.message ?? 'Failed to create user')
    } finally {
      setSaving(false)
    }
  }

  const lookupStaffByPersonalNumber = async (personalNo: string) => {
    const cleaned = personalNo.trim()
    if (!cleaned) {
      setStaffFound(null)
      return
    }
    setFetchingStaff(true)
    setStaffFound(null)
    setFormError('')
    try {
      const staff = await usersApi.getStaffByPersonalNumber(cleaned)
      if (staff) {
        setManagerForm((f) => ({
          ...f,
          manager_name: staff.full_name || '',
          email_address: staff.email_address || '',
          phone_number: staff.phone_number || '',
        }))
        setStaffFound(true)
      } else {
        setStaffFound(false)
      }
    } catch (err: any) {
      console.error('Failed to lookup County Staff:', err)
      setStaffFound(false)
    } finally {
      setFetchingStaff(false)
    }
  }

  const handleCreateManager = async () => {
    if (!managerForm.manager_name || !managerForm.email_address || !managerForm.phone_number || !managerForm.vtc_center) {
      setFormError('Name, Email, Phone Number, and VTC Centre are required fields.')
      return
    }
    setSaving(true)
    setFormError('')
    try {
      await usersApi.createVtcManager(managerForm)
      setShowCreateManager(false)
      setStaffFound(null)
      setManagerForm({
        manager_name: '',
        email_address: '',
        personal_number: '',
        phone_number: '',
        vtc_center: '',
      })
      load()
    } catch (err: any) {
      setFormError(err?.response?.data?.message ?? 'Failed to create VTC Manager')
    } finally {
      setSaving(false)
    }
  }

  const handleResetPassword = async () => {
    if (!resetEmail.trim()) {
      setResetErrorMessage('Email is required.')
      return
    }
    if (newPasswordVal.trim().length < 8) {
      setResetErrorMessage('Password must be at least 8 characters.')
      return
    }
    setResettingPassword(true)
    setResetErrorMessage('')
    setResetSuccessMessage('')
    try {
      await usersApi.changePassword(resetEmail.trim(), newPasswordVal.trim())
      setResetSuccessMessage(`Password successfully updated for ${resetEmail.trim()}!`)
      setNewPasswordVal('')
    } catch (err: any) {
      console.error('Failed to reset password:', err)
      const msg = err?.response?.data?.message || err?.message || 'Error occurred.'
      setResetErrorMessage(`Failed to reset password: ${msg}`)
    } finally {
      setResettingPassword(false)
    }
  }

  const handleCreateStudent = async () => {
    if (
      !studentForm.first_name ||
      !studentForm.last_name ||
      !studentForm.email ||
      !studentForm.phone_number ||
      !studentForm.vtc_center ||
      !studentForm.vtc_course ||
      !studentForm.admission_number
    ) {
      setStudentFormError('Please fill in all required fields (marked *): First Name, Last Name, Email, Phone, VTC Centre, VTC Course, and Admission Number.')
      return
    }
    setSaving(true)
    setStudentFormError('')
    try {
      const fd = new FormData()
      Object.entries(studentForm).forEach(([key, val]) => {
        fd.append(key, val || '')
      })
      if (idFile) fd.append('national_id_file', idFile)
      if (certFile) fd.append('academic_cert_file', certFile)
      if (proofOfGrade3File) fd.append('proof_of_grade_iii_file', proofOfGrade3File)
      if (proofOfGrade2File) fd.append('proof_of_grade_ii_file', proofOfGrade2File)

      await usersApi.registerStudent(fd)
      setShowCreateStudent(false)
      setStudentForm(emptyStudentForm())
      setIdFile(null)
      setCertFile(null)
      setProofOfGrade3File(null)
      setProofOfGrade2File(null)
      load()
    } catch (err: any) {
      setStudentFormError(err?.response?.data?.message ?? 'Failed to register existing student')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (u: LocalUser) => {
    try {
      const updated = await usersApi.toggle(u.id)
      setUsers((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    } catch {
      alert('Failed to update user status')
    }
  }

  const handleDelete = async (u: LocalUser) => {
    if (!confirm(`Delete user "${u.full_name}"? This cannot be undone.`)) return
    try {
      await usersApi.remove(u.id)
      setUsers((prev) => prev.filter((x) => x.id !== u.id))
    } catch {
      alert('Failed to delete user')
    }
  }

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0 }}>User Management</h1>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline"
            onClick={() => {
              setResetEmail('');
              setNewPasswordVal('');
              setResetSuccessMessage('');
              setResetErrorMessage('');
              setShowResetPasswordModal(true);
            }}
            style={{ color: '#d32f2f', borderColor: '#d32f2f', fontWeight: '500' }}
          >
            🔑 Reset Any Password
          </button>

          {activeTab === 'users' ? (
            <>
              <button
                className="btn btn-outline"
                onClick={() => {
                  setShowCreateStudent(true)
                  setStudentForm(emptyStudentForm())
                  setStudentFormError('')
                  setStudentStep(0)
                  setStudentFormErrors({})
                  setIdFile(null)
                  setCertFile(null)
                  setProofOfGrade3File(null)
                  setProofOfGrade2File(null)
                }}
              >
                + Add Existing Student (VTC Admission)
              </button>
              <button className="btn btn-primary" onClick={() => { setShowCreate(true); setForm(emptyForm()); setFormError('') }}>
                + Add User
              </button>
            </>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => {
                setShowCreateManager(true)
                setStaffFound(null)
                setFetchingStaff(false)
                setManagerForm({
                  manager_name: '',
                  email_address: '',
                  personal_number: '',
                  phone_number: '',
                  vtc_center: vtcs[0]?.name ?? '',
                })
                setFormError('')
              }}
            >
              + Add VTC Manager
            </button>
          )}
        </div>
      </div>

      {/* Tab Switcher */}
      <div style={{ display: 'flex', gap: '1.5rem', borderBottom: '1px solid #eaeaea', marginBottom: '1.5rem' }}>
        <button
          onClick={() => { setActiveTab('users'); setSearch(''); }}
          style={{
            padding: '0.75rem 0',
            border: 'none',
            background: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'users' ? '600' : '500',
            color: activeTab === 'users' ? '#1e6b3d' : '#6c757d',
            borderBottom: activeTab === 'users' ? '3px solid #1e6b3d' : '3px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          Users & Students
        </button>
        <button
          onClick={() => { setActiveTab('managers'); setSearch(''); }}
          style={{
            padding: '0.75rem 0',
            border: 'none',
            background: 'none',
            fontSize: '0.95rem',
            fontWeight: activeTab === 'managers' ? '600' : '500',
            color: activeTab === 'managers' ? '#1e6b3d' : '#6c757d',
            borderBottom: activeTab === 'managers' ? '3px solid #1e6b3d' : '3px solid transparent',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          VTC Managers
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
        <input
          className="form-control"
          style={{ maxWidth: 320 }}
          placeholder={activeTab === 'users' ? "Search by name, email or phone…" : "Search by manager name, vtc center, email…"}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ color: 'var(--text-muted)', fontSize: '.875rem' }}>
          {activeTab === 'users' ? (
            <>{filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''}</>
          ) : (
            <>{filteredManagers.length} manager{filteredManagers.length !== 1 ? 's' : ''}</>
          )}
        </span>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {loading && <p style={{ padding: '2rem', color: 'var(--text-muted)' }}>Loading…</p>}
        {error   && <div className="alert alert-error" style={{ margin: '1rem' }}>{error}</div>}

        {!loading && !error && activeTab === 'users' && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Admission No.</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      {search ? 'No users match your search' : 'No users yet — click "+ Add User" to create one'}
                    </td>
                  </tr>
                )}
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>{u.full_name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.8rem' }}>{u.admission_number ?? '—'}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.8rem' }}>{u.email}</td>
                    <td>{u.phone ?? '—'}</td>
                    <td>
                      {u.role === 'VTC Administrator'
                        ? <span className="badge badge--vtc">VTC Admin</span>
                        : <span className="badge badge--guest">Student</span>
                      }
                    </td>
                    <td>
                      {u.enabled
                        ? <span className="badge badge--approved">Active</span>
                        : <span className="badge badge--rejected">Disabled</span>
                      }
                    </td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '.15rem', flexWrap: 'wrap' }}>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleToggle(u)}
                        >
                          {u.enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => {
                            setResetEmail(u.email);
                            setNewPasswordVal('');
                            setResetSuccessMessage('');
                            setResetErrorMessage('');
                            setShowResetPasswordModal(true);
                          }}
                          style={{ color: '#1e6b3d', borderColor: '#1e6b3d' }}
                        >
                          Reset PW
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(u)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && activeTab === 'managers' && (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Manager Name</th>
                  <th>VTC Centre</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Linked User Account</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredManagers.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                      {search ? 'No VTC managers match your search' : 'No VTC managers yet — click "+ Add VTC Manager" to register one'}
                    </td>
                  </tr>
                )}
                {filteredManagers.map((m) => (
                  <tr key={m.name}>
                    <td><strong>{m.manager_name}</strong></td>
                    <td>{m.vtc_center}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.8rem' }}>{m.email_address}</td>
                    <td>{m.phone_number}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '.8rem' }}>{m.user || '—'}</td>
                    <td>
                      {m.status === 'Active' ? (
                        <span className="badge badge--approved">Active</span>
                      ) : (
                        <span className="badge badge--rejected">{m.status || 'Inactive'}</span>
                      )}
                    </td>
                    <td style={{ fontSize: '.8rem', color: 'var(--text-muted)' }}>
                      {m.creation ? new Date(m.creation).toLocaleDateString() : '—'}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => {
                          setResetEmail(m.email_address);
                          setNewPasswordVal('');
                          setResetSuccessMessage('');
                          setResetErrorMessage('');
                          setShowResetPasswordModal(true);
                        }}
                        style={{ color: '#1e6b3d', borderColor: '#1e6b3d' }}
                      >
                        Reset PW
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreate && (
        <Modal
          title="Create User"
          onClose={() => setShowCreate(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setShowCreate(false)} disabled={saving}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate} disabled={saving}>
                {saving ? 'Creating…' : 'Create User'}
              </button>
            </>
          }
        >
          {formError && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{formError}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            <label>
              Full Name <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className="form-control"
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                placeholder="Jane Doe"
              />
            </label>
            <label>
              Email <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className="form-control"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="jane@example.com"
              />
            </label>
            <label>
              Admission Number
              <input
                className="form-control"
                value={form.admission_number ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, admission_number: e.target.value }))}
                placeholder="e.g. VTC/2024/001"
              />
            </label>
            <label>
              Phone
              <input
                className="form-control"
                value={form.phone ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="0712345678"
              />
            </label>
            <label>
              Role
              <select
                className="form-control"
                value={form.role ?? 'Student'}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
              >
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
            <label>
              Password <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className="form-control"
                type="password"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                placeholder="Minimum 8 characters"
              />
            </label>
          </div>
        </Modal>
      )}

      {showCreateManager && (
        <Modal
          title="Create VTC Manager"
          onClose={() => setShowCreateManager(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setShowCreateManager(false)} disabled={saving}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateManager} disabled={saving}>
                {saving ? 'Creating…' : 'Create VTC Manager'}
              </button>
            </>
          }
        >
          {formError && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{formError}</div>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.75rem' }}>
            <label>
              Personal/Staff Number <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>(Enter to pull/prefill County Staff data)</span>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.25rem' }}>
                <input
                  className="form-control"
                  style={{ flex: 1 }}
                  value={managerForm.personal_number}
                  onChange={(e) => {
                    const val = e.target.value;
                    setManagerForm((f) => ({ ...f, personal_number: val }));
                    if (!val.trim()) {
                      setStaffFound(null);
                    }
                  }}
                  onBlur={(e) => lookupStaffByPersonalNumber(e.target.value)}
                  placeholder="e.g. PM-948293"
                  disabled={fetchingStaff}
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => lookupStaffByPersonalNumber(managerForm.personal_number)}
                  disabled={fetchingStaff || !managerForm.personal_number.trim()}
                  style={{ whiteSpace: 'nowrap', padding: '0.5rem 1rem' }}
                >
                  {fetchingStaff ? 'Searching...' : 'Pull Data'}
                </button>
              </div>
              {fetchingStaff && (
                <div style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem' }}>
                  ⏳ Fetching staff details from Frappe server...
                </div>
              )}
              {staffFound === true && (
                <div style={{ fontSize: '0.75rem', color: '#2e7d32', marginTop: '0.25rem' }}>
                  ✅ Matching County Staff found! Name, Email, and Phone Number have been prefilled.
                </div>
              )}
              {staffFound === false && (
                <div style={{ fontSize: '0.75rem', color: '#c62828', marginTop: '0.25rem' }}>
                  ℹ️ Personal Number not found in County Staff. Fill details below to auto-create matching Staff and User records.
                </div>
              )}
            </label>
            <label>
              Manager Name <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className="form-control"
                value={managerForm.manager_name}
                onChange={(e) => setManagerForm((f) => ({ ...f, manager_name: e.target.value }))}
                placeholder="John Ogutu"
              />
            </label>
            <label>
              Email Address <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className="form-control"
                type="email"
                value={managerForm.email_address}
                onChange={(e) => setManagerForm((f) => ({ ...f, email_address: e.target.value }))}
                placeholder="john.ogutu@vtc.go.ke"
              />
            </label>
            <label>
              Phone Number <span style={{ color: 'var(--danger)' }}>*</span>
              <input
                className="form-control"
                value={managerForm.phone_number}
                onChange={(e) => setManagerForm((f) => ({ ...f, phone_number: e.target.value }))}
                placeholder="e.g. 0712345678"
              />
            </label>
            <label>
              VTC Centre <span style={{ color: 'var(--danger)' }}>*</span>
              <select
                className="form-control"
                value={managerForm.vtc_center}
                onChange={(e) => setManagerForm((f) => ({ ...f, vtc_center: e.target.value }))}
              >
                {vtcs.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>
            
            <div style={{ background: '#f5f5f5', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', color: '#555', marginTop: '0.5rem' }}>
              ℹ️ <strong>System Note:</strong> Creating a VTC Manager dynamically registers a <strong>County Staff</strong> record and a companion system <strong>User</strong> with a default password set to their <strong>Personal/Staff Number</strong>. The VTC Manager will receive login credentials via SMS.
            </div>
          </div>
        </Modal>
      )}

      {showCreateStudent && (
        <Modal
          title="Add Existing Student (VTC Admission)"
          wide
          onClose={() => setShowCreateStudent(false)}
          footer={
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  if (studentStep > 0) {
                    setStudentStep((s) => s - 1)
                  } else {
                    setShowCreateStudent(false)
                  }
                }}
                disabled={saving}
              >
                {studentStep === 0 ? 'Cancel' : '← Back'}
              </button>
              
              {studentStep < 2 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (validateStudentStep(studentStep)) {
                      setStudentStep((s) => s + 1)
                    }
                  }}
                >
                  Next →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleCreateStudent}
                  disabled={saving}
                >
                  {saving ? 'Registering…' : 'Add Student'}
                </button>
              )}
            </div>
          }
        >
          {studentFormError && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{studentFormError}</div>}
          
          <div className="steps" style={{ marginBottom: '1.5rem' }}>
            {['Basic & Residence', 'Contact & Disability', 'Course Details & Review'].map((label, i) => (
              <div
                key={label}
                className={`step${i === studentStep ? ' step--active' : i < studentStep ? ' step--done' : ''}`}
              >
                <div className="step__circle">
                  {i < studentStep ? '✓' : i + 1}
                </div>
                <span className="step__label">{label}</span>
              </div>
            ))}
          </div>

          <div style={{ maxHeight: '55vh', overflowY: 'auto', paddingRight: '0.5rem' }} className="form-container">
            {studentStep === 0 && (
              <div>
                <div className="card form-section">
                  <p className="form-section__title">Admission Details</p>
                  <div className="form-grid">
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Admission Number <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.admission_number ? ' error' : ''}`}
                        value={studentForm.admission_number}
                        onChange={(e) => setStudentForm((f) => ({ ...f, admission_number: e.target.value }))}
                        placeholder="e.g. MVTC/G3/EE/2026/042"
                      />
                      {studentFormErrors.admission_number && <span className="form-error">{studentFormErrors.admission_number}</span>}
                      <span className="form-hint">Unique standard admission key used by the VTC center. Will act as student's identifier and login password.</span>
                    </div>
                  </div>
                </div>

                <div className="card form-section" style={{ marginTop: '1rem' }}>
                  <p className="form-section__title">Basic Details</p>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">First Name <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.first_name ? ' error' : ''}`}
                        value={studentForm.first_name}
                        onChange={(e) => setStudentForm((f) => ({ ...f, first_name: e.target.value }))}
                        placeholder="Jane"
                      />
                      {studentFormErrors.first_name && <span className="form-error">{studentFormErrors.first_name}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Middle Name</label>
                      <input
                        className="form-control"
                        value={studentForm.middle_name}
                        onChange={(e) => setStudentForm((f) => ({ ...f, middle_name: e.target.value }))}
                        placeholder="Moraa"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Last Name <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.last_name ? ' error' : ''}`}
                        value={studentForm.last_name}
                        onChange={(e) => setStudentForm((f) => ({ ...f, last_name: e.target.value }))}
                        placeholder="Doe"
                      />
                      {studentFormErrors.last_name && <span className="form-error">{studentFormErrors.last_name}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Phone Number <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.phone_number ? ' error' : ''}`}
                        value={studentForm.phone_number}
                        onChange={(e) => setStudentForm((f) => ({ ...f, phone_number: e.target.value }))}
                        placeholder="e.g. 0712345678"
                      />
                      {studentFormErrors.phone_number && <span className="form-error">{studentFormErrors.phone_number}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Email Address <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.email ? ' error' : ''}`}
                        type="email"
                        value={studentForm.email}
                        onChange={(e) => setStudentForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="jane.doe@example.com"
                      />
                      {studentFormErrors.email && <span className="form-error">{studentFormErrors.email}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Highest Academic Qualification <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.highest_academic_qualification ? ' error' : ''}`}
                        value={studentForm.highest_academic_qualification}
                        onChange={(e) => setStudentForm((f) => ({ ...f, highest_academic_qualification: e.target.value }))}
                      >
                        <option value="">-- Select Qualification --</option>
                        {qualifications.map((q) => (
                          <option key={q} value={q}>{q}</option>
                        ))}
                      </select>
                      {studentFormErrors.highest_academic_qualification && <span className="form-error">{studentFormErrors.highest_academic_qualification}</span>}
                    </div>
                  </div>
                </div>

                <div className="card form-section" style={{ marginTop: '1rem' }}>
                  <p className="form-section__title">Residence Details</p>
                  <div className="form-grid">
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Home County <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.county ? ' error' : ''}`}
                        value={studentForm.county}
                        onChange={(e) => setStudentForm((f) => ({ ...f, county: e.target.value }))}
                      >
                        <option value="">-- Choose County --</option>
                        {counties.map((c) => (
                          <option key={c.name} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                      {studentFormErrors.county && <span className="form-error">{studentFormErrors.county}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Sub-County <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.sub_county ? ' error' : ''}`}
                        value={studentForm.sub_county}
                        disabled={!studentForm.county}
                        onChange={(e) => setStudentForm((f) => ({ ...f, sub_county: e.target.value }))}
                      >
                        <option value="">-- Choose Sub County --</option>
                        {subCounties.map((s) => (
                          <option key={s.name} value={s.subcounty_name}>{s.subcounty_name}</option>
                        ))}
                      </select>
                      {studentFormErrors.sub_county && <span className="form-error">{studentFormErrors.sub_county}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Ward <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.vtc_wards ? ' error' : ''}`}
                        value={studentForm.vtc_wards}
                        disabled={!studentForm.sub_county}
                        onChange={(e) => setStudentForm((f) => ({ ...f, vtc_wards: e.target.value }))}
                      >
                        <option value="">-- Choose Ward --</option>
                        {wards.map((w) => (
                          <option key={w.name} value={w.ward_name}>{w.ward_name}</option>
                        ))}
                      </select>
                      {studentFormErrors.vtc_wards && <span className="form-error">{studentFormErrors.vtc_wards}</span>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {studentStep === 1 && (
              <div>
                <div className="card form-section">
                  <p className="form-section__title">Contact Details</p>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Contact Person Name <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.contact_person ? ' error' : ''}`}
                        value={studentForm.contact_person}
                        onChange={(e) => setStudentForm((f) => ({ ...f, contact_person: e.target.value }))}
                        placeholder="e.g. Mary Doe"
                      />
                      {studentFormErrors.contact_person && <span className="form-error">{studentFormErrors.contact_person}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Relationship <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.relationship ? ' error' : ''}`}
                        value={studentForm.relationship}
                        onChange={(e) => setStudentForm((f) => ({ ...f, relationship: e.target.value }))}
                      >
                        <option value="Parent">Parent</option>
                        <option value="Guardian">Guardian</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Sponsor">Sponsor</option>
                        <option value="Other">Other</option>
                      </select>
                      {studentFormErrors.relationship && <span className="form-error">{studentFormErrors.relationship}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Kin Phone Number <span className="required">*</span></label>
                      <input
                        className={`form-control${studentFormErrors.contact_phone_number ? ' error' : ''}`}
                        value={studentForm.contact_phone_number}
                        onChange={(e) => setStudentForm((f) => ({ ...f, contact_phone_number: e.target.value }))}
                        placeholder="e.g. 0722000000"
                      />
                      {studentFormErrors.contact_phone_number && <span className="form-error">{studentFormErrors.contact_phone_number}</span>}
                    </div>
                  </div>
                </div>

                <div className="card form-section" style={{ marginTop: '1rem' }}>
                  <p className="form-section__title">Disability Info</p>
                  <div className="form-grid">
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Any form of Disability? <span className="required">*</span></label>
                      <select
                        className="form-control"
                        value={studentForm.do_you_have_any_form_of_disability}
                        onChange={(e) => setStudentForm((f) => ({ ...f, do_you_have_any_form_of_disability: e.target.value }))}
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>
                    {studentForm.do_you_have_any_form_of_disability === 'Yes' && (
                      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Type of Disability <span className="required">*</span></label>
                        <select
                          className={`form-control${studentFormErrors.if_yes_choose_the_type_of_disability ? ' error' : ''}`}
                          value={
                            ['Physical', 'Visual', 'Hearing Impairment', 'Hearing  Impairment', ''].includes(studentForm.if_yes_choose_the_type_of_disability ?? '')
                              ? studentForm.if_yes_choose_the_type_of_disability
                              : 'Others'
                          }
                          onChange={(e) => {
                            const val = e.target.value;
                            setStudentForm((f) => ({ ...f, if_yes_choose_the_type_of_disability: val }));
                          }}
                        >
                          <option value="">-- Choose Type --</option>
                          <option value="Physical">Physical</option>
                          <option value="Visual">Visual</option>
                          <option value="Hearing Impairment">Hearing Impairment</option>
                          <option value="Others">Others</option>
                        </select>
                        {studentFormErrors.if_yes_choose_the_type_of_disability && <span className="form-error">{studentFormErrors.if_yes_choose_the_type_of_disability}</span>}

                        {(studentForm.if_yes_choose_the_type_of_disability === 'Others' || (studentForm.if_yes_choose_the_type_of_disability && !['Physical', 'Visual', 'Hearing Impairment', 'Hearing  Impairment'].includes(studentForm.if_yes_choose_the_type_of_disability))) && (
                          <div style={{ marginTop: '0.75rem' }}>
                            <label className="form-label">Specify Type of Disability <span className="required">*</span></label>
                            <input
                              type="text"
                              className={`form-control${studentForm.if_yes_choose_the_type_of_disability === 'Others' && studentFormErrors.if_yes_choose_the_type_of_disability ? ' error' : ''}`}
                              placeholder="Type your disability here"
                              value={studentForm.if_yes_choose_the_type_of_disability === 'Others' ? '' : studentForm.if_yes_choose_the_type_of_disability}
                              onChange={(e) => {
                                const val = e.target.value;
                                setStudentForm((f) => ({ ...f, if_yes_choose_the_type_of_disability: val === '' ? 'Others' : val }));
                              }}
                            />
                            {studentForm.if_yes_choose_the_type_of_disability === 'Others' && studentFormErrors.if_yes_choose_the_type_of_disability && (
                              <span className="form-error">Please fill in your custom type of disability</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {studentStep === 2 && (
              <div>
                <div className="card form-section">
                  <p className="form-section__title">Course & Center Details</p>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label">Intake Cycle <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.intake ? ' error' : ''}`}
                        value={studentForm.intake}
                        onChange={(e) => setStudentForm((f) => ({ ...f, intake: e.target.value }))}
                      >
                        <option value="January">January</option>
                        <option value="May">May</option>
                        <option value="September">September</option>
                      </select>
                      {studentFormErrors.intake && <span className="form-error">{studentFormErrors.intake}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">VTC Centre <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.vtc_center ? ' error' : ''}`}
                        value={studentForm.vtc_center}
                        onChange={(e) => setStudentForm((f) => ({ ...f, vtc_center: e.target.value }))}
                      >
                        <option value="">-- Choose VTC Center --</option>
                        {vtcs.map((v) => (
                          <option key={v.name} value={v.name}>{v.name}</option>
                        ))}
                      </select>
                      {studentFormErrors.vtc_center && <span className="form-error">{studentFormErrors.vtc_center}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">VTC Sub-County</label>
                      <input className="form-control" value={studentForm.vtc_sub_county || '—'} readOnly style={{ background: '#f4f6f9' }} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">VTC Ward</label>
                      <input className="form-control" value={studentForm.vtc_ward || '—'} readOnly style={{ background: '#f4f6f9' }} />
                    </div>
                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <label className="form-label">Course Applying For <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.vtc_center_to_course_mapping ? ' error' : ''}`}
                        value={studentForm.vtc_center_to_course_mapping}
                        onChange={(e) => {
                          const mapping = mappings.find((m) => m.name === e.target.value)
                          setStudentForm((f) => ({
                            ...f,
                            vtc_center_to_course_mapping: e.target.value,
                            vtc_course: mapping?.vtc_course ?? ''
                          }))
                        }}
                        disabled={mappings.length === 0}
                      >
                        <option value="">-- Choose Course --</option>
                        {mappings.map((m) => (
                          <option key={m.name} value={m.name}>{m.vtc_course}</option>
                        ))}
                      </select>
                      {studentFormErrors.vtc_center_to_course_mapping && <span className="form-error">{studentFormErrors.vtc_center_to_course_mapping}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Government Grade Test Level <span className="required">*</span></label>
                      <select
                        className={`form-control${studentFormErrors.government_grade_test_level ? ' error' : ''}`}
                        value={studentForm.government_grade_test_level}
                        onChange={(e) => setStudentForm((f) => ({ ...f, government_grade_test_level: e.target.value }))}
                      >
                        <option value="">-- Select Grade Test Level --</option>
                        <option value="Grade III">Grade III</option>
                        <option value="Grade II">Grade II</option>
                        <option value="Grade I">Grade I</option>
                      </select>
                      {studentFormErrors.government_grade_test_level && <span className="form-error">{studentFormErrors.government_grade_test_level}</span>}
                    </div>

                    <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                      <hr style={{ border: '0', borderTop: '1px solid #eee', margin: '1rem 0' }} />
                      <p className="form-section__base-title" style={{ fontWeight: 600, fontSize: '0.95rem', color: '#111', marginBottom: '0.75rem' }}>Supporting Documents Required</p>
                    </div>

                    <div className="form-group">
                      <label className="form-label">National ID / Birth Certificate Copy <span className="required">*</span></label>
                      <input
                        type="file"
                        className={`form-control${studentFormErrors.idFile ? ' error' : ''}`}
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) => setIdFile(e.target.files?.[0] ?? null)}
                      />
                      <span className="form-hint" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPEG, PNG or PDF – max 5 MB</span>
                      {studentFormErrors.idFile && <span className="form-error" style={{ color: 'red', display: 'block', fontSize: '0.8rem', marginTop: '4px' }}>{studentFormErrors.idFile}</span>}
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        {studentForm.highest_academic_qualification 
                          ? `Attach ${studentForm.highest_academic_qualification} Certificate Copy` 
                          : 'Academic Certificate Copy'}
                        <span className="required">*</span>
                      </label>
                      <input
                        type="file"
                        className={`form-control${studentFormErrors.certFile ? ' error' : ''}`}
                        accept=".jpg,.jpeg,.png,.pdf"
                        onChange={(e) => setCertFile(e.target.files?.[0] ?? null)}
                      />
                      <span className="form-hint" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPEG, PNG or PDF – max 5 MB</span>
                      {studentFormErrors.certFile && <span className="form-error" style={{ color: 'red', display: 'block', fontSize: '0.8rem', marginTop: '4px' }}>{studentFormErrors.certFile}</span>}
                    </div>

                    {studentForm.government_grade_test_level === 'Grade II' && (
                      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Proof of Grade III Certificate Copy <span className="required">*</span></label>
                        <input
                          type="file"
                          className={`form-control${studentFormErrors.proofOfGrade3File ? ' error' : ''}`}
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => setProofOfGrade3File(e.target.files?.[0] ?? null)}
                        />
                        <span className="form-hint" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPEG, PNG or PDF – max 5 MB (Required for Grade II entry)</span>
                        {studentFormErrors.proofOfGrade3File && <span className="form-error" style={{ color: 'red', display: 'block', fontSize: '0.8rem', marginTop: '4px' }}>{studentFormErrors.proofOfGrade3File}</span>}
                      </div>
                    )}

                    {studentForm.government_grade_test_level === 'Grade I' && (
                      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label">Proof of Grade II Certificate Copy <span className="required">*</span></label>
                        <input
                          type="file"
                          className={`form-control${studentFormErrors.proofOfGrade2File ? ' error' : ''}`}
                          accept=".jpg,.jpeg,.png,.pdf"
                          onChange={(e) => setProofOfGrade2File(e.target.files?.[0] ?? null)}
                        />
                        <span className="form-hint" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPEG, PNG or PDF – max 5 MB (Required for Grade I entry)</span>
                        {studentFormErrors.proofOfGrade2File && <span className="form-error" style={{ color: 'red', display: 'block', fontSize: '0.8rem', marginTop: '4px' }}>{studentFormErrors.proofOfGrade2File}</span>}
                      </div>
                    )}
                  </div>
                </div>

                <div className="card form-section" style={{ marginTop: '1rem' }}>
                  <p className="form-section__title">Review Admissions Information</p>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.5rem 2rem', fontSize: '.875rem' }}>
                    {[
                      ['Admission Number', studentForm.admission_number],
                      ['Full Name', [studentForm.first_name, studentForm.middle_name, studentForm.last_name].filter(Boolean).join(' ')],
                      ['Phone', studentForm.phone_number],
                      ['Email', studentForm.email || '—'],
                      ['Qualification', studentForm.highest_academic_qualification],
                      ['County of Residence', studentForm.county || '—'],
                      ['Sub-County', studentForm.sub_county || '—'],
                      ['Ward', studentForm.vtc_wards || '—'],
                      ['Disability', studentForm.do_you_have_any_form_of_disability + (studentForm.do_you_have_any_form_of_disability === 'Yes' && studentForm.if_yes_choose_the_type_of_disability ? ` (${studentForm.if_yes_choose_the_type_of_disability})` : '')],
                      ['Contact Person', studentForm.contact_person],
                      ['Relationship', studentForm.relationship],
                      ['Contact Phone', studentForm.contact_phone_number],
                      ['Intake Cycle', studentForm.intake],
                      ['VTC Centre', studentForm.vtc_center],
                      ['VTC Course', studentForm.vtc_course || '—'],
                      ['Grade Test Level', studentForm.government_grade_test_level],
                      ['ID/Birth Certificate Copy', idFile ? idFile.name : '—'],
                      [(studentForm.highest_academic_qualification || 'Academic') + ' Certificate Copy', certFile ? certFile.name : '—'],
                      ...(studentForm.government_grade_test_level === 'Grade II' ? [['Grade III Proof', proofOfGrade3File ? proofOfGrade3File.name : '—']] : []),
                      ...(studentForm.government_grade_test_level === 'Grade I' ? [['Grade II Proof', proofOfGrade2File ? proofOfGrade2File.name : '—']] : []),
                    ].map(([label, value]) => (
                      <div key={label}>
                        <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{label}: </span>
                        <span>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            <div style={{ background: '#f5f5f5', padding: '0.75rem', borderRadius: '6px', fontSize: '0.85rem', color: '#555', marginTop: '1rem' }}>
              ℹ️ <strong>System Note:</strong> Creating this student bypasses standard queue checks. Clicking <strong>Add Student</strong> will register their profile credentials immediately, setting their password default to their exact provided <strong>Admission Number</strong>.
            </div>
          </div>
        </Modal>
      )}

      {showResetPasswordModal && (
        <Modal
          title="Reset User Password"
          onClose={() => setShowResetPasswordModal(false)}
          footer={
            <>
              <button 
                className="btn btn-outline" 
                onClick={() => setShowResetPasswordModal(false)} 
                disabled={resettingPassword}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger" 
                onClick={handleResetPassword} 
                disabled={resettingPassword}
              >
                {resettingPassword ? 'Updating…' : 'Update Password'}
              </button>
            </>
          }
        >
          {resetSuccessMessage && (
            <div className="alert alert-success" style={{ marginBottom: '1rem', background: '#e8f5e9', color: '#2e7d32', padding: '0.75rem', borderRadius: '4px' }}>
              {resetSuccessMessage}
            </div>
          )}
          {resetErrorMessage && (
            <div className="alert alert-error" style={{ marginBottom: '1rem', background: '#ffebee', color: '#c62828', padding: '0.75rem', borderRadius: '4px' }}>
              {resetErrorMessage}
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Force-update the password for any registered system User, County Staff, VTC Manager or Student account.
            </p>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>User Email Address <span style={{ color: 'red' }}>*</span></span>
              <input
                className="form-control"
                type="email"
                placeholder="e.g. user@example.com"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                disabled={resettingPassword}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>New Password <span style={{ color: 'red' }}>*</span></span>
              <input
                className="form-control"
                type="text"
                placeholder="Type new secure password (min 8 chars)"
                value={newPasswordVal}
                onChange={(e) => setNewPasswordVal(e.target.value)}
                disabled={resettingPassword}
                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </label>
            <div style={{ background: '#fcf8e3', borderLeft: '4px solid #f0ad4e', padding: '0.75rem', borderRadius: '4px', fontSize: '0.8rem', color: '#8a6d3b' }}>
              ⚠️ Changing the password directly overwrites their core authentication credentials. The user will need to log in using this new password immediately.
            </div>
          </div>
        </Modal>
      )}
    </Layout>
  )
}
