import { useEffect, useState } from 'react'
import { api } from './api.js'
import { BarCard, DoughnutCard } from './ChartsLazy.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function PembangunanLaporan() {
  const now = new Date()
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .moduleRead('pembangunan', { tahun, limit: 5000, page: 1 })
      .then((r) => {
        if (cancelled) return
        const res = r.result || {}
        const list = Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : []
        setRows(list)
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [tahun])

  const totalPagu = rows.reduce((s, x) => s + (Number(x.PAGU) || 0), 0)
  const berjalan = rows.filter((x) => /berjalan|proses/i.test(String(x.STATUS || ''))).length
  const selesai = rows.filter((x) => /selesai/i.test(String(x.STATUS || ''))).length
  const bobot = rows.reduce((s, x) => s + (Number(x.PAGU) || 0) * (Number(x.PROGRESS_PERSEN) || 0), 0)
  const progres = totalPagu > 0 ? Math.round(bobot / totalPagu) : 0
  const perKategori = {}
  const perStatus = {}
  rows.forEach((x) => {
    const k = x.KATEGORI || 'Lainnya'
    perKategori[k] = (perKategori[k] || 0) + 1
    const st = x.STATUS || 'Tanpa Status'
    perStatus[st] = (perStatus[st] || 0) + 1
  })

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group" style={{ maxWidth: 150 }}>
          <label className="filter-label">Tahun Anggaran</label>
          <select className="filter-select" value={tahun} onChange={(e) => setTahun(e.target.value)}>
            {Array.from({ length: 6 }, (_, i) => now.getFullYear() - 3 + i).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="alert-box err">{error}</div>}
      {loading ? (
        <div className="skeleton skeleton-card"></div>
      ) : (
        <>
          <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
            <div className="card stat-card"><span className="stat-label">Total Proyek</span><strong>{rows.length.toLocaleString('id-ID')}</strong></div>
            <div className="card stat-card"><span className="stat-label">Berjalan</span><strong style={{ color: 'var(--info)' }}>{berjalan.toLocaleString('id-ID')}</strong></div>
            <div className="card stat-card"><span className="stat-label">Selesai</span><strong style={{ color: 'var(--success)' }}>{selesai.toLocaleString('id-ID')}</strong></div>
            <div className="card stat-card"><span className="stat-label">Total Pagu</span><strong style={{ fontSize: '1.15rem' }}>{fmtRp(totalPagu)}</strong></div>
          </div>

          <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
            <h3 style={{ fontSize: '0.95rem' }}>Progress Keseluruhan (berbobot pagu)</h3>
            <div className="bar-track" style={{ height: 14, marginTop: 8 }}>
              <div className="bar-fill" style={{ width: progres + '%' }}></div>
            </div>
            <div className="muted" style={{ fontSize: '0.8rem', marginTop: 4, textAlign: 'right' }}>{progres}%</div>
          </div>

          <div className="chart-grid">
            <DoughnutCard title="Proyek per Kategori" data={perKategori} />
            <BarCard title="Proyek per Status" data={perStatus} />
          </div>
        </>
      )}
    </div>
  )
}
