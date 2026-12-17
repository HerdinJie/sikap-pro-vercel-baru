import { useEffect, useState } from 'react'
import { api } from './api.js'
import { moduleList, MODULES } from './modules.js'
import ModulePage from './ModulePage.jsx'

const SHOW_DEBUG = Boolean(import.meta.env && import.meta.env.DEV)
const NAV = moduleList()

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
    <div className="dashboard">
      <div className="page-head">
        <div>
          <h2>Selamat datang, {user.nama || user.username}</h2>
          <p className="muted">Ringkasan data desa · {startup?.settings?.NAMA_DESA || ''}</p>
        </div>
        <span className="badge">v{startup?.version || startup?.settings?.VERSI_APLIKASI || '-'}</span>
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
          <h3>Pemberitahuan</h3>
          {alerts.map((a, i) => <p className="err" key={i}>{a.teks || a.message || JSON.stringify(a)}</p>)}
        </div>
      )}

      <div className="chart-grid">
        <BarChart data={stats.umur} title="Penduduk berdasarkan umur" />
        <BarChart data={stats.rt} title="Penduduk berdasarkan RT" />
        <BarChart data={stats.status_kawin} title="Status perkawinan" limit={6} />
        <BarChart data={stats.pekerjaan} title="Pekerjaan (teratas)" limit={6} />
      </div>

      <div className="two-col">
        <div className="card">
          <h3>Akses cepat</h3>
          <div className="quick-links">
            {['penduduk', 'surat', 'keuangan', 'pengaduan', 'bansos'].map((key) => (
              <button className="quick-link" key={key} type="button" onClick={() => goTo(key)}>
                <span>{MODULES[key].icon}</span>
                {MODULES[key].label}
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <h3>Aktivitas terakhir</h3>
          {(dashboard?.stats?.aktivitas || []).slice(0, 5).map((a, i) => (
            <div className="activity" key={i}>
              <span className="muted">{String(a.waktu || '').replace('T', ' ').slice(0, 16)}</span>
              <div>{a.aksi} · <span className="muted">{a.modul}</span></div>
              <div className="muted">{a.keterangan}</div>
            </div>
          ))}
          {!dashboard?.stats?.aktivitas?.length && <p className="muted">Belum ada aktivitas.</p>}
        </div>
      </div>

      {dashboard?.keuangan && (
        <p className="muted foot-note">
          Keuangan {dashboard.keuangan.tahun}: saldo akhir Rp {Number(dashboard.keuangan.saldo_akhir || 0).toLocaleString('id-ID')}
          {startup?.from_cache ? ' · data dari cache server' : ''}
        </p>
      )}
    </div>
  )
}

function LoginScreen({ appInfo, appInfoErr, onLogin, otp, onVerifyOtp, onBack }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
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
      <div className="login-card card">
        <div className="brand">
          <div className="brand-mark">SP</div>
          <div>
            <h1>SIKAP-PRO</h1>
            <p className="muted">Sistem Informasi Kampung</p>
          </div>
          {appInfo?.versi && <span className="badge">v{appInfo.versi}</span>}
        </div>

        {appInfo?.infoKampung && (
          <div className="village-info">
            <strong>{appInfo.infoKampung.NAMA_DESA || '-'}</strong>
            <span className="muted">
              {[appInfo.infoKampung.NAMA_KECAMATAN, appInfo.infoKampung.NAMA_KABUPATEN].filter(Boolean).join(' · ')}
              {appInfo.infoKampung.NAMA_KEPALA_DESA ? ` · Kepala: ${appInfo.infoKampung.NAMA_KEPALA_DESA}` : ''}
            </span>
          </div>
        )}
        {appInfoErr && <p className="err">Gagal memuat info aplikasi: {appInfoErr}</p>}

        {otp ? (
          <form onSubmit={submitOtp}>
            <h2>Verifikasi 2FA</h2>
            <p className="muted">
              Kode OTP dikirim ke Telegram {otp.masked_contact || '(tersembunyi)'}. Berlaku 5 menit.
            </p>
            {otp.attempts_left != null && <p className="muted">Sisa percobaan: {otp.attempts_left}</p>}
            <label htmlFor="otp">Kode OTP (6 digit)</label>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={kode}
              onChange={(e) => setKode(e.target.value.replace(/\D/g, ''))}
            />
            <button className="btn-primary" disabled={busy || kode.length !== 6} type="submit">
              {busy ? 'Memverifikasi…' : 'Verifikasi'}
            </button>
            <button className="btn-ghost" type="button" onClick={onBack}>Kembali ke login</button>
          </form>
        ) : (
          <form onSubmit={submit}>
            <h2>Masuk</h2>
            <label htmlFor="u">Username</label>
            <input id="u" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <label htmlFor="p">Password</label>
            <input id="p" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn-primary" disabled={busy} type="submit">{busy ? 'Memproses…' : 'Masuk'}</button>
          </form>
        )}
        {err && <p className="err">{err}</p>}
      </div>
      <p className="login-foot muted">Frontend Vercel · Backend Google Apps Script</p>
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

  const user = startup?.user || startup?.dashboard?.user || null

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
  }

  if (booting) {
    return <div className="login-page"><p className="muted">Memuat aplikasi…</p></div>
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

  const current = MODULES[active] || MODULES.dashboard

  return (
    <div className="app-shell">
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="side-brand">
          <div className="brand-mark">SP</div>
          <div>
            <strong>SIKAP-PRO</strong>
            <span className="muted">v{startup?.version || '-'}</span>
          </div>
        </div>

        <nav>
          {['Utama', 'Data Desa', 'Keuangan & Aset', 'Laporan'].map((group) => (
            <div className="nav-group" key={group}>
              <div className="nav-title">{group}</div>
              {NAV.filter((m) => m.group === group).map((m) => (
                <button
                  className={`nav-item ${active === m.key ? 'active' : ''}`}
                  key={m.key}
                  type="button"
                  onClick={() => { setActive(m.key); setSidebarOpen(false) }}
                >
                  <span>{m.icon}</span>{m.label}
                </button>
              ))}
            </div>
          ))}
          {SHOW_DEBUG && (
            <div className="nav-group">
              <div className="nav-title">Pengembang</div>
              <button
                className={`nav-item ${active === 'debug' ? 'active' : ''}`}
                type="button"
                onClick={() => { setActive('debug'); setSidebarOpen(false) }}
              >
                <span>🧪</span>Debug API
              </button>
            </div>
          )}
        </nav>

        <div className="side-user">
          <div className="avatar">{(user.nama || user.username || '?').slice(0, 1).toUpperCase()}</div>
          <div className="side-user-text">
            <strong>{user.nama || user.username}</strong>
            <span className="muted">{user.role_label || user.role}</span>
          </div>
          <button className="icon-btn" title="Keluar" type="button" onClick={handleLogout}>⏻</button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button className="icon-btn menu-btn" type="button" onClick={() => setSidebarOpen((v) => !v)}>☰</button>
          <div>
            <strong>{current.label || 'Dashboard'}</strong>
            <span className="muted"> / {startup?.settings?.NAMA_DESA || 'SIKAP-PRO'}</span>
          </div>
          <span className="badge topbadge">Masuk sebagai {user.role_label || user.role}</span>
        </header>

        {sessionErr && <div className="session-err">{sessionErr}</div>}

        <main className="content">
          {active === 'dashboard' && <Dashboard startup={startup} goTo={setActive} />}
          {active === 'debug' && SHOW_DEBUG && (
            <div className="card"><h2>Debug: data startup</h2><pre>{JSON.stringify(startup, null, 2)}</pre></div>
          )}
          {active !== 'dashboard' && !(active === 'debug' && SHOW_DEBUG) && (
            <ModulePage key={active} moduleKey={active} />
          )}
        </main>
      </div>
    </div>
  )
}
