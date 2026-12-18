import { useEffect, useState } from 'react'
import { api } from './api.js'

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const fmtTgl = (v) => {
  const d = new Date(v)
  return isNaN(d.getTime()) ? '-' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function ReportPublikPage({ onMasuk }) {
  const [state, setState] = useState({ loading: true })

  useEffect(() => {
    let cancelled = false
    const params = new URLSearchParams(window.location.hash.split('?')[1] || '')
    const token = params.get('t') || ''
    if (!token) {
      setState({ loading: false, error: 'Token laporan tidak ada di URL (parameter ?t=...).' })
      return
    }
    api
      .publicRead('publicReport', { token })
      .then((res) => {
        if (cancelled) return
        const r = res.result || {}
        if (r.success === false) setState({ loading: false, error: r.message || 'Link tidak valid.' })
        else setState({ loading: false, data: r })
      })
      .catch((e) => !cancelled && setState({ loading: false, error: e.message || String(e) }))
    return () => { cancelled = true }
  }, [])

  const d = state.data
  const rd = d?.report_data || {}
  const isi = rd.data || {}
  const param = d?.parameter || {}
  const profil = d?.profil || {}
  const periode = rd.periode || (param.tahun && param.bulan ? `${param.tahun}-${String(param.bulan).padStart(2, '0')}` : '')

  const kartu = [
    ['Mutasi Warga', isi.mutasi?.total],
    ['Surat Dibuat', isi.surat?.total],
    ['Bansos Tersalur', isi.bansos?.total],
    ['Agenda Kegiatan', isi.agenda?.total],
    ['Pengaduan', isi.pengaduan?.total],
  ]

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
            <div className="muted" style={{ fontSize: '0.75rem' }}>Laporan Publik</div>
          </div>
        </div>
        <button className="btn btn-ghost" type="button" onClick={onMasuk}>
          <i className="fas fa-sign-in-alt"></i> Masuk
        </button>
      </header>

      <main className="publik-main" style={{ maxWidth: 860 }}>
        {state.loading && (
          <div className="card verify-card">
            <div className="verify-loading"><div className="session-spinner"></div><p className="muted">Memuat laporan…</p></div>
          </div>
        )}

        {!state.loading && state.error && (
          <div className="card verify-card">
            <div className="verify-icon err"><i className="fas fa-link-slash"></i></div>
            <h2>Laporan Tidak Dapat Dibuka</h2>
            <p className="muted">{state.error}</p>
          </div>
        )}

        {!state.loading && d && (
          <div className="card">
            <div style={{ textAlign: 'center', marginBottom: 18 }}>
              <div className="muted" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.7rem', fontWeight: 800 }}>Laporan Resmi Kampung</div>
              <h2 style={{ margin: '4px 0' }}>{profil.nama_kampung || 'Kampung'}</h2>
              <div className="muted" style={{ fontSize: '0.82rem' }}>
                {[profil.kecamatan, profil.kabupaten].filter(Boolean).join(' · ')}
                {periode ? ` · Periode ${periode}` : ''}
              </div>
            </div>

            {rd.narasi && (
              <div className="card" style={{ background: 'var(--bg-hover)', borderLeft: '4px solid var(--accent)', marginBottom: 16 }}>
                <h3 style={{ fontSize: '0.9rem' }}><i className="fas fa-robot"></i> Ringkasan</h3>
                <p style={{ fontSize: '0.88rem', lineHeight: 1.7, margin: 0 }}>{rd.narasi}</p>
              </div>
            )}

            <div className="stat-grid" style={{ marginBottom: 16 }}>
              {kartu.map(([label, val]) => (
                <div className="card stat-card" key={label}>
                  <span className="stat-label">{label}</span>
                  <strong style={{ fontSize: '1.35rem' }}>{Number(val || 0).toLocaleString('id-ID')}</strong>
                </div>
              ))}
            </div>

            <div className="kv"><span>Dibuat</span><strong>{fmtTgl(d.created_at)}</strong></div>
            <div className="kv"><span>Berlaku hingga</span><strong>{fmtTgl(d.expired_at)}</strong></div>
            <div className="kv"><span>Dibuka</span><strong>{Number(d.akses_count || 0).toLocaleString('id-ID')} kali</strong></div>
            <div className="kv"><span>Kepala Kampung</span><strong>{profil.kepala || '-'}</strong></div>

            <p className="muted" style={{ fontSize: '0.72rem', marginTop: 14, textAlign: 'center' }}>
              <i className="fas fa-shield-alt"></i> Laporan publik SIKAP-PRO{periode ? ` · ${periode}` : ''} · dapat diakses tanpa login
              {param.tahun && param.bulan && BULAN[Number(param.bulan) - 1] ? ` · ${BULAN[Number(param.bulan) - 1]} ${param.tahun}` : ''}
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
