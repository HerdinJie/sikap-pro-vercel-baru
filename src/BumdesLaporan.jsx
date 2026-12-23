import { useEffect, useState } from 'react'
import { api } from './api.js'
import { BarGanda } from './ChartsLazy.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']

export default function BumdesLaporan() {
  const now = new Date()
  const [dash, setDash] = useState(null)
  const [units, setUnits] = useState([])
  const [unitId, setUnitId] = useState('')
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [lap, setLap] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadingLap, setLoadingLap] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([api.moduleRead('bumdesDash'), api.moduleRead('bumdesUnit', { limit: 999 })]).then(([d, u]) => {
      if (cancelled) return
      if (d.status === 'fulfilled') setDash(d.value.result || {})
      if (u.status === 'fulfilled') {
        const r = u.value.result
        const list = Array.isArray(r) ? r : r?.data || []
        setUnits(list)
        if (list[0]) setUnitId(String(list[0].ID))
      }
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!unitId) return
    let cancelled = false
    setLoadingLap(true)
    setError('')
    api
      .moduleRead('bumdesLaporanUnit', { unitId, tahun: Number(tahun) })
      .then((r) => { if (!cancelled) setLap(r.result || null) })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoadingLap(false))
    return () => { cancelled = true }
  }, [unitId, tahun])

  if (loading) return <div className="skeleton skeleton-card"></div>

  const d = dash || {}
  const perUnit = Array.isArray(d.per_unit) ? d.per_unit : []
  const bulan = Array.isArray(lap?.bulan) ? lap.bulan : []
  const labels = bulan.map((x, i) => x.nama || BULAN[i])
  const kartu = [
    ['Total Unit', d.total_unit, 'fas fa-store'],
    ['Unit Aktif', d.unit_aktif, 'fas fa-circle-check'],
    ['Total Kas', d.total_kas_all, 'fas fa-wallet', true],
    ['Total Masuk', d.total_masuk_all, 'fas fa-arrow-down', true],
    ['Total Keluar', d.total_keluar_all, 'fas fa-arrow-up', true],
  ]

  return (
    <div>
      {error && <div className="alert-box err">{error}</div>}

      <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
        {kartu.map(([label, v, ikon, uang]) => (
          <div className="card stat-card" key={label}>
            <span className="stat-label">{label}</span>
            <strong style={{ fontSize: uang ? '1.15rem' : undefined }}>{uang ? fmtRp(v) : Number(v || 0).toLocaleString('id-ID')}</strong>
            <span className="stat-icon"><i className={ikon}></i></span>
          </div>
        ))}
      </div>

      {perUnit.length > 0 && (
        <div className="table-wrapper" style={{ marginBottom: 'var(--s-md)' }}>
          <table className="data-table">
            <thead><tr><th>Unit</th><th>Kategori</th><th>Status</th><th style={{ textAlign: 'right' }}>Modal Awal</th><th style={{ textAlign: 'right' }}>Masuk</th><th style={{ textAlign: 'right' }}>Keluar</th><th style={{ textAlign: 'right' }}>Saldo</th></tr></thead>
            <tbody>
              {perUnit.map((u, i) => (
                <tr key={i}>
                  <td><strong>{u.nama}</strong></td>
                  <td>{u.kategori || '-'}</td>
                  <td><span className={`badge-soft ${/aktif/i.test(String(u.status)) ? 'green' : ''}`}>{u.status || '-'}</span></td>
                  <td style={{ textAlign: 'right' }}>{fmtRp(u.modal_awal)}</td>
                  <td style={{ textAlign: 'right', color: 'var(--success)' }}>{fmtRp(u.masuk)}</td>
                  <td style={{ textAlign: 'right', color: 'var(--danger)' }}>{fmtRp(u.keluar)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRp(u.saldo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="filter-bar">
        <div className="filter-group grow">
          <label className="filter-label">Unit Usaha</label>
          <select className="filter-select" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            {!units.length && <option value="">Belum ada unit</option>}
            {units.map((u) => <option key={u.ID} value={u.ID}>{u.NAMA_UNIT}</option>)}
          </select>
        </div>
        <div className="filter-group" style={{ maxWidth: 140 }}>
          <label className="filter-label">Tahun</label>
          <select className="filter-select" value={tahun} onChange={(e) => setTahun(e.target.value)}>
            {Array.from({ length: 6 }, (_, i) => now.getFullYear() - 3 + i).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {loadingLap ? (
        <div className="skeleton skeleton-card"></div>
      ) : lap ? (
        <>
          <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
            <div className="card stat-card"><span className="stat-label">Saldo Awal</span><strong style={{ fontSize: '1.05rem' }}>{fmtRp(lap.saldo_awal)}</strong></div>
            <div className="card stat-card"><span className="stat-label">Total Masuk</span><strong style={{ fontSize: '1.05rem', color: 'var(--success)' }}>{fmtRp(lap.total_masuk)}</strong></div>
            <div className="card stat-card"><span className="stat-label">Total Keluar</span><strong style={{ fontSize: '1.05rem', color: 'var(--danger)' }}>{fmtRp(lap.total_keluar)}</strong></div>
            <div className="card stat-card"><span className="stat-label">Saldo Akhir</span><strong style={{ fontSize: '1.05rem' }}>{fmtRp(lap.saldo_akhir)}</strong></div>
          </div>

          <BarGanda
            title="Kas Masuk vs Keluar 12 Bulan"
            labels={labels}
            series={[
              { label: 'Masuk', data: bulan.map((x) => Number(x.masuk) || 0), color: '#059669' },
              { label: 'Keluar', data: bulan.map((x) => Number(x.keluar) || 0), color: '#DC2626' },
            ]}
          />

          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr><th>Bulan</th><th style={{ textAlign: 'right' }}>Masuk</th><th style={{ textAlign: 'right' }}>Keluar</th><th style={{ textAlign: 'right' }}>Saldo</th></tr></thead>
              <tbody>
                {!bulan.length && <tr><td colSpan={4} className="empty">Belum ada transaksi pada tahun ini.</td></tr>}
                {bulan.map((x, i) => (
                  <tr key={i}>
                    <td>{x.nama || BULAN[i]}</td>
                    <td style={{ textAlign: 'right', color: 'var(--success)' }}>{fmtRp(x.masuk)}</td>
                    <td style={{ textAlign: 'right', color: 'var(--danger)' }}>{fmtRp(x.keluar)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRp(x.saldo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="empty-state"><i className="fas fa-chart-pie"></i><span className="state-title">Pilih unit untuk melihat laporan.</span></div>
      )}
    </div>
  )
}
