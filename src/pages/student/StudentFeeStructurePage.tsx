import { useState, useEffect } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { authApi } from '../../api/auth.api'
import { StudentLayout } from '../../components/Layout/StudentLayout'
import { Download, Printer, CheckCircle2, FileText, Info, Building } from 'lucide-react'
import './StudentFeeStructurePage.css'

export function StudentFeeStructurePage() {
  const { user } = useAuth()
  const [freshUser, setFreshUser] = useState<any>(user)

  useEffect(() => {
    authApi.me()
      .then((u) => {
        setFreshUser(u)
      })
      .catch((err) => {
        console.error('Failed to fetch dynamic student profile:', err)
      })
  }, [])

  const selectedCourse = freshUser?.vtc_course || 'Basic Skills & Vocational Training'
  const selectedCenter = freshUser?.vtc_center || 'Taita Taveta Vocational Training Centre'

  // Standard fee structure components for Taita Taveta County VTC
  const feeItems = [
    { label: 'Tuition Fees', amount: 15000, desc: 'Core academic instruction and practical lab access per year' },
    { label: 'Registration & Student ID', amount: 1000, desc: 'New student orientation and biometric ID cards' },
    { label: 'National Exam & Trade Test (NITA/KNEC)', amount: 4500, desc: 'Official examination registrations and assessment materials' },
    { label: 'Activity & Sports Levy', amount: 1500, desc: 'Co-curricular activities, county athletic tournaments' },
    { label: 'Caution Money (Refundable)', amount: 1000, desc: 'One-time security deposit against tool damage' },
    { label: 'Practical Workshops & Material Fees', amount: 3000, desc: 'Workplace equipment consumable materials and uniform overalls' },
  ]

  const totalGross = feeItems.reduce((acc, curr) => acc + curr.amount, 0)
  
  // Government/County Capitation/Scholarship Subsidy
  const countyCapitation = 15000
  const netPayable = Math.max(0, totalGross - countyCapitation)

  const handlePrint = () => {
    window.print()
  }

  const handleDownloadCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Fee Item,Description,Amount (Ksh)"].concat(
          feeItems.map(item => `"${item.label}","${item.desc}",${item.amount}`)
        ).concat([
          `"Gross Total Annual Fees",,${totalGross}`,
          `"Taita Taveta County Capitation Grant Subsidies",,-${countyCapitation}`,
          `"Net Fees Payable by Student/Parent",,${netPayable}`
        ]).join("\n")

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `${selectedCourse.replace(/\s+/g, '_')}_Fee_Structure.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <StudentLayout>
      <div className="fees-page" id="fee-structure-container">
        
        {/* Page Header */}
        <div className="fees-header">
          <div className="fees-title-block">
            <h1 className="fees-title">Official Fee Structure</h1>
            <p className="fees-subtitle">
              View, search, or export standard academic and service fee breakdowns approved by the county treasury.
            </p>
          </div>
          
          <div className="fees-actions print:hidden">
            <button
              type="button"
              onClick={handlePrint}
              className="fees-btn fees-btn--secondary"
            >
              <Printer className="w-4 h-4" />
              Print Structure
            </button>
            <button
              type="button"
              onClick={handleDownloadCSV}
              className="fees-btn fees-btn--primary"
            >
              <Download className="w-4 h-4" />
              Export CSV Sheet
            </button>
          </div>
        </div>

        {/* Highlight Banner / Capitation Warning */}
        <div className="fees-capitation-banner">
          <CheckCircle2 style={{ width: '20px', height: '20px' }} />
          <div>
            <span className="fees-capitation-title">
              County Subsidized Vocational Education Program
            </span>
            <p className="fees-capitation-desc">
              All registered student profiles are eligible for a <strong>Ksh. 15,000 Capitation Grant</strong> provided by the department 
              of Vocational Training. This county subsidy will be credited directly to your fee account upon verification of school units.
            </p>
          </div>
        </div>

        <div className="fees-grid">
          
          {/* Main Fee Statement */}
          <div className="fees-main-col">
            <div className="fees-card">
              <div className="fees-card__header">
                <h3 className="fees-card__title">
                  <FileText style={{ width: '18px', height: '18px', color: 'var(--primary)' }} />
                  Annual Fee Schedule Breakdowns
                </h3>
                <span className="fees-card__badge">
                  FY 2026 / 2027
                </span>
              </div>

              {/* Fee Items Table */}
              <div className="fees-breakdowns">
                {feeItems.map((item, index) => (
                  <div key={index} className="fees-row">
                    <div className="fees-row-main">
                      <p className="fees-row-label">{item.label}</p>
                      <p className="fees-row-desc">{item.desc}</p>
                    </div>
                    <span className="fees-row-value">
                      Ksh. {item.amount.toLocaleString()}
                    </span>
                  </div>
                ))}

                {/* Gross Summary */}
                <div className="fees-summary-row">
                  <span className="fees-summary-label">Gross Total Annual Fees</span>
                  <span className="fees-summary-value">
                    Ksh. {totalGross.toLocaleString()}
                  </span>
                </div>

                {/* Subsidies Credit */}
                <div className="fees-credit-row">
                  <span className="fees-credit-label">Less: Taita Taveta County Grant</span>
                  <span className="fees-credit-value">
                    - Ksh. {countyCapitation.toLocaleString()}
                  </span>
                </div>

                {/* Net Balance payable */}
                <div className="fees-net-row">
                  <div>
                    <span className="fees-net-title">Net Fees Payable</span>
                    <p className="fees-net-sub">Subject to standard semester splits (50% per Term/Semester)</p>
                  </div>
                  <span className="fees-net-value">
                    Ksh. {netPayable.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* General FAQs/T&Cs */}
            <div className="fees-policies">
              <h4 className="fees-policies-title">
                <Info className="w-4 h-4" /> Important Payment Regulations
              </h4>
              <ul className="fees-policies-list">
                <li>Fees are split equally across <strong>two main study semesters</strong> (Ksh. { (netPayable / 2).toLocaleString() } per semester).</li>
                <li>All payments must be deposited directly to authorized VTC bank accounts. Cash payments are <strong>strictly forbidden</strong> at the registries.</li>
                <li>Receipts must be presented to the finance officer within 48 hours for computerized ledgers reconciliation.</li>
                <li>Refunds for caution money are processed upon clearance, tool audits, and signatures by the Center Manager.</li>
              </ul>
            </div>
          </div>

          {/* Side Card Actions & Banking Desk */}
          <div className="fees-sidebar">
            
            {/* Account Context Details */}
            <div className="fees-card" style={{ padding: '1.25rem 1.5rem' }}>
              <h3 className="fees-card__title" style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span>Program Context</span>
                <span className="fees-card__badge" style={{ color: 'var(--primary)', borderColor: 'rgba(30,107,61,0.2)', background: '#e8f5ee' }}>Active</span>
              </h3>
              <dl className="fees-dl">
                <div className="fees-dl-row">
                  <span className="fees-dl-dt">Student Name</span>
                  <span className="fees-dl-dd" style={{ color: 'var(--secondary)' }}>{freshUser?.full_name || 'Loading...'}</span>
                </div>
                <div className="fees-dl-row">
                  <span className="fees-dl-dt">VTC Centre</span>
                  <span className="fees-dl-dd">{selectedCenter}</span>
                </div>
                <div className="fees-dl-row">
                  <span className="fees-dl-dt">Registered Course Pathway</span>
                  <span className="fees-dl-dd">{selectedCourse}</span>
                </div>
                <div className="fees-dl-row" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="fees-dl-dt" style={{ marginBottom: 0 }}>Current Stage</span>
                  <span className="fees-card__badge" style={{ color: 'var(--secondary)', fontWeight: 700 }}>
                    {freshUser?.academic_stage || 'Y1S1'}
                  </span>
                </div>
              </dl>
            </div>

            {/* Banking Details Card */}
            <div className="fees-card">
              <div className="fees-card__header" style={{ marginBottom: '1.25rem' }}>
                <h3 className="fees-card__title">
                  <Building style={{ width: '18px', height: '18px', color: 'var(--primary)' }} />
                  Authorized Bank Accounts
                </h3>
              </div>
              
              <div className="fees-bank-list">
                <div className="fees-bank-card">
                  <p className="fees-bank-name">Kenya Commercial Bank (KCB)</p>
                  <p className="fees-bank-branch">Branch: Wundanyi Branch</p>
                  <div className="fees-bank-account-box">
                    <span className="fees-bank-account-label">Account No:</span>
                    <strong className="fees-bank-account-num">1120045582</strong>
                  </div>
                </div>

                <div className="fees-bank-card">
                  <p className="fees-bank-name">Co-operative Bank of Kenya</p>
                  <p className="fees-bank-branch">Branch: Voi Branch</p>
                  <div className="fees-bank-account-box">
                    <span className="fees-bank-account-label">Account No:</span>
                    <strong className="fees-bank-account-num">011290334812</strong>
                  </div>
                </div>

                <div style={{ paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--secondary)', marginBottom: '0.4rem' }}>Authorized M-Pesa Paybill</p>
                  <div className="fees-paybill-box">
                    <div className="fees-paybill-col">
                      <span className="fees-paybill-label">Business No.</span>
                      <strong className="fees-paybill-value">522123</strong>
                    </div>
                    <div className="fees-paybill-col">
                      <span className="fees-paybill-label">Account Number</span>
                      <strong className="fees-paybill-value">1120045582</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
          </div>

        </div>

      </div>
    </StudentLayout>
  )
}
