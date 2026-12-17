import { useEffect, useState } from 'react'
import { api } from './api.js'
import { MENU_CONFIG, MENU_GROUPS } from './modules.js'
import ModulePage from './ModulePage.jsx'

function BarChart({ data, title, limit = 8 }) {
  const entries = Object.entries(data || {}).slice(0, limit)
  const max = Math.max(1, ...entries.map(([, v]) => Number(v) || 0))
  if (!entries.length) return null
  return (
    <div className="card chart-card">
      <h3>{title}</h3>
      {entries.map(([label, value]) => (
        <div className="bar-row" key={label}>
          <span className="bar-label" title={label}>{label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${((Number(value) || 0) / max) * 100}%` }} />
          </div>
          <strong>{Number(value || 0).toLocaleString('id-ID')}</strong>
        </div>
      ))}
    </div>
  )
}

function Dashboard({ startup, goTo }) {
  const dashboard = startup?.dashboard?.success ? startup.dashboard : null
  const stats = dashboard?.stats || {}
  const badges = dashboard?.badges || {}
  const alerts = Array.isArray(dashboard?.alerts) ? dashboard.alerts : []
  const user = startup?.user || dashboard?.user || {}

  const cards = [
    ['Total Penduduk', stats.totalPenduduk],
    ['Total KK', stats.totalKK],
    ['Laki-laki', stats.laki],
    ['Perempuan', stats.perempuan],
    ['Surat Bulan Ini', dashboard?.surat_bulan_ini],
    ['Pengaduan', badges.pengaduan],
  ]

  return (
    <div className="dashboard animate-fade">
      <div className="page-head">
        <div>
          <h2>Selamat datang, {user.nama || user.username}</h2>
          <p className="muted">Ringkasan eksekutif data kampung · {startup?.settings?.NAMA_DESA || 'Pegat Batumbuk'}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className="badge">Role: {user.role_label || user.role}</span>
          <span className="badge topbadge">v{startup?.version || startup?.settings?.VERSI_APLIKASI || '3.35.0'}</span>
        </div>
      </div>

      <div className="stat-grid">
        {cards.map(([label, value]) => (
          <div className="card stat-card" key={label}>
            <span className="muted">{label}</span>
            <strong>{value == null ? '—' : Number(value).toLocaleString('id-ID')}</strong>
          </div>
        ))}
      </div>

      {alerts.length > 0 && (
        <div className="card alert-card">
          <h3><i className="fas fa-bell"></i> Pemberitahuan & Pengumuman</h3>
          {alerts.map((a, i) => <p className="err" key={i}>{a.teks || a.message || JSON.stringify(a)}</p>)}
        </div>
      )}

      <div className="chart-grid">
        <BarChart data={stats.umur} title="Distribusi Penduduk Berdasarkan Umur" />
        <BarChart data={stats.rt} title="Distribusi Penduduk Berdasarkan RT" />
        <BarChart data={stats.status_kawin} title="Status Perkawinan" limit={6} />
        <BarChart data={stats.pekerjaan} title="Pekerjaan Teratas" limit={6} />
      </div>

      <div className="two-col">
        <div className="card">
          <h3><i className="fas fa-bolt"></i> Akses Cepat Modul Utama</h3>
          <div className="quick-links">
            {['penduduk', 'surat', 'keuangan', 'pengaduan', 'bansos', 'gis', 'aset', 'audit'].map((key) => {
              const m = MENU_CONFIG.find(x => x.key === key)
              if (!m) return null
              return (
                <button className="quick-link" key={key} type="button" onClick={() => goTo(key)}>
                  <span style={{ color: 'var(--primary)' }}><i className={m.icon}></i></span>
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>
        <div className="card">
          <h3><i className="fas fa-history"></i> Aktivitas Terakhir Kampung</h3>
          {(dashboard?.stats?.aktivitas || []).slice(0, 5).map((a, i) => (
            <div className="activity" key={i}>
              <span className="muted">{String(a.waktu || '').replace('T', ' ').slice(0, 16)}</span>
              <div><strong>{a.aksi}</strong> · <span className="muted">{a.modul}</span></div>
              <div className="muted">{a.keterangan}</div>
            </div>
          ))}
          {!dashboard?.stats?.aktivitas?.length && <p className="muted">Belum ada catatan aktivitas tercatat.</p>}
        </div>
      </div>

      {dashboard?.keuangan && (
        <p className="muted foot-note">
          Rekapitulasi Keuangan {dashboard.keuangan.tahun}: Saldo akhir Rp {Number(dashboard.keuangan.saldo_akhir || 0).toLocaleString('id-ID')}
          {startup?.from_cache ? ' · Menggunakan cache server teroptimasi' : ''}
        </p>
      )}
    </div>
  )
}

function LoginScreen({ appInfo, appInfoErr, onLogin, otp, onVerifyOtp, onBack }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [kode, setKode] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await onLogin(username.trim(), password)
      setPassword('')
    } catch (e2) {
      setErr(e2.message || String(e2))
    } finally {
      setBusy(false)
    }
  }

  async function submitOtp(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await onVerifyOtp(kode.trim())
      setKode('')
    } catch (e2) {
      setErr(e2.message || String(e2))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-page">
      <div className="auth-grid-bg"></div>
      <div className="login-card card">
        <div className="brand">
          <div className="brand-mark">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',height:'100%'}}>
              <path d="M 22 60 L 78 60 L 70 74 L 30 74 Z" fill="#FFFFFF"/>
              <path d="M 52 26 L 52 58 L 72 58 Z" fill="#FFFFFF"/>
              <path d="M 48 28 L 48 58 L 30 58 Z" fill="#C9A227"/>
              <path d="M 18 80 Q 30 76 42 80 Q 54 84 66 80 Q 74 77 82 80" stroke="#C9A227" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          <div>
            <h1>SIKAP - PRO</h1>
            <p className="muted">Sistem Informasi Kependudukan & Administrasi Profesional</p>
          </div>
          {appInfo?.versi && <span className="badge">v{appInfo.versi}</span>}
        </div>

        {appInfo?.infoKampung && (
          <div className="village-info">
            <strong><i className="fas fa-building-columns"></i> {appInfo.infoKampung.NAMA_DESA || 'Pegat Batumbuk'}</strong>
            <span className="muted">
              {[appInfo.infoKampung.NAMA_KECAMATAN, appInfo.infoKampung.NAMA_KABUPATEN].filter(Boolean).join(' · ')}
              {appInfo.infoKampung.NAMA_KEPALA_DESA ? ` · Kepala Kampung: ${appInfo.infoKampung.NAMA_KEPALA_DESA}` : ''}
            </span>
          </div>
        )}
        {appInfoErr && <p className="err">Gagal memuat info aplikasi: {appInfoErr}</p>}

        {otp ? (
          <form onSubmit={submitOtp}>
            <h2><i className="fas fa-shield-halved"></i> Verifikasi 2 Langkah (2FA)</h2>
            <p className="muted">
              Kode OTP 6 digit telah dikirim ke Telegram {otp.masked_contact || 'Anda'}. Berlaku selama 5 menit.
            </p>
            {otp.attempts_left != null && <p className="muted">Sisa percobaan: {otp.attempts_left}</p>}
            <label htmlFor="otp">Kode OTP (6 digit)</label>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="••••••"
              style={{ letterSpacing: '6px', textAlign: 'center', fontSize: '1.2rem', fontWeight: 'bold' }}
              value={kode}
              onChange={(e) => setKode(e.target.value.replace(/\D/g, ''))}
            />
            <button className="btn-primary" disabled={busy || kode.length !== 6} type="submit">
              {busy ? 'Memverifikasi…' : 'Verifikasi OTP'}
            </button>
            <button className="btn-ghost" type="button" onClick={onBack}>Kembali ke Masuk</button>
          </form>
        ) : (
          <form onSubmit={submit}>
            <h2>Masuk ke Akun</h2>
            <label htmlFor="u">Username</label>
            <div className="auth-input-wrap">
              <i className="fas fa-user"></i>
              <input id="u" autoComplete="username" placeholder="Masukkan username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </div>
            <label htmlFor="p">Password</label>
            <div className="auth-input-wrap">
              <i className="fas fa-lock"></i>
              <input id="p" type={showPass ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" className="auth-toggle-pass" onClick={() => setShowPass(!showPass)} tabIndex={-1}>
                <i className={`fas ${showPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
              </button>
            </div>
            <button className="btn-primary" disabled={busy || !username || !password} type="submit">
              {busy ? 'Memproses Autentikasi…' : 'Masuk Aplikasi'}
            </button>
          </form>
        )}
        {err && <p className="err" style={{ marginTop: '12px' }}>{err}</p>}
      </div>
      <p className="login-foot muted">Frontend Modern Vercel · Backend Google Apps Script (SIKAP-PRO v3.35.0)</p>
    </div>
  )
}

export default function App() {
  const [booting, setBooting] = useState(true)
  const [appInfo, setAppInfo] = useState(null)
  const [appInfoErr, setAppInfoErr] = useState('')
  const [startup, setStartup] = useState(null)
  const [sessionErr, setSessionErr] = useState('')
  const [otp, setOtp] = useState(null)
  const [active, setActive] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarMini, setSidebarMini] = useState(() => localStorage.getItem('sidak-sidebar') === 'mini')
  const [themeDark, setThemeDark] = useState(() => localStorage.getItem('sidak-theme') === 'dark')
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('sidak-fontsize') || 'normal')
  const [contrastHigh, setContrastHigh] = useState(() => localStorage.getItem('sidak-contrast') === 'high')
  const [displayPanelOpen, setDisplayPanelOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)

  const user = startup?.user || startup?.dashboard?.user || null
  const role = user?.role || 'WARGA'

  useEffect(() => {
    if (themeDark) {
      document.documentElement.setAttribute('data-theme', 'dark')
      localStorage.setItem('sidak-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
      localStorage.setItem('sidak-theme', 'light')
    }
  }, [themeDark])

  useEffect(() => {
    if (fontSize !== 'normal') {
      document.documentElement.setAttribute('data-fontsize', fontSize)
      localStorage.setItem('sidak-fontsize', fontSize)
    } else {
      document.documentElement.removeAttribute('data-fontsize')
      localStorage.setItem('sidak-fontsize', 'normal')
    }
  }, [fontSize])

  useEffect(() => {
    if (contrastHigh) {
      document.documentElement.setAttribute('data-contrast', 'high')
      localStorage.setItem('sidak-contrast', 'high')
    } else {
      document.documentElement.removeAttribute('data-contrast')
      localStorage.setItem('sidak-contrast', 'normal')
    }
  }, [contrastHigh])

  useEffect(() => {
    if (sidebarMini) localStorage.setItem('sidak-sidebar', 'mini')
    else localStorage.setItem('sidak-sidebar', 'wide')
  }, [sidebarMini])

  async function muatStartup() {
    const data = await api.startup()
    setStartup(data)
    return data
  }

  useEffect(() => {
    let cancelled = false
    async function boot() {
      try {
        const info = await api.publicAppInfo()
        if (!cancelled) setAppInfo(info)
      } catch (e) {
        if (!cancelled) setAppInfoErr(e.message || String(e))
      }
      if (api.getToken()) {
        try {
          const data = await api.startup()
          if (!cancelled) setStartup(data)
        } catch (e) {
          api.clearToken()
          if (!cancelled) {
            setSessionErr(
              e.code === 'AUTH_EXPIRED' || e.code === 'AUTH_INVALID'
                ? 'Sesi berakhir, silakan login kembali.'
                : (e.message || 'Sesi tidak valid.'),
            )
          }
        }
      }
      if (!cancelled) setBooting(false)
    }
    boot()
    return () => { cancelled = true }
  }, [])

  async function handleLogin(username, password) {
    const data = await api.login(username, password)
    if (data.need_2fa) {
      setOtp({
        session_temp: data.session_temp || '',
        masked_contact: data.masked_contact || '',
        attempts_left: data.attempts_left,
      })
      return
    }
    if (!data.token) throw new Error('Respons login tidak memuat token.')
    api.setToken(data.token)
    setSessionErr('')
    await muatStartup()
  }

  async function handleVerifyOtp(kode) {
    if (!otp?.session_temp) throw new Error('Sesi OTP tidak ditemukan. Silakan login ulang.')
    const data = await api.verifyOtp(otp.session_temp, kode)
    if (!data.token) throw new Error('Respons verifikasi tidak memuat token.')
    api.setToken(data.token)
    setOtp(null)
    await muatStartup()
  }

  async function handleLogout() {
    try { await api.logout() } catch (_ignore) {}
    api.clearToken()
    setStartup(null)
    setActive('dashboard')
    setSessionErr('')
    setUserDropdownOpen(false)
  }

  const currentMenu = MENU_CONFIG.find((m) => m.key === active) || MENU_CONFIG[0]
  const currentLabel = currentMenu?.label || 'Dashboard'

  useEffect(() => {
    document.title = `${currentLabel} · SIKAP-PRO`
  }, [currentLabel])

  if (booting) {
    return <div className="login-page"><div className="session-spinner"></div></div>
  }

  if (!user) {
    return (
      <LoginScreen
        appInfo={appInfo}
        appInfoErr={appInfoErr}
        onLogin={handleLogin}
        otp={otp}
        onVerifyOtp={handleVerifyOtp}
        onBack={() => setOtp(null)}
      />
    )
  }

  return (
    <div className={`app-shell ${sidebarMini ? 'sidebar-mini' : ''}`}>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarMini ? 'mini' : ''}`} id="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',height:'100%'}}>
              <path d="M 22 60 L 78 60 L 70 74 L 30 74 Z" fill="#FFFFFF"/>
              <path d="M 52 26 L 52 58 L 72 58 Z" fill="#FFFFFF"/>
              <path d="M 48 28 L 48 58 L 30 58 Z" fill="#C9A227"/>
              <path d="M 18 80 Q 30 76 42 80 Q 54 84 66 80 Q 74 77 82 80" stroke="#C9A227" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="sidebar-brand-text">
            <div className="sidebar-title">SIKAP-PRO</div>
            <div className="sidebar-subtitle" id="sidebarSubtitle">{startup?.settings?.NAMA_DESA || 'Pegat Batumbuk'}</div>
          </div>
          <button type="button" className="sidebar-toggle" id="sidebarToggle" onClick={() => setSidebarMini(!sidebarMini)} title="Perkecil / Perbesar Sidebar">
            <i className={`fas ${sidebarMini ? 'fa-chevron-right' : 'fa-chevron-left'}`} id="sidebarToggleIcon"></i>
          </button>
        </div>

        <ul className="sidebar-menu" id="sidebarMenu">
          {MENU_GROUPS.map((group) => {
            const groupItems = MENU_CONFIG.filter((m) => m.group === group && m.roles.includes(role))
            if (!groupItems.length) return null
            return [
              group !== 'Utama' && (
                <li className="sidebar-section-label" key={`label-${group}`}>{group}</li>
              ),
              ...groupItems.map((m) => (
                <li
                  className={`menu-item ${active === m.key ? 'active' : ''}`}
                  key={m.key}
                  data-page={m.key}
                  onClick={() => { setActive(m.key); setSidebarOpen(false) }}
                  title={m.label}
                >
                  <i className={m.icon}></i>
                  <span>{m.label}</span>
                </li>
              )),
            ]
          })}
        </ul>

        <div className="sidebar-footer">
          <div id="displayPanelCollapse" className={`display-panel-collapse ${displayPanelOpen ? 'expanded' : ''}`}>
            <button className="theme-btn" onClick={() => setThemeDark(!themeDark)} id="themeBtn">
              <i className={`fas ${themeDark ? 'fa-sun' : 'fa-moon'}`} id="themeIcon"></i>
              <span id="themeLabel">{themeDark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>
            <button className="theme-btn" onClick={() => setFontSize(fontSize === 'normal' ? 'large' : fontSize === 'large' ? 'xlarge' : 'normal')} id="fontSizeBtn">
              <i className="fas fa-font" id="fontSizeIcon"></i>
              <span id="fontSizeLabel">Font: {fontSize}</span>
            </button>
            <button className="theme-btn" onClick={() => setContrastHigh(!contrastHigh)} id="contrastBtn">
              <i className="fas fa-circle-half-stroke" id="contrastIcon"></i>
              <span id="contrastLabel">Kontras: {contrastHigh ? 'Tinggi' : 'Normal'}</span>
            </button>
          </div>
          <button className="theme-btn display-panel-toggle" onClick={() => setDisplayPanelOpen(!displayPanelOpen)} id="displayPanelBtn">
            <i className="fas fa-palette" id="displayPanelIcon"></i>
            <span id="displayPanelLabel">Tampilan</span>
            <span className="display-panel-dot" id="displayPanelDot" style={{ display: (themeDark || fontSize !== 'normal' || contrastHigh) ? 'inline-block' : 'none' }}></span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <button className="hamburger-btn" id="hamburgerBtn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
            <i className="fas fa-bars"></i>
          </button>

          <div className="search-container">
            <i className="fas fa-search search-icon"></i>
            <input type="text" id="globalSearch" className="search-input" placeholder="Cari nama atau NIK di seluruh kampung..." autoComplete="off" />
          </div>

          <div className="topbar-right">
            <button type="button" className="topbar-icon-btn" id="refreshBtn" onClick={() => window.location.reload()} title="Muat ulang data">
              <i className="fas fa-sync-alt"></i>
            </button>

            <button type="button" className="topbar-icon-btn" id="syncBtn" onClick={() => alert('Sinkronisasi data diperbarui.')} title="Sinkronkan data">
              <i className="fas fa-cloud-download-alt"></i>
            </button>

            <button type="button" className="topbar-icon-btn" id="printBtn" onClick={() => window.print()} title="Cetak halaman">
              <i className="fas fa-print"></i>
            </button>

            <div className="topbar-user" onClick={() => setUserDropdownOpen(!userDropdownOpen)}>
              <div className="user-avatar">{(user.nama || user.username || 'A').slice(0, 1).toUpperCase()}</div>
              <div className="user-info">
                <div className="user-name">{user.nama || user.username}</div>
                <div className="user-role">{user.role_label || user.role}</div>
              </div>
              <i className="fas fa-chevron-down" style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}></i>

              <div className={`user-dropdown ${userDropdownOpen ? 'show' : ''}`} id="userDropdown" onClick={(e) => e.stopPropagation()}>
                <div className="user-dropdown-header">Akun Saya</div>
                <button className="user-dropdown-item" onClick={() => { alert('Fitur ganti password via profil.'); setUserDropdownOpen(false); }}>
                  <i className="fas fa-key"></i>Ganti Password
                </button>
                <div className="user-dropdown-divider"></div>
                <button className="user-dropdown-item danger" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt"></i>Keluar
                </button>
              </div>
            </div>
          </div>
        </header>

        {sessionErr && <div className="session-err" style={{ padding: '12px 24px', background: 'var(--danger-bg)', color: 'var(--danger)', margin: '14px 22px 0', borderRadius: '8px' }}>{sessionErr}</div>}

        <main id="contentArea" className="content-area">
          {active === 'dashboard' ? (
            <Dashboard startup={startup} goTo={setActive} />
          ) : (
            <ModulePage key={active} moduleKey={active} />
          )}
        </main>
      </div>
    </div>
  )
}
