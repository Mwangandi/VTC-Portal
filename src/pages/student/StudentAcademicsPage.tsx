import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import './StudentAcademicsPage.css'

const STAGES = ['Y1S1', 'Y1S2', 'Y2S1', 'Y2S2', 'Y3S1', 'Y3S2']
const STAGE_LABELS: Record<string, string> = {
  Y1S1: 'Year 1 – Semester 1',
  Y1S2: 'Year 1 – Semester 2',
  Y2S1: 'Year 2 – Semester 1',
  Y2S2: 'Year 2 – Semester 2',
  Y3S1: 'Year 3 – Semester 1',
  Y3S2: 'Year 3 – Semester 2',
}

export function StudentAcademicsPage() {
  const { user } = useAuth()
  const stage   = user?.academic_stage ?? null
  const stageIdx = stage ? STAGES.indexOf(stage) : -1

  return (
    <StudentLayout>
      <div className="acad-page">

        {/* Header */}
        <div className="acad-page__header">
          <h1 className="acad-page__title">Academics</h1>
          {stage && (
            <span className="acad-page__stage-pill">{stage}</span>
          )}
        </div>

        {/* Enrollment summary */}
        <div className="acad-page__card">
          <h2 className="acad-page__card-title">Enrollment Details</h2>
          <dl className="acad-page__dl">
            <div className="acad-page__dl-row">
              <dt>School / Centre</dt>
              <dd>{user?.vtc_center ?? <em>Not assigned</em>}</dd>
            </div>
            <div className="acad-page__dl-row">
              <dt>Course</dt>
              <dd>{user?.vtc_course ?? <em>Not assigned</em>}</dd>
            </div>
            <div className="acad-page__dl-row">
              <dt>Current Stage</dt>
              <dd>
                {stage
                  ? `${STAGE_LABELS[stage] ?? stage} (${stage})`
                  : <em>Not assigned</em>}
              </dd>
            </div>
          </dl>
        </div>

        {/* Progress timeline */}
        {stage && (
          <div className="acad-page__card">
            <h2 className="acad-page__card-title">Progress Timeline</h2>
            <div className="acad-page__timeline">
              {STAGES.map((s, i) => {
                const done    = i < stageIdx
                const current = i === stageIdx
                return (
                  <div key={s} className="acad-page__timeline-step">
                    <div className={
                      `acad-page__timeline-node` +
                      (current ? ' acad-page__timeline-node--current' : '') +
                      (done    ? ' acad-page__timeline-node--done'    : '')
                    }>
                      {done ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      ) : (
                        <span>{i + 1}</span>
                      )}
                    </div>
                    {i < STAGES.length - 1 && (
                      <div className={`acad-page__timeline-line${done ? ' acad-page__timeline-line--done' : ''}`} />
                    )}
                    <p className={`acad-page__timeline-label${current ? ' acad-page__timeline-label--current' : ''}`}>
                      {s}
                    </p>
                    <p className="acad-page__timeline-sublabel">{STAGE_LABELS[s]}</p>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="acad-page__card">
          <h2 className="acad-page__card-title font-bold">Curriculum Overview</h2>
          <p className="text-xs text-slate-500 mb-4">View core syllabus modules and study units for your active trade pathway.</p>
          <div className="acad-page__actions">
            <Link to="/student/academics/course-units" className="acad-page__action-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '18px', height: '18px', marginRight: '6px' }}>
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
              View Course Units
            </Link>
          </div>
        </div>

      </div>
    </StudentLayout>
  )
}
