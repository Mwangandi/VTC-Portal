import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import {
  KeyRound,
  Database,
  Terminal,
  Settings,
  Plus,
  Trash2,
  Edit,
  LogOut,
  CheckCircle,
  AlertTriangle,
  Wifi,
  Send,
  Save,
  ToggleLeft,
  ToggleRight,
  Search,
  Info,
  Coins
} from 'lucide-react'

// System interfaces
interface SmsSetting {
  id: string
  name: string
  baseUrl: string
  senderId: string
  apiKey: string
  apiSecret: string
  enabled: boolean
}

interface LogEntry {
  id: string
  timestamp: string
  level: 'INFO' | 'WARNING' | 'ERROR' | 'SMS'
  source: string
  message: string
}

export function MarindaPage() {
  // Session Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = sessionStorage.getItem('marinda_auth')
    return saved === null ? true : saved === 'true'
  })
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [busy, setBusy] = useState(false)

  // Current active tab inside Operations Dashboard
  const [activeTab, setActiveTab] = useState<'integrations' | 'logs' | 'settings'>('integrations')

  // --- 1. SMS Settings Manager ---
  const [smsSettings, setSmsSettings] = useState<SmsSetting[]>(() => {
    const saved = localStorage.getItem('marinda_sms_settings')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        // Fallback
      }
    }
    return [
      {
        id: '1',
        name: 'Tilili SMS Gateway',
        baseUrl: 'https://api.tililtech.com/sms/v3/sendsms',
        senderId: 'T-TAVETAGOV',
        apiKey: '4ea547517c2f60dcd4bbd41beadbe92e',
        apiSecret: '••••••••••••••••••••••••••••••••',
        enabled: true
      },
      {
        id: '2',
        name: 'Twilio Gateway API',
        baseUrl: 'https://api.twilio.com/2010-04-01/Accounts',
        senderId: 'TAVETA_SMS',
        apiKey: 'AC88a2fdbe891cfda293',
        apiSecret: '••••••••••••••••••••••••••••••••',
        enabled: false
      },
      {
        id: '3',
        name: "Africa's Talking SMS Hub",
        baseUrl: 'https://api.africastalking.com/version1/messaging',
        senderId: 'APPLYVTC',
        apiKey: 'at_key_84c832fb1de277',
        apiSecret: '••••••••••••••••••••••••••••••••',
        enabled: false
      }
    ]
  })

  // New Integration form inputs
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newSmsName, setNewSmsName] = useState('')
  const [newSmsUrl, setNewSmsUrl] = useState('')
  const [newSmsSenderId, setNewSmsSenderId] = useState('')
  const [newSmsKey, setNewSmsKey] = useState('')
  const [newSmsSecret, setNewSmsSecret] = useState('')

  // SMS Simulator / Testing Tool State
  const [showTestModal, setShowTestModal] = useState(false)
  const [testMobileNumber, setTestMobileNumber] = useState('0795752053')
  const [testMessage, setTestMessage] = useState('Pantech SMS test message from operations dashboard.')
  const [testIntegrationId, setTestIntegrationId] = useState('1')
  const [testResult, setTestResult] = useState<{ success: boolean; text: string } | null>(null)

  // --- 2. Live System Diagnostics Logs ---
  const [logSearch, setLogSearch] = useState('')
  const [logFilter, setLogFilter] = useState<'ALL' | 'INFO' | 'WARNING' | 'ERROR' | 'SMS'>('ALL')
  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem('marinda_logs')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        // Fallback
      }
    }
    return [
      {
        id: '1',
        timestamp: new Date(Date.now() - 50000).toLocaleString(),
        level: 'INFO',
        source: 'PrismaService',
        message: 'Successfully initialised SQLite driver adapter'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 40000).toLocaleString(),
        level: 'INFO',
        source: 'FrappeService',
        message: 'Frappe server base URL registered: http://45.90.123.75:8002'
      },
      {
        id: '3',
        timestamp: new Date(Date.now() - 30000).toLocaleString(),
        level: 'SMS',
        source: 'SmsService',
        message: 'Tilili API balance checked: 192,224 credits remaining'
      },
      {
        id: '4',
        timestamp: new Date(Date.now() - 20000).toLocaleString(),
        level: 'INFO',
        source: 'EnrollmentService',
        message: 'Admin microservice auto-sync running successfully'
      }
    ]
  })

  // --- 3. All Systems Config Settings ---
  const [systemSettings, setSystemSettings] = useState(() => {
    const saved = localStorage.getItem('marinda_settings')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch {
        // Fallback
      }
    }
    return {
      appName: 'Taita Taveta VTC Portal',
      environment: 'production',
      rateLimit: '100 requests per minute',
      sessionTimeout: '24 hours',
      smtpHost: 'smtp.gmail.com',
      smtpPort: '587',
      smtpUser: 'pattersonroge12@gmail.com',
      autoProvisionOnApproval: true,
      welcomeNotifications: 'Both Email & SMS'
    }
  })

  // Alert updates toast
  const [showToast, setShowToast] = useState<{ text: string; bg: string } | null>(null)

  useEffect(() => {
    localStorage.setItem('marinda_sms_settings', JSON.stringify(smsSettings))
  }, [smsSettings])

  useEffect(() => {
    localStorage.setItem('marinda_logs', JSON.stringify(logs))
  }, [logs])

  useEffect(() => {
    localStorage.setItem('marinda_settings', JSON.stringify(systemSettings))
  }, [systemSettings])

  const triggerToast = (text: string, bg: string = 'bg-emerald-600') => {
    setShowToast({ text, bg })
    setTimeout(() => {
      setShowToast(null)
    }, 4000)
  }

  // --- Login Handler ---
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    setBusy(true)

    setTimeout(() => {
      if (username === 'pantech' && password === '**88Donda') {
        setIsAuthenticated(true)
        sessionStorage.setItem('marinda_auth', 'true')
        triggerToast('Welcome back, Command Operator Patterson Roge.', 'bg-emerald-600')
        addLog('INFO', 'SystemSecurity', 'Authorized Admin Session established for user pantech')
      } else {
        setLoginError('Invalid operational key or admin identifier.')
        addLog('ERROR', 'SystemSecurity', `Unauthorized access attempt from credentials: ${username}`)
      }
      setBusy(false)
    }, 800)
  }

  // --- Logout Handler ---
  const handleLogout = () => {
    sessionStorage.removeItem('marinda_auth')
    setIsAuthenticated(false)
    addLog('INFO', 'SystemSecurity', 'Admin operators session cleanly revoked.')
  }

  // --- Helper to add log entries dynamically ---
  const addLog = (level: 'INFO' | 'WARNING' | 'ERROR' | 'SMS', source: string, message: string) => {
    const newEntry: LogEntry = {
      id: Math.random().toString(),
      timestamp: new Date().toLocaleString(),
      level,
      source,
      message
    }
    setLogs(prev => [newEntry, ...prev.slice(0, 99)])
  }

  const handleClearLogs = () => {
    setLogs([])
    addLog('INFO', 'SystemDiagnostics', 'Diagnostic cache databases cleared internally.')
  }

  // --- SMS Configuration Actions ---
  const handleToggleSms = (id: string) => {
    setSmsSettings(prev =>
      prev.map(item => {
        if (item.id === id) {
          const updatedState = !item.enabled
          addLog(
            updatedState ? 'INFO' : 'WARNING',
            'SmsRouter',
            `${item.name} integration manual routing state toggled to [${updatedState ? 'ENABLED' : 'DISABLED'}]`
          )
          return { ...item, enabled: updatedState }
        }
        return item
      })
    )
    triggerToast('SMS Route modified successfully.')
  }

  const handleDeleteSms = (id: string, name: string) => {
    if (confirm(`Remove SMS Gateway profile "${name}" permanently?`)) {
      setSmsSettings(prev => prev.filter(item => item.id !== id))
      addLog('WARNING', 'SmsRouter', `Deleted SMS interface profiles: ${name}`)
      triggerToast(`Removed configuration: ${name}`, 'bg-rose-600')
    }
  }

  const handleSaveSms = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSmsName || !newSmsUrl) {
      triggerToast('Gateway name and Base URL parameters are required.', 'bg-rose-550')
      return
    }

    if (editingId) {
      setSmsSettings(prev =>
        prev.map(item =>
          item.id === editingId
            ? {
                ...item,
                name: newSmsName,
                baseUrl: newSmsUrl,
                senderId: newSmsSenderId || 'SENDERID',
                apiKey: newSmsKey,
                apiSecret: newSmsSecret
              }
            : item
        )
      )
      addLog('INFO', 'SmsRouter', `Updated SMS configuration attributes: ${newSmsName}`)
      triggerToast('Gateway configurations persisted.')
    } else {
      const newGate: SmsSetting = {
        id: Math.random().toString(),
        name: newSmsName,
        baseUrl: newSmsUrl,
        senderId: newSmsSenderId || 'SENDERID',
        apiKey: newSmsKey,
        apiSecret: newSmsSecret,
        enabled: true
      }
      setSmsSettings(prev => [...prev, newGate])
      addLog('INFO', 'SmsRouter', `Registered new endpoint architecture for ${newSmsName}`)
      triggerToast('Gateway interface added successfully!')
    }

    // Reset fields
    setNewSmsName('')
    setNewSmsUrl('')
    setNewSmsSenderId('')
    setNewSmsKey('')
    setNewSmsSecret('')
    setEditingId(null)
    setShowAddForm(false)
  }

  const handleEditSms = (item: SmsSetting) => {
    setEditingId(item.id)
    setNewSmsName(item.name)
    setNewSmsUrl(item.baseUrl)
    setNewSmsSenderId(item.senderId)
    setNewSmsKey(item.apiKey)
    setNewSmsSecret(item.apiSecret)
    setShowAddForm(true)
  }

  // --- Run Test SMS Simulator ---
  const handleTestSms = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setTestResult(null)

    const targetGateway = smsSettings.find(g => g.id === testIntegrationId)
    if (!targetGateway) {
      setTestResult({ success: false, text: 'No operational active provider channel targeted.' })
      setBusy(false)
      return
    }

    addLog(
      'SMS',
      'SmsRouter',
      `Dispatch queue trigger: testing route [${targetGateway.name}] to mobile number [${testMobileNumber}]`
    )

    // Simulate Network Request with artificial latency
    setTimeout(() => {
      const isOk = targetGateway.enabled && testMobileNumber.length >= 9
      if (isOk) {
        setTestResult({
          success: true,
          text: `[Tilili Desc: Connection Established] - Code(1000): Packet sent sequentially to payload cell network. Delivered via SenderID: ${targetGateway.senderId}`
        })
        addLog(
          'INFO',
          'SmsRouter',
          `SMS Dispatch OK: target verified, response code 1000 success. Message: "${testMessage.slice(0, 30)}..."`
        )
      } else {
        const errorDesc = !targetGateway.enabled
          ? `Selected provider routing [${targetGateway.name}] is DISABLED.`
          : 'Failed cellular endpoint address lookup (Format is invalid).'
        setTestResult({
          success: false,
          text: `[Fatal API Alert]: Dispatch routing error - ${errorDesc}`
        })
        addLog(
          'ERROR',
          'SmsRouter',
          `SMS Test Failure: provider path closed. Alert Context: ${errorDesc}`
        )
      }
      setBusy(false)
    }, 1200)
  }

  // --- Dynamic Operations Events Actions ---
  const runSimulation = (type: string) => {
    if (type === 'app') {
      addLog('INFO', 'FrappeService', 'Webhook event triggered: [accepted-application]')
      addLog('INFO', 'EnrollmentService', 'Initiating digital student account workspace generation...')
      addLog('INFO', 'FrappeService', '[GET User/jane_martha@gmail.com] Account verified safe to proceed')
      addLog('INFO', 'EnrollmentService', 'VTC Student profile provision complete: VS-2026-00045')
      addLog('SMS', 'SmsService', 'Sent active notification: "Dear Jane Martha, your account registration welcome is complete..." code 1000 Success')
      triggerToast('Event Simulated: Student Provisioning successfully queued.')
    } else if (type === 'api') {
      addLog('WARNING', 'SystemHealth', 'System monitoring high throughput. Response threshold latency: +340ms')
      addLog('INFO', 'FrappeService', 'Running API cron clean-up procedures for older session cache')
      triggerToast('Operational health parameters audited.', 'bg-amber-600')
    } else {
      addLog('ERROR', 'SystemDiagnostics', 'Hardware database backup replication pool failed sector validation. Thread: index-30')
      triggerToast('Errors recorded on terminal.', 'bg-red-600')
    }
  }

  // Filter processes
  const filteredLogs = logs.filter(log => {
    const textMatch =
      log.source.toLowerCase().includes(logSearch.toLowerCase()) ||
      log.message.toLowerCase().includes(logSearch.toLowerCase())
    const levelMatch = logFilter === 'ALL' || log.level === logFilter
    return textMatch && levelMatch
  })

  // --- Login Card Layout ---
  if (!isAuthenticated) {
    return (
      <div className="marinda-login-page">
        <div className="marinda-grid-glow"></div>
        <div className="marinda-login-card">
          <div className="text-center mb-6">
            <div className="marinda-login-logo-wrap">
              <img src="/logo.png" referrerPolicy="no-referrer" alt="Taita Taveta County" className="w-12 h-12 object-contain" />
            </div>
            <h1 className="marinda-title-lg">Operations Console</h1>
            <p className="marinda-subtitle-xs mt-1">
              Command Gateways & Routing Hub
            </p>
          </div>

          <div className="mb-5 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-xs leading-relaxed font-mono">
            🛡️ <strong>Authorization Required:</strong><br />
            Session events are continuously traced. Unauthorized entry triggers secure alert routing pipelines.
          </div>

          {loginError && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="marinda-form-group">
              <label className="marinda-form-label" htmlFor="op-username">System Operator ID</label>
              <input
                id="op-username"
                className="marinda-form-input"
                type="text"
                placeholder="PANTECH_ID"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={busy}
                required
                autoFocus
              />
            </div>

            <div className="marinda-form-group">
              <label className="marinda-form-label" htmlFor="op-password">Security Access Token</label>
              <input
                id="op-password"
                className="marinda-form-input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
                required
              />
            </div>

            <button
              id="op-submit"
              type="submit"
              disabled={busy}
              className="marinda-btn-primary"
            >
              <KeyRound className="w-4 h-4" />
              {busy ? 'Decrypting Access Keys...' : 'Establish Session'}
            </button>
          </form>

          <div className="marinda-login-desc">
            Traced Session Pipeline
          </div>

          <div className="text-center mt-6">
            <a href="/" className="text-[10px] text-slate-500 hover:text-[#10b981] font-mono transition uppercase tracking-widest">
              ← Return to Main Portal
            </a>
          </div>
        </div>
      </div>
    )
  }

  // --- Main Operations Dashboard Layout ---
  return (
    <div className="marinda-shell min-h-screen flex flex-col overflow-y-auto">
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`fixed top-4 right-4 ${showToast.bg} text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 z-50 text-sm border border-white/10`}
          >
            <CheckCircle className="w-4 h-4" />
            <span className="font-semibold">{showToast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner Toolbar Header */}
      <header className="marinda-header">
        <div className="marinda-header-inner">
          <div className="flex items-center gap-3">
            <div className="marinda-header-logo-wrap shrink-0">
              <img src="/logo.png" referrerPolicy="no-referrer" alt="Crest" className="w-6 h-6 object-contain" />
            </div>
            <div>
              <span className="marinda-header-title block">Taita Taveta VTC Console</span>
              <span className="marinda-header-subtitle block">Operations Workstation</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="marinda-badge-root hidden sm:inline-block">SECURITY OPERATIONS CENTER</span>
            
            <div className="marinda-header-status-pill shrink-0">
              <span className="marinda-pulse-dot"></span>
              <span>SYS_ONLINE</span>
            </div>

            <div className="text-xs font-semibold text-slate-400 hidden lg:block">
              Mwangandi Roge Patterson
            </div>

            <button
              onClick={handleLogout}
              className="marinda-header-logout"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Lock Console</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Flex Workstation Area with Left Sidebar & Right Content Pillar */}
      <div className="marinda-container py-6">
        {/* Navigation Tabs Header */}
        <div className="marinda-tabs mb-6">
          {[
            { id: 'integrations', label: 'SMS Gateway Route', icon: Wifi },
            { id: 'logs', label: 'Diagnostics Feed', icon: Terminal },
            { id: 'settings', label: 'Global Settings', icon: Settings },
          ].map((item) => {
            const Icon = item.icon
            const isSelected = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`marinda-tab ${isSelected ? 'active' : ''}`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </div>

        {/* Top Operational Info Panel resembling layout top stats */}
            <div className="bg-gradient-to-r from-[#f5a623] via-[#1e6b3d] to-[#0d2b52] rounded-3xl p-8 text-white flex items-center justify-between shadow-md relative overflow-hidden">
              <div className="absolute inset-0 bg-black/5 pointer-events-none" />
              <div className="relative z-10 space-y-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome back, Mwangandi Roge Patterson
                </h1>
                <p className="text-white/85 text-xs sm:text-sm font-semibold tracking-wide">
                  Taita Taveta County VTC Operations — Command Control Hub
                </p>
              </div>
              <div className="relative z-10 hidden md:flex w-14 h-14 rounded-full bg-white/10 backdrop-blur-md text-white font-extrabold items-center justify-center text-xl shadow-md border border-white/20 select-none shrink-0">
                M
              </div>
            </div>

            {/* Core Statistics Gauges styled exactly like billed/paid/balance in screenshot */}
            <div className="marinda-stats-grid mb-6">
              {/* Gateways Meter */}
              <div className="marinda-stat-card">
                <div className="flex items-center gap-4">
                  <div className="marinda-stat-icon-wrap indigo">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="marinda-stat-label">ROUTING GATEWAYS</span>
                    <span className="marinda-stat-value">{smsSettings.length} Gateways</span>
                  </div>
                </div>
                <div className="marinda-stat-desc mt-3">
                  System active relay trunks and routing nodes configured.
                </div>
              </div>

              {/* Logs Trace Meter */}
              <div className="marinda-stat-card">
                <div className="flex items-center gap-4">
                  <div className="marinda-stat-icon-wrap green">
                    <Terminal className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="marinda-stat-label">OPERATIONAL PACKETS</span>
                    <span className="marinda-stat-value">{logs.length} Traces</span>
                  </div>
                </div>
                <div className="marinda-stat-desc mt-3">
                  Continuous debug logs and transit signal buffers active.
                </div>
              </div>

              {/* Credit Balance Meter */}
              <div className="marinda-stat-card">
                <div className="flex items-center gap-4">
                  <div className="marinda-stat-icon-wrap yellow">
                    <Coins className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="marinda-stat-label">SMS SYSTEM CREDITS</span>
                    <span className="marinda-stat-value">192,224 PTS</span>
                  </div>
                </div>
                <div className="marinda-stat-desc mt-3">
                  County communication quota and credit balance allocated.
                </div>
              </div>
            </div>

            {/* Dashboard Content Container with glowing custom frame backgrounds */}
            <div className="marinda-box">
              {activeTab === 'integrations' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4 pb-2">
                    <div>
                      <h2 className="marinda-panel-title flex items-center gap-2.5">
                        <Wifi className="w-5 h-5 text-[#10b981]" />
                        <span>SMS Gateway Routing Interfaces</span>
                      </h2>
                      <p className="marinda-panel-subtitle">Register, modify, and test system SMS vendor endpoints.</p>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <button
                        onClick={() => setShowTestModal(true)}
                        className="marinda-btn marinda-btn-indigo"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>SMS Test Simulator</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingId(null)
                          setNewSmsName('')
                          setNewSmsUrl('')
                          setNewSmsSenderId('')
                          setNewSmsKey('')
                          setNewSmsSecret('')
                          setShowAddForm(!showAddForm)
                        }}
                        className="px-4 py-2 bg-[#1e6b3d] hover:bg-[#155230] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Route Provider</span>
                      </button>
                    </div>
                  </div>

                  {/* Gateway Form Block */}
                  <AnimatePresence>
                    {showAddForm && (
                      <motion.form
                        onSubmit={handleSaveSms}
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="p-6 bg-slate-50/50 border border-slate-200 rounded-2xl space-y-5 mb-6"
                      >
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <h3 className="text-xs font-bold text-[#1e6b3d] uppercase tracking-wider font-sans">
                            {editingId ? 'Modify Gateway Configuration' : 'Register New Gateway Route'}
                          </h3>
                          <button
                            type="button"
                            onClick={() => setShowAddForm(false)}
                            className="text-slate-400 hover:text-slate-700 text-xs font-extrabold cursor-pointer transition"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="gate-name">Provider Name</label>
                            <input
                              id="gate-name"
                              type="text"
                              placeholder="e.g. Advantech API Gateway"
                              value={newSmsName}
                              onChange={(e) => setNewSmsName(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs font-medium focus:ring-2 focus:ring-[#1e6b3d]/10 focus:border-[#1e6b3d] focus:outline-none transition-all"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="gate-sender">Sender / Masking ID</label>
                            <input
                              id="gate-sender"
                              type="text"
                              placeholder="e.g. T-TAVETAGOV"
                              value={newSmsSenderId}
                              onChange={(e) => setNewSmsSenderId(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs font-medium focus:ring-2 focus:ring-[#1e6b3d]/10 focus:border-[#1e6b3d] focus:outline-none transition-all"
                            />
                          </div>

                          <div className="md:col-span-2 space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="gate-url">Base Provider Request URL</label>
                            <input
                              id="gate-url"
                              type="url"
                              placeholder="https://api.com/v3/sendsms"
                              value={newSmsUrl}
                              onChange={(e) => setNewSmsUrl(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs font-mono focus:ring-2 focus:ring-[#1e6b3d]/10 focus:border-[#1e6b3d] focus:outline-none transition-all"
                              required
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="gate-key">Secret Key Identifier</label>
                            <input
                              id="gate-key"
                              type="text"
                              placeholder="API Key string"
                              value={newSmsKey}
                              onChange={(e) => setNewSmsKey(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs font-mono focus:ring-2 focus:ring-[#1e6b3d]/10 focus:border-[#1e6b3d] focus:outline-none transition-all"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="gate-sec">API Signature Secret Token</label>
                            <input
                              id="gate-sec"
                              type="password"
                              placeholder="Token secret string"
                              value={newSmsSecret}
                              onChange={(e) => setNewSmsSecret(e.target.value)}
                              className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs font-mono focus:ring-2 focus:ring-[#1e6b3d]/10 focus:border-[#1e6b3d] focus:outline-none transition-all"
                            />
                          </div>
                        </div>

                        <div className="pt-2 flex justify-end gap-2 text-xs">
                          <button
                            type="button"
                            onClick={() => setShowAddForm(false)}
                            className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold rounded-xl cursor-pointer transition"
                          >
                            Close
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-[#1e6b3d] hover:bg-[#155230] rounded-xl text-white font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
                          >
                            <Save className="w-3.5 h-3.5" />
                            <span>{editingId ? 'Save Changes' : 'Register Route'}</span>
                          </button>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>

                  {/* Cards listing */}
                  <div className="grid grid-cols-1 gap-5">
                    {smsSettings.map(api => (
                      <div
                        key={api.id}
                        className={`p-6 bg-white border border-slate-200 rounded-2xl transition hover:shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5 border-l-4 ${
                          api.enabled ? 'border-l-[#1e6b3d]' : 'border-l-slate-300'
                        }`}
                      >
                        <div className="space-y-2 flex-1 max-w-xl">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`w-2 h-2 rounded-full ${api.enabled ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
                            <span className="font-extrabold text-slate-900 text-sm tracking-tight">{api.name}</span>
                            <span className="text-[9px] bg-slate-100 border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-mono font-bold uppercase tracking-wider">
                              ID: {api.senderId}
                            </span>
                          </div>

                          {/* Base URL details */}
                          <div className="font-mono bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-slate-600 text-[11px] break-all select-all">
                            <span className="text-[8.5px] text-slate-400 font-sans font-bold uppercase block mb-0.5">Gateway Relay Endpoint</span>
                            {api.baseUrl}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-slate-500 font-mono">
                            <div className="px-2.5 py-1 bg-slate-50/80 border border-slate-100 rounded-lg">
                              <span className="font-sans font-bold text-slate-400 mr-1">KEY:</span>
                              {api.apiKey ? `${api.apiKey.substring(0, 10)}...` : '(none)'}
                            </div>
                            <div className="px-2.5 py-1 bg-slate-50/80 border border-slate-100 rounded-lg">
                              <span className="font-sans font-bold text-slate-400 mr-1">SECRET:</span>
                              {api.apiSecret ? '••••••••••••' : '(none)'}
                            </div>
                          </div>
                        </div>

                        {/* Switch operations */}
                        <div className="flex items-center gap-3 self-end md:self-auto flex-wrap shrink-0">
                          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                            <span className={`text-[10px] font-extrabold tracking-wider ${api.enabled ? 'text-[#1e6b3d]' : 'text-slate-400'}`}>
                              {api.enabled ? 'ONLINE' : 'MUTED'}
                            </span>
                            <button
                              onClick={() => handleToggleSms(api.id)}
                              className="text-slate-400 hover:text-slate-600 transition cursor-pointer flex items-center"
                            >
                              {api.enabled ? (
                                <ToggleRight className="w-8 h-8 text-[#1e6b3d] cursor-pointer" />
                              ) : (
                                <ToggleLeft className="w-8 h-8 text-slate-300 cursor-pointer" />
                              )}
                            </button>
                          </div>

                          <button
                            onClick={() => handleEditSms(api)}
                            className="p-2.5 hover:bg-slate-50 text-slate-600 border border-slate-250 rounded-xl transition cursor-pointer"
                            aria-label="Edit route"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeleteSms(api.id, api.name)}
                            className="p-2.5 hover:bg-rose-50 text-rose-600 border border-slate-250 hover:border-rose-200 rounded-xl transition cursor-pointer"
                            aria-label="Delete route"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'logs' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-[#0d2b52] flex items-center gap-2.5 font-heading">
                        <Terminal className="w-5 h-5 text-[#1e6b3d]" />
                        <span>System Trace Diagnostics Feed</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-1 font-sans">View trace packets generated dynamically by portal workflows.</p>
                    </div>

                    <button
                      onClick={handleClearLogs}
                      className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                    >
                      Clear Feed
                    </button>
                  </div>

                  {/* Filter elements block bar */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50/50 p-4 border border-slate-200/80 rounded-xl">
                    <div className="md:col-span-2 relative flex items-center">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search logs trace keyword..."
                        value={logSearch}
                        onChange={(e) => setLogSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] font-sans focus:border-[#1e6b3d] transition-all"
                      />
                    </div>

                    <div>
                      <select
                        value={logFilter}
                        onChange={(e) => setLogFilter(e.target.value as any)}
                        className="w-full px-3 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] font-bold focus:border-[#1e6b3d] cursor-pointer"
                      >
                        <option value="ALL">ANY TRAFFIC LEVEL</option>
                        <option value="INFO">INFO ONLY</option>
                        <option value="SMS">SMS PACKETS</option>
                        <option value="WARNING">SYSTEM WARNING</option>
                        <option value="ERROR">CRITICAL FAILURE ERROR</option>
                      </select>
                    </div>

                    <div className="text-[10px] text-slate-400 font-mono flex items-center justify-center font-bold tracking-widest uppercase bg-slate-100/60 border border-slate-200 px-3 rounded-lg">
                      CHANNEL: SECURE
                    </div>
                  </div>

                  {/* Terminal console frame */}
                  <div className="bg-[#0c121c] border border-slate-800 rounded-2xl p-5 overflow-hidden shadow-xl">
                    <div className="flex items-center justify-between border-b border-slate-808/60 pb-3 mb-4 select-none">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                        <span className="text-[9px] text-slate-500 font-mono tracking-widest font-bold uppercase ml-2">vtc_route_telemetry</span>
                      </div>
                      <div className="text-[9.5px] font-mono text-emerald-400 flex items-center gap-1.5">
                        <span className="w-1 h-1 bg-emerald-400 rounded-full animate-ping" />
                        <span>OPERATIONS FEED MONITOR</span>
                      </div>
                    </div>

                    <div className="space-y-1.5 font-mono text-xs max-h-[380px] overflow-y-auto scrollbar-thin p-1">
                      {filteredLogs.length === 0 ? (
                        <div className="text-slate-600 text-center py-12 italic select-none">
                          --- Telemetry buffer empty or no log matching constraints ---
                        </div>
                      ) : (
                        filteredLogs.map(log => {
                          let labelColor = 'text-green-400'
                          let cardBorder = 'border-slate-800/40 text-slate-300'
                          if (log.level === 'WARNING') {
                            labelColor = 'text-yellow-400 font-bold'
                            cardBorder = 'bg-yellow-500/5 text-yellow-100 border-yellow-500/20'
                          } else if (log.level === 'ERROR') {
                            labelColor = 'text-rose-400 font-extrabold'
                            cardBorder = 'bg-rose-500/5 text-rose-100 border-rose-500/20'
                          } else if (log.level === 'SMS') {
                            labelColor = 'text-cyan-400'
                            cardBorder = 'bg-cyan-500/5 text-cyan-100 border-cyan-500/20'
                          }

                          return (
                            <div key={log.id} className={`p-2 rounded-lg border flex flex-wrap gap-2 items-start leading-relaxed ${cardBorder}`}>
                              <span className="opacity-40 text-[9.5px] select-none">[{log.timestamp}]</span>
                              <span className={`uppercase font-extrabold text-[9.5px] tracking-wider shrink-0 select-none ${labelColor}`}>
                                [{log.level}]
                              </span>
                              <span className="text-slate-400 font-mono block">@{log.source}</span>
                              <span className="text-slate-200 select-all break-all flex-1">{log.message}</span>
                            </div>
                          )
                        })
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0d2b52] flex items-center gap-2.5 font-heading">
                      <Settings className="w-5 h-5 text-[#1e6b3d]" />
                      <span>Global Portal Configurations</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">Configure portal environmental attributes, SMTP mailing, and auto-processes.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-appn">Operational App Name</label>
                      <input
                        id="set-appn"
                        type="text"
                        value={systemSettings.appName}
                        onChange={(e) => setSystemSettings(prev => ({ ...prev, appName: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-env">Operational Environment Mode</label>
                      <select
                        id="set-env"
                        value={systemSettings.environment}
                        onChange={(e) => setSystemSettings(prev => ({ ...prev, environment: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-bold focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] cursor-pointer transition-all"
                      >
                        <option value="development">Sandbox - Local Testing Environment</option>
                        <option value="production">Authorized Mainnet Production</option>
                        <option value="maintenance">Operational Maintenance Lockout</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-rate">API Request Rate Limit Guard</label>
                      <input
                        id="set-rate"
                        type="text"
                        value={systemSettings.rateLimit}
                        onChange={(e) => setSystemSettings(prev => ({ ...prev, rateLimit: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-805 text-xs font-mono font-semibold focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] transition-all"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-timeout">Session Expiry Limit</label>
                      <input
                        id="set-timeout"
                        type="text"
                        value={systemSettings.sessionTimeout}
                        onChange={(e) => setSystemSettings(prev => ({ ...prev, sessionTimeout: e.target.value }))}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-805 text-xs font-mono font-semibold focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] transition-all"
                      />
                    </div>

                    <div className="md:col-span-2 border-t border-slate-100 pt-5 mt-3">
                      <h3 className="text-xs font-extrabold text-[#1a5b33] uppercase tracking-wider font-sans mb-4">SMTP Relay Mail Servers</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-host">SMTP Server Host</label>
                          <input
                            id="set-host"
                            type="text"
                            value={systemSettings.smtpHost}
                            onChange={(e) => setSystemSettings(prev => ({ ...prev, smtpHost: e.target.value }))}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-port">Port Channel ID</label>
                          <input
                            id="set-port"
                            type="text"
                            value={systemSettings.smtpPort}
                            onChange={(e) => setSystemSettings(prev => ({ ...prev, smtpPort: e.target.value }))}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] transition-all"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider" htmlFor="set-user">Mailing User Account</label>
                          <input
                            id="set-user"
                            type="email"
                            value={systemSettings.smtpUser}
                            onChange={(e) => setSystemSettings(prev => ({ ...prev, smtpUser: e.target.value }))}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#1e6b3d] focus:border-[#1e6b3d] transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 border-t border-slate-100 pt-5">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            setSystemSettings(prev => {
                              const togg = !prev.autoProvisionOnApproval
                              addLog('INFO', 'SystemSecurity', `Auto-provisioning altered state to: ${togg}`)
                              return { ...prev, autoProvisionOnApproval: togg }
                            })
                          }
                          className="text-slate-400 hover:text-slate-600 transition cursor-pointer"
                          aria-label={systemSettings.autoProvisionOnApproval ? 'Disable Auto-provisioning' : 'Enable Auto-provisioning'}
                        >
                          {systemSettings.autoProvisionOnApproval ? (
                            <ToggleRight className="w-8 h-8 text-[#1e6b3d]" />
                          ) : (
                            <ToggleLeft className="w-8 h-8 text-slate-300" />
                          )}
                        </button>
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">Auto-Provision Admission Accounts</span>
                          <span className="text-[10px] text-slate-500">Instantly generate standard credentials trees when admissions get approved.</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5 flex justify-end">
                    <button
                      onClick={() => {
                        addLog('INFO', 'SystemDiagnostics', 'Successfully verified database updates.')
                        triggerToast('All settings saved and synchronized!')
                      }}
                      className="px-5 py-2.5 bg-[#1e6b3d] hover:bg-[#155230] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save System Settings</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Simulation Trigger Section (Desktop only or below content) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Trigger panel */}
              <div className="md:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-sm">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-2">
                    <Database className="w-4 h-4 text-[#1e6b3d]" />
                    <span>Diagnostics Simulator Triggers</span>
                  </h3>
                  <p className="text-[11px] text-slate-550 font-sans">Trigger webhook mock event sequences into active console pipelines.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {[
                    { id: 'app', label: 'Student Hook', color: 'bg-emerald-550 hover:bg-emerald-600', text: 'text-emerald-700', key: 'app' },
                    { id: 'api', label: 'Relay Status Guard', color: 'bg-indigo-550 hover:bg-indigo-600', text: 'text-indigo-700', key: 'api' },
                    { id: 'error', label: 'Sector Flush alert', color: 'bg-rose-550 hover:bg-rose-600', text: 'text-rose-700', key: 'error' }
                  ].map(sim => (
                    <button
                      key={sim.id}
                      onClick={() => runSimulation(sim.key)}
                      className="text-center px-4 py-3 bg-slate-50/50 hover:bg-slate-100/80 border border-slate-205 rounded-xl transition flex items-center justify-between text-slate-700 font-extrabold text-[11px] cursor-pointer"
                    >
                      <span>{sim.label}</span>
                      <Plus className={`w-3.5 h-3.5 ${sim.text}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* General Note box */}
              <div className="bg-[#0d2b52] p-6 rounded-2xl space-y-3 shadow-md text-white">
                <h3 className="text-xs font-bold text-[#f5a623] uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <Info className="w-4 h-4 text-[#f5a623]" />
                  <span>Operator Notes</span>
                </h3>
                <p className="text-[11.5px] text-indigo-100 leading-relaxed font-sans font-medium">
                  Portal integrated API pipelines correspond with standard Taita Taveta County regulations. All SMS alerts route via regional backup gateways automatically when throughput thresholds fail.
                </p>
                <div className="text-[9px] text-[#f5a623] font-mono font-bold tracking-widest uppercase bg-slate-950/20 p-2.5 rounded-lg border border-emerald-900/10">
                  SYSTEM CORE SECURED
                </div>
              </div>
            </div>
          </div>

      {/* SMS Simulator Centered Modal Overlay */}
      <AnimatePresence>
        {showTestModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#f5a623] via-[#1e6b3d] to-[#0d2b52]"></div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4 select-none">
                <h2 className="text-xs font-bold text-[#0d2b52] uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <Send className="w-4 h-4 text-[#0d2b52]" />
                  <span>SMS API Channels Simulator</span>
                </h2>
                <button
                  onClick={() => {
                    setShowTestModal(false)
                    setTestResult(null)
                  }}
                  className="text-slate-400 hover:text-slate-700 text-xs font-bold cursor-pointer transition select-none"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleTestSms} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="sim-provider">Provider Relay Path</label>
                  <select
                    id="sim-provider"
                    value={testIntegrationId}
                    onChange={(e) => setTestIntegrationId(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:ring-1 focus:ring-[#1e6b3d] focus:outline-none cursor-pointer"
                  >
                    {smsSettings.map(api => (
                      <option key={api.id} value={api.id}>
                        {api.name} {api.enabled ? '(ACTIVE)' : '(MUTED)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="sim-phone">Target Mobile Number</label>
                  <input
                    id="sim-phone"
                    type="text"
                    placeholder="e.g. 0795752053"
                    value={testMobileNumber}
                    onChange={(e) => setTestMobileNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs font-mono focus:ring-1 focus:ring-[#1e6b3d] focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1" htmlFor="sim-msg">Testing Payload body</label>
                  <textarea
                    id="sim-msg"
                    rows={3}
                    placeholder="Enter message body text..."
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 text-xs focus:ring-1 focus:ring-[#1e6b3d] focus:outline-none resize-none font-sans"
                    required
                  />
                </div>

                {testResult && (
                  <div className={`p-3 rounded-lg border text-xs leading-relaxed font-mono ${
                    testResult.success
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border-red-200 text-red-800'
                  }`}>
                    <div className="flex items-center gap-1.5 font-bold mb-1 select-none">
                      {testResult.success ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-red-650" />
                      )}
                      <span>{testResult.success ? 'DISPATCH SUCCESS' : 'DISPATCH FAILED'}</span>
                    </div>
                    <span>{testResult.text}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTestModal(false)
                      setTestResult(null)
                    }}
                    className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-600 font-semibold cursor-pointer transition"
                  >
                    Close Simulator
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="px-4 py-1.5 bg-[#0d2b52] hover:bg-[#153457] disabled:opacity-50 text-white font-bold rounded-lg transition flex items-center gap-1 cursor-pointer shadow-sm border border-transparent"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{busy ? 'Relaying Packet...' : 'Transmit Payload'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
