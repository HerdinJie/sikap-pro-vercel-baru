import { useEffect, useState } from 'react'
import { api } from './api.js'
import { BarCard, DoughnutCard } from './ChartsLazy.jsx'

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function BansosLaporan() {
  const now = new Date()
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .moduleRead('bansosStat', { tahun: Number(tahun) })
      .then((r) => {
        if (cancelled) return
        const res = r.result || null
        if (res && res.success === false) setError(res.message || 'Gagal memuat statistik')
        setData(res)
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [tahun])

  const keObjek = (arr) => Object.fromEntries((Array.isArray(arr) ? arr : []).map((v, i) => [BULAN[i] || String(i + 1), v]))
  const d = data || {}

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group" style={{ maxWidth: 150 }}>
          <label className="filter-label">Tahun</label>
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
            <div className="card stat-card"><span className="stat-label">Total Penerima</span><strong>{Number(d.total || 0).toLocaleString('id-ID')}</strong></div>
            <div className="card stat-card"><span className="stat-label">Total Nominal</span><strong style={{ fontSize: '1.2rem' }}>{fmtRp(d.nominal)}</strong></div>
            <div className="card stat-card"><span className="stat-label">Tersalurkan</span><strong style={{ color: 'var(--success)' }}>{Number(d.tersalurkan || 0).toLocaleString('id-ID')}</strong></div>
            <div className="card stat-card"><span className="stat-label">Belum Tersalurkan</span><strong style={{ color: 'var(--warning)' }}>{Number(d.belum || 0).toLocaleString('id-ID')}</strong></div>
          </div>
          <div className="chart-grid">
            <DoughnutCard title="Per Jenis Bantuan" data={d.jenis} />
            <DoughnutCard title="Per Status" data={d.status} />
            <BarCard title="Jumlah per Bulan" data={keObjek(d.bulan)} />
            <BarCard title="Nominal per Bulan" data={keObjek(d.nominal_bulan)} />
          </div>
        </>
      )}
    </div>
  )
}
