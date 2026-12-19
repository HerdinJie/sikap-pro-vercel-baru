import { useEffect, useState } from 'react'
import { api } from './api.js'
import { muatXLSX } from './xlsx.js'
import { toastError, toastSuccess } from './ui.jsx'

const BIDANG = [
  ['Kesehatan', 'kesehatan', 'fas fa-heart-pulse'],
  ['Pendidikan', 'pendidikan', 'fas fa-graduation-cap'],
  ['Pekerjaan Umum', 'pu', 'fas fa-helmet-safety'],
  ['Perumahan', 'perumahan', 'fas fa-house'],
  ['Trantibumlinmas', 'trantibum', 'fas fa-shield-halved'],
  ['Sosial', 'sosial', 'fas fa-hands-helping'],
]

const prettify = (k) => String(k).replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export default function PosyanduRingkasan() {
  const now = new Date()
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  async function muat(y = tahun) {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('posyanduDash', { tahun: Number(y) })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal memuat ringkasan')
      setData(r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat(now.getFullYear())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function ekspor6SPM() {
    setBusy('excel')
    setError('')
    try {
      const res = await api.moduleRead('data6SPM', { tahun: Number(tahun) })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengambil data')
      const d = r.data || {}
      const XLSX = await muatXLSX()
      const wb = XLSX.utils.book_new()
      let total = 0
      Object.entries(d).forEach(([k, rows]) => {
        const arr = Array.isArray(rows) ? rows : []
        total += arr.length
        const headers = arr.length ? Object.keys(arr[0]) : ['(kosong)']
        const aoa = [headers, ...arr.map((x) => headers.map((h) => x[h] ?? ''))]
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), String(k).slice(0, 28))
      })
      XLSX.writeFile(wb, `Posyandu_6SPM_${tahun}.xlsx`)
      toastSuccess(`${total} baris diekspor (6 sheet).`)
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function cetakPdf() {
    setBusy('pdf')
    setError('')
    try {
      const res = await api.moduleWrite('pdfPosyandu', { tahun: Number(tahun) })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal membuat PDF')
      if (r.url) window.open(r.url, '_blank')
      else if (r.base64) {
        const bin = atob(r.base64)
        const arr = new Uint8Array(bin.length)
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
        const u = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }))
        window.open(u, '_blank')
        setTimeout(() => URL.revokeObjectURL(u), 120000)
      }
      toastSuccess('PDF laporan dibuat.')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group" style={{ maxWidth: 150 }}>
          <label className="filter-label">Tahun</label>
          <select className="filter-select" value={tahun} onChange={(e) => { setTahun(e.target.value); muat(e.target.value) }}>
            {Array.from({ length: 6 }, (_, i) => now.getFullYear() - 3 + i).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" type="button" onClick={ekspor6SPM} disabled={!!busy}>
            {busy === 'excel' ? <><i className="fas fa-spinner fa-spin"></i> Menyiapkan…</> : <><i className="fas fa-file-excel"></i> Export Excel 6 SPM</>}
          </button>
          <button className="btn btn-ghost" type="button" onClick={cetakPdf} disabled={!!busy}>
            {busy === 'pdf' ? <><i className="fas fa-spinner fa-spin"></i> Membuat PDF…</> : <><i className="fas fa-file-pdf"></i> Cetak PDF Laporan</>}
          </button>
        </div>
      </div>

      {error && <div className="alert-box err">{error}</div>}
      {loading ? (
        <div className="skeleton skeleton-card"></div>
      ) : (
        <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
          {BIDANG.map(([label, key, ikon]) => {
            const b = data?.[key] || {}
            const isi = Object.entries(b).filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object').slice(0, 4)
            return (
              <div className="card" key={key} style={{ margin: 0 }}>
                <h3 style={{ fontSize: '0.92rem' }}><i className={ikon}></i> {label}</h3>
                {!isi.length && <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>Tidak ada data.</p>}
                {isi.map(([k, v]) => (
                  <div className="map-kv" key={k}>
                    <span>{prettify(k)}</span>
                    <strong>{typeof v === 'number' ? v.toLocaleString('id-ID') : String(v)}</strong>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
