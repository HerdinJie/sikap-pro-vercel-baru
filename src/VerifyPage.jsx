import { useEffect, useState } from 'react'
import { api } from './api.js'

const prettify = (k) =>
  String(k || '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (c) => c.toUpperCase())

const maskNik = (v) => {
  const s = String(v || '')
  if (/^\d{16}$/.test(s)) return s.slice(0, 8) + '****' + s.slice(12)
  return s
}

const TITLES = {
  surat: 'Verifikasi Surat',
  warga: 'Verifikasi Aset Warga',
  desa: 'Verifikasi Aset Desa',
}

export default function VerifyPage({ mode, onMasuk }) {
  const [state, setState] = useState({ loading: true, error: '', data: null, valid: null, message: '' })

  useEffect(() => {
    let cancelled = false
    async function muat() {
      const hash = window.location.hash || ''
      const qs = hash.split('?')[1] || ''
      const params = new URLSearchParams(qs)
      try {
        if (mode === 'surat') {
          const token = params.get('t') || ''
          if (!token) throw new Error('Token verifikasi tidak ditemukan di URL (parameter ?t=...).')
          const res = await api.publicRead('verifikasiSurat', { token })
          const r = res.result || {}
          if (cancelled) return
          setState({
            loading: false, error: '', data: r.data || null,
            valid: r.valid === true,
            message: r.message || '',
            status: r.status || '',
          })
        } else if (mode === 'warga') {
          const type = params.get('type') || ''
          const id = params.get('id') || ''
          if (!type || !id) throw new Error('URL harus memuat parameter type dan id.')
          const res = await api.publicRead('asetWargaPublik', { type, id })
          const r = res.result || {}
          if (r.success === false) throw new Error(r.message || 'Aset tidak ditemukan.')
          if (!cancelled) setState({ loading: false, error: '', data: r.data || null, valid: true, tabel: r.tabel || '' })
        } else {
          const id = params.get('id') || ''
          if (!id) throw new Error('URL harus memuat parameter id.')
          const res = await api.publicRead('asetDesaPublik', { id })
          const r = res.result || {}
          if (r.success === false) throw new Error(r.message || 'Aset tidak ditemukan.')
          if (!cancelled) setState({ loading: false, error: '', data: r.data || null, valid: true })
        }
      } catch (e) {
        if (!cancelled) setState({ loading: false, error: e.message || String(e), data: null, valid: false, message: '' })
      }
    }
    muat()
    return () => { cancelled = true }
  }, [mode])

  const rows = Object.entries(state.data || {})
    .filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
    .slice(0, 24)

  return (
    <div className="verify-page">
      <header className="publik-header">
        <div className="publik-brand">
          <div className="brand-mark" style={{ width: 42, height: 42, flexBasis: 42 }}>
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
              <path d="M 22 60 L 78 60 L 70 74 L 30 74 Z" fill="#FFFFFF" />
              <path d="M 52 26 L 52 58 L 72 58 Z" fill="#FFFFFF" />
              <path d="M 48 28 L 48 58 L 30 58 Z" fill="#C9A227" />
              <path d="M 18 80 Q 30 76 42 80 Q 54 84 66 80 Q 74 77 82 80" stroke="#C9A227" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <strong>SIKAP-PRO</strong>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{TITLES[mode]}</div>
          </div>
        </div>
        <button className="btn btn-ghost" type="button" onClick={onMasuk}>
          <i className="fas fa-sign-in-alt"></i> Masuk
        </button>
      </header>

      <main className="verify-main">
        <div className="card verify-card">
          {state.loading && (
            <div className="verify-loading">
              <div className="session-spinner"></div>
              <p className="muted">Memverifikasi…</p>
            </div>
          )}

          {!state.loading && state.error && (
            <>
              <div className="verify-icon err"><i className="fas fa-circle-xmark"></i></div>
              <h2>Tidak Dapat Diverifikasi</h2>
              <p className="muted">{state.error}</p>
            </>
          )}

          {!state.loading && !state.error && (
            <>
              <div className={`verify-icon ${state.valid ? 'ok' : 'warn'}`}>
                <i className={`fas ${state.valid ? 'fa-circle-check' : 'fa-circle-exclamation'}`}></i>
              </div>
              <h2>
                {mode === 'surat'
                  ? state.valid
                    ? 'Surat Valid'
                    : state.status === 'DIBATALKAN'
                      ? 'Surat Dibatalkan'
                      : 'Surat Tidak Valid'
                  : 'Aset Terdaftar'}
              </h2>
              {state.message && <p className="muted">{state.message}</p>}

              {state.tabel && <p className="muted" style={{ fontSize: '0.8rem' }}>Sumber: {state.tabel}</p>}

              {rows.length > 0 && (
                <div className="verify-rows">
                  {rows.map(([k, v]) => (
                    <div className="kv" key={k}>
                      <span>{prettify(k)}</span>
                      <strong>{/nik/i.test(k) ? maskNik(v) : String(v)}</strong>
                    </div>
                  ))}
                </div>
              )}

              {!rows.length && <p className="muted">Tidak ada rincian yang dapat ditampilkan.</p>}
            </>
          )}
        </div>

        <p className="muted verify-note">
          Halaman ini membaca data langsung dari sistem SIKAP-PRO. NIK sengaja disamarkan.
        </p>
      </main>
    </div>
  )
}
