import { useState, useEffect } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { coursesApi } from '../../api/courses.api'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { BookOpen, Search, Info, ShieldAlert, Award, FileText } from 'lucide-react'
import './StudentCourseUnitsPage.css'

interface CourseUnit {
  name?: string;
  unit_name: string;
  unit_term?: string;
}

interface CourseDetails {
  course_name: string;
  trade_code?: string;
  course_units?: CourseUnit[];
}

export function StudentCourseUnitsPage() {
  const { user } = useAuth()
  const [loading, setLoading] = useState<boolean>(false)
  const [course, setCourse] = useState<CourseDetails | null>(null)
  const [errorInput, setErrorInput] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [termFilter, setTermFilter] = useState<string>('All')

  const userCourseName = user?.vtc_course || '';

  useEffect(() => {
    if (!userCourseName) return;

    setLoading(true)
    setErrorInput(null)

    coursesApi.getCourseDetails(userCourseName)
      .then((data) => {
        setCourse(data)
      })
      .catch((err) => {
        console.error('Failed to fetch course details:', err)
        setErrorInput('Could not load course units from the server.')
      })
      .finally(() => {
        setLoading(false)
      })
  }, [userCourseName])

  const units = course?.course_units || [];

  // Filter units
  const filteredUnits = units.filter((u) => {
    const matchesSearch = u.unit_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (u.unit_term && u.unit_term.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (termFilter === 'All') return matchesSearch;
    return matchesSearch && u.unit_term === termFilter;
  });

  // Extract unique terms/semesters
  const terms = Array.from(new Set(units.map((u) => u.unit_term).filter(Boolean))) as string[];

  return (
    <StudentLayout>
      <div className="units-page">
        
        {/* Page Header */}
        <div className="units-header">
          <h1 className="units-title">Course Curriculum & Units</h1>
          <p className="units-subtitle">
            View your officially assigned syllabus modules and required units for your vocational training track.
          </p>
        </div>

        {!userCourseName ? (
          <div className="units-card" style={{ textAlign: 'center', maxWidth: '600px', margin: '2rem auto' }}>
            <ShieldAlert className="w-12 h-12 text-amber-500 mx-auto mb-3" />
            <h3 className="units-empty-title" style={{ fontSize: '1.1rem' }}>No Course Assigned</h3>
            <p className="units-empty-desc" style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
              You are currently not enrolled in any course pathway. Course units will appear automatically once a manager registers your course.
            </p>
          </div>
        ) : loading ? (
          <div style={{ textAlign: 'center', padding: '5rem 0' }}>
            <div className="spinner" style={{ display: 'inline-block', width: '32px', height: '32px' }} />
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '1rem', fontWeight: 600 }}>
              Loading curriculum details from county servers...
            </p>
          </div>
        ) : (
          <div className="units-grid">
            
            {/* Units list */}
            <div className="units-main-col">

              {errorInput && (
                <div className="alert alert-error" style={{ margin: 0 }}>
                  {errorInput}
                </div>
              )}
              
              <div className="units-card">
                
                {/* Search / Filter Toolbar */}
                <div className="units-toolbar">
                  <div className="units-search-wrap">
                    <span className="units-search-icon">
                      <Search style={{ width: '16px', height: '16px' }} />
                    </span>
                    <input
                      type="text"
                      placeholder="Search units..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="units-input"
                    />
                  </div>

                  <div className="units-filter-wrap">
                    <span className="units-filter-label">Term Filter:</span>
                    <select
                      value={termFilter}
                      onChange={(e) => setTermFilter(e.target.value)}
                      className="units-select"
                    >
                      <option value="All">All Semesters</option>
                      {terms.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {filteredUnits.length === 0 ? (
                  <div className="units-empty">
                    <BookOpen className="units-empty-icon" />
                    <h3 className="units-empty-title">No Course Units Configured</h3>
                    <p className="units-empty-desc">
                      {searchQuery || termFilter !== 'All' 
                        ? 'No units match your active filters or search queries.'
                        : 'Your course has been enrolled, but the specific module syllabus child-table has not been populated by the VTC administrator yet.'}
                    </p>
                  </div>
                ) : (
                  <div className="units-list">
                    {filteredUnits.map((unit, index) => (
                      <div key={index} className="units-item">
                        <div className="units-item-main">
                          <div className="units-item-icon-wrap">
                            <BookOpen />
                          </div>
                          <div className="units-item-text">
                            <p className="units-item-name">{unit.unit_name}</p>
                            <p className="units-item-category">Syllabus Core Module</p>
                          </div>
                        </div>
                        {unit.unit_term && (
                          <span className="units-item-badge">
                            {unit.unit_term}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Instructions and help */}
              <div className="units-policies">
                <h4 className="units-policies-title">
                  <Info className="w-4 h-4" /> VTC Academic Policies
                </h4>
                <ul className="units-policies-list">
                  <li><strong>Automatic Enrolment:</strong> VTC students are automatically enrolled in all required modules for their trade. Unit registration is not required.</li>
                  <li><strong>Assessments Schedule:</strong> Internal continuous assessment tests (CATs) are administered for each module per term.</li>
                  <li><strong>National Grade Tests:</strong> Successful completion of all scheduled core coursework modules qualifies you for the official Government Grade Test assessments.</li>
                </ul>
              </div>

            </div>

            {/* Sidebar Context Card */}
            <div className="units-sidebar">
              
              <div className="units-card" style={{ padding: '1.25rem 1.5rem' }}>
                <h3 className="units-card__title">
                  <Award style={{ width: '18px', height: '18px', color: 'var(--primary)' }} />
                  Your Training Pathway
                </h3>
                
                <dl className="units-dl">
                  <div className="units-dl-row">
                    <span className="units-dl-dt">Active Course</span>
                    <span className="units-dl-dd" style={{ color: 'var(--secondary)' }}>{course?.course_name || userCourseName}</span>
                  </div>

                  {course?.trade_code && (
                    <div className="units-dl-row">
                      <span className="units-dl-dt">KNEC / NITA Trade Code</span>
                      <span className="units-dl-dd" style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{course.trade_code}</span>
                    </div>
                  )}

                  <div className="units-dl-row">
                    <span className="units-dl-dt">Vocational Centre</span>
                    <span className="units-dl-dd">{user?.vtc_center || 'Not assigned'}</span>
                  </div>

                  <div className="units-dl-row" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="units-dl-dt" style={{ marginBottom: 0 }}>Syllabus Count</span>
                    <span className="units-sidebar-badge">
                      {units.length} Modules
                    </span>
                  </div>
                </dl>
              </div>

              {/* Status Certificate Card */}
              <div className="units-cert-card">
                <div className="units-cert-card__bg-icon">
                  <FileText style={{ width: '100px', height: '100px' }} />
                </div>
                <h3>Curriculum Certification</h3>
                <p>
                  These modules comply with the Ministry of Education & CDACC syllabus structures for official TVET certification in Kenya.
                </p>
                <div className="units-cert-card__footer">
                  SYSTEM VERSION: FY 2026 / 2027
                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </StudentLayout>
  )
}
