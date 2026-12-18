import { useEffect, useState } from 'react'
import { api } from './api.js'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function PantauPage({ onMasuk }) {
  const nowY = new Date().getFullYear()
  const [tahun, setTahun] = useState(nowY)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function muat(y = tahun) {
    setLoading(true)
    setError('')
    try {
      const res = await api.publicRead('pantauAnggaran', { tahun: y })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal memuat data anggaran.')
      setData(r.data || r)
    } catch (e) {
      setError(e.message || String(e))
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat(nowY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const total = data?.total || {}
  const detail = Array.isArray(data?.belanja_detail) ? data.belanja_detail : []
  const kartu = [
    ['Pendapatan', 'pendapatan', 'var(--success)'],
    ['Belanja', 'belanja', 'var(--danger)'],
    ['Pembiayaan', 'pembiayaan', 'var(--primary)'],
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
            <div className="muted" style={{ fontSize: '0.75rem' }}>Pantau Anggaran</div>
          </div>
        </div>
        <button className="btn btn-ghost" type="button" onClick={onMasuk}>
          <i className="fas fa-sign-in-alt"></i> Masuk
        </button>
      </header>

      <main className="publik-main" style={{ maxWidth: 900 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 14 }}>
          <div>
            <h2 style={{ margin: 0 }}><i className="fas fa-chart-pie"></i> Transparansi Anggaran</h2>
            <div className="muted" style={{ fontSize: '0.82rem' }}>
              {data?.tahun || tahun} · diperbarui {data?.update_terakhir ? new Date(data.update_terakhir).toLocaleString('id-ID') : '-'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={tahun} onChange={(e) => { const v = Number(e.target.value); setTahun(v); muat(v) }} style={{ width: 'auto' }}>
              {Array.from({ length: 6 }, (_, i) => nowY - 3 + i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <button className="btn btn-ghost" type="button" onClick={() => muat()} disabled={loading}>
              <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i>
            </button>
          </div>
        </div>

        {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
        {loading && <div className="skeleton skeleton-card" style={{ height: 140 }}></div>}

        {!loading && data && (
          <>
            <div className="stat-grid">
              {kartu.map(([label, key, warna]) => {
                const t = total[key] || {}
                return (
                  <div className="card stat-card" key={key}>
                    <span className="stat-label">{label}</span>
                    <strong style={{ fontSize: '1.25rem', color: warna }}>{fmtRp(t.realisasi)}</strong>
                    <div className="muted" style={{ fontSize: '0.75rem' }}>Pagu {fmtRp(t.pagu)} · {Number(t.persen || 0)}%</div>
                    <div className="bar-track" style={{ marginTop: 6 }}>
                      <div className="bar-fill" style={{ width: `${Math.min(100, Number(t.persen || 0))}%` }}></div>
                    </div>
                  </div>
                )
              })}
            </div>

            {detail.length > 0 && (
              <div className="table-wrapper" style={{ marginTop: 'var(--s-md)' }}>
                <table className="data-table">
                  <thead>
                    <tr><th>Kode</th><th>Kategori Belanja</th><th style={{ textAlign: 'right' }}>Pagu</th><th style={{ textAlign: 'right' }}>Realisasi</th><th style={{ textAlign: 'center' }}>%</th></tr>
                  </thead>
                  <tbody>
                    {detail.map((x) => (
                      <tr key={x.kode}>
                        <td style={{ fontFamily: 'monospace' }}>{x.kode}</td>
                        <td>{x.label || '-'}</td>
                        <td style={{ textAlign: 'right' }}>{fmtRp(x.pagu)}</td>
                        <td style={{ textAlign: 'right' }}>{fmtRp(x.realisasi)}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="badge-soft">{Number(x.persen || 0)}%</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
