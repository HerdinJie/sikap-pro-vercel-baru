import { useEffect, useState } from 'react'
import { api } from './api.js'

function StatCard({ label, value }) {
  return (
    <div style={{ border: '1px solid #334155', borderRadius: 8, padding: '10px 14px', minWidth: 120 }}>
      <div className="muted" style={{ fontSize: '0.75rem' }}>{label}</div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{value ?? '-'}</div>
    </div>
  )
}

export default function App() {
  const [booting, setBooting] = useState(true)
  const [appInfo, setAppInfo] = useState(null)
  const [appInfoErr, setAppInfoErr] = useState('')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginErr, setLoginErr] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const [otp, setOtp] = useState(null) // { session_temp, masked_contact, attempts_left }
  const [otpCode, setOtpCode] = useState('')
  const [otpErr, setOtpErr] = useState('')
  const [otpLoading, setOtpLoading] = useState(false)

  const [startup, setStartup] = useState(null) // data dari action=app.startup
  const [sessionErr, setSessionErr] = useState('')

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

  async function handleLogin(e) {
    e.preventDefault()
    setLoginErr('')
    setLoginLoading(true)
    try {
      const data = await api.login(username.trim(), password)
      if (data.need_2fa) {
        setOtp({
          session_temp: data.session_temp || '',
          masked_contact: data.masked_contact || '',
          attempts_left: data.attempts_left,
        })
        setOtpCode('')
        setOtpErr('')
        setPassword('')
        return
      }
      if (!data.token) {
        setLoginErr('Respons login tidak memuat token. Cek kontrak API.')
        return
      }
      api.setToken(data.token)
      setPassword('')
      try {
        await muatStartup()
      } catch (err) {
        api.clearToken()
        setLoginErr('Login sukses tapi gagal memuat data awal: ' + (err.message || err))
      }
    } catch (e) {
      setLoginErr(e.message || String(e))
    } finally {
      setLoginLoading(false)
    }
  }

  async function handleVerifyOtp(e) {
    e.preventDefault()
    setOtpErr('')
    setOtpLoading(true)
    try {
      if (!otp?.session_temp) throw new Error('Sesi OTP tidak ditemukan. Silakan login ulang.')
      const data = await api.verifyOtp(otp.session_temp, otpCode.trim())
      if (!data.token) throw new Error('Respons verifikasi tidak memuat token.')
      api.setToken(data.token)
      setOtp(null)
      setOtpCode('')
      await muatStartup()
    } catch (e) {
      setOtpErr(e.message || String(e))
      if (e.code === 'OTP_EXPIRED' || e.code === 'OTP_SESSION_INVALID') {
        setOtp(null)
        setLoginErr('Sesi OTP berakhir. Silakan login lagi.')
      } else if (typeof e.code === 'string' && e.code.indexOf('OTP_') === 0) {
        setOtp((prev) => prev
          ? { ...prev, attempts_left: Math.max(0, Number(prev.attempts_left ?? 3) - 1) }
          : prev)
      }
    } finally {
      setOtpLoading(false)
    }
  }

  async function handleLogout() {
    try {
      await api.logout()
    } finally {
      api.clearToken()
      setStartup(null)
      setSessionErr('')
    }
  }

  if (booting) {
    return (
      <div className="wrap">
        <p className="muted">Memuat…</p>
      </div>
    )
  }

  const dashboard = startup?.dashboard && startup.dashboard.success ? startup.dashboard : null
  const stats = dashboard?.stats || null
  const badges = dashboard?.badges || null
  const alerts = Array.isArray(dashboard?.alerts) ? dashboard.alerts : []

  return (
    <div className="wrap">
      <div className="logobar">
        <div>
          <h1>SIKAP-PRO (Web)</h1>
          <p className="muted">Frontend Vercel · Backend tetap di Google Apps Script</p>
        </div>
        {appInfo?.versi && <span className="badge">v{appInfo.versi}</span>}
      </div>

      {appInfoErr && (
        <div className="card">
          <h2>Info aplikasi</h2>
          <p className="err">Gagal memuat public.appInfo: {appInfoErr}</p>
          <p className="muted">
            Cek <code>API_BASE_URL</code> di Vercel, <code>VITE_API_ENDPOINT</code>, dan pastikan Web App sudah
            di-deploy ulang dengan <code>ApiHttp.gs</code>.
          </p>
          <p className="muted">Endpoint frontend: <code>{api.endpoint || '(kosong)'}</code></p>
        </div>
      )}

      {appInfo && !appInfoErr && (
        <div className="card">
          <h2>Info kampung (dari API)</h2>
          <p><strong>{appInfo.infoKampung?.NAMA_DESA || '-'}</strong></p>
          <p className="muted">
            {[appInfo.infoKampung?.NAMA_KECAMATAN, appInfo.infoKampung?.NAMA_KABUPATEN].filter(Boolean).join(' · ') || '-'}
            {appInfo.infoKampung?.NAMA_KEPALA_DESA ? ` · Kepala: ${appInfo.infoKampung.NAMA_KEPALA_DESA}` : ''}
          </p>
        </div>
      )}

      {!user && otp && (
        <div className="card">
          <h2>Verifikasi 2FA</h2>
          <p className="muted">
            Kode OTP sudah dikirim ke Telegram{' '}
            <strong>{otp.masked_contact || '(tersembunyi)'}</strong>. Berlaku 5 menit.
          </p>
          {otp.attempts_left != null && (
            <p className="muted">Sisa percobaan: {otp.attempts_left}</p>
          )}
          {otpErr && <p className="err">{otpErr}</p>}
          <form onSubmit={handleVerifyOtp}>
            <label htmlFor="otp">Kode OTP (6 digit)</label>
            <input
              id="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
            />
            <button className="btn-primary" type="submit" disabled={otpLoading || otpCode.length !== 6}>
              {otpLoading ? 'Memverifikasi…' : 'Verifikasi'}
            </button>
          </form>
          <button
            className="btn-ghost"
            type="button"
            style={{ marginTop: 12 }}
            onClick={() => { setOtp(null); setOtpCode(''); setOtpErr('') }}
          >
            Kembali ke login
          </button>
        </div>
      )}

      {!user && !otp && (
        <div className="card">
          <h2>Login</h2>
          {sessionErr && <p className="err">{sessionErr}</p>}
          {loginErr && <p className="err">{loginErr}</p>}
          <form onSubmit={handleLogin}>
            <label htmlFor="u">Username</label>
            <input id="u" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            <label htmlFor="p">Password</label>
            <input id="p" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button className="btn-primary" type="submit" disabled={loginLoading}>
              {loginLoading ? 'Memproses…' : 'Masuk'}
            </button>
          </form>
          <p className="muted" style={{ marginTop: 16 }}>
            Token disimpan di <code>localStorage</code> (fase awal). Untuk produksi pertimbangkan hardening XSS/CSP.
          </p>
        </div>
      )}

      {user && (
        <>
          <div className="card">
            <h2>Dashboard (MVP)</h2>
            <p className="ok">Sesi aktif.</p>
            <p>
              <strong>{user.nama || user.username}</strong>{' '}
              <span className="muted">({user.role_label || user.role || '-'})</span>
            </p>
            {!dashboard && (
              <p className="muted">Data dashboard tidak tersedia di respons <code>app.startup</code>.</p>
            )}
            {stats && (
              <div className="row" style={{ marginTop: 12 }}>
                <StatCard label="Total Penduduk" value={stats.totalPenduduk} />
                <StatCard label="Total KK" value={stats.totalKK} />
                <StatCard label="Laki-laki" value={stats.laki} />
                <StatCard label="Perempuan" value={stats.perempuan} />
                {typeof dashboard?.surat_bulan_ini === 'number' && (
                  <StatCard label="Surat Bulan Ini" value={dashboard.surat_bulan_ini} />
                )}
              </div>
            )}
            {badges && (
              <div className="row" style={{ marginTop: 12 }}>
                <span className="badge">Pengaduan: {badges.pengaduan ?? 0}</span>
                <span className="badge">Surat: {badges.surat ?? 0}</span>
                <span className="badge">Bansos: {badges.bansos ?? 0}</span>
              </div>
            )}
            {alerts.length > 0 && (
              <div style={{ marginTop: 12 }}>
                {alerts.map((a, i) => (
                  <p key={i} className="err" style={{ margin: '4px 0' }}>
                    {a.teks || a.message || JSON.stringify(a)}
                  </p>
                ))}
              </div>
            )}
            {dashboard?.keuangan && (
              <p className="muted" style={{ marginTop: 12 }}>
                Keuangan {dashboard.keuangan.tahun}: saldo akhir Rp {(dashboard.keuangan.saldo_akhir ?? 0).toLocaleString('id-ID')}
              </p>
            )}
            <div className="row" style={{ marginTop: 16 }}>
              <button className="btn-ghost" type="button" onClick={handleLogout}>Keluar</button>
            </div>
            {startup?.from_cache && <p className="muted" style={{ marginTop: 8 }}>Data dari cache server.</p>}
            <details style={{ marginTop: 16 }}>
              <summary className="muted" style={{ cursor: 'pointer' }}>Debug: data startup</summary>
              <pre>{JSON.stringify(startup, null, 2)}</pre>
            </details>
          </div>
        </>
      )}
    </div>
  )
}
