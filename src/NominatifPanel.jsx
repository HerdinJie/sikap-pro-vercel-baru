import { useState } from 'react'
import { api } from './api.js'
import { toastError, toastSuccess } from './ui.jsx'

const JENIS = [
  { id: 'siltap', label: 'Siltap & Perangkat', generate: 'nominatifGenerateSiltap', simpan: 'saveNominatifSiltapW', final: 'nominatifSiltap', kunci: 'dataArray' },
  { id: 'bpd', label: 'Tunjangan BPD', generate: 'nominatifGenerateBpd', simpan: 'saveNominatifBpdW', final: 'nominatifBpd', kunci: 'data' },
  { id: 'rt', label: 'Insentif RT', generate: 'nominatifGenerateRt', simpan: 'saveNominatifRtW', final: 'nominatifRt', kunci: 'data' },
]

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

function barisDari(res) {
  const r = res?.result
  if (Array.isArray(r)) return r
  if (Array.isArray(r?.data)) return r.data
  if (r && r.success === false) throw new Error(r.message || 'Gagal memuat data')
  return []
}

export default function NominatifPanel() {
  const now = new Date()
  const [jenis, setJenis] = useState('siltap')
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [bulan, setBulan] = useState(String(now.getMonth() + 1))
  const [data, setData] = useState([])
  const [sumber, setSumber] = useState('')
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const cfg = JENIS.find((j) => j.id === jenis) || JENIS[0]

  async function muat(jenisSumber) {
    setLoading(jenisSumber)
    setError('')
    setNotice('')
    try {
      const mod = jenisSumber === 'generate' ? cfg.generate : cfg.final
      const res = await api.moduleRead(mod, { tahun, bulan })
      const rows = barisDari(res)
      setData(rows)
      setSumber(jenisSumber)
      setNotice(
        rows.length
          ? `${rows.length} baris ${jenisSumber === 'generate' ? 'hasil generate' : 'tersimpan'} dimuat.`
          : 'Tidak ada data untuk periode ini.',
      )
    } catch (e) {
      setError(e.message || String(e))
      setData([])
    } finally {
      setLoading('')
    }
  }

  async function simpan() {
    if (!data.length || sumber !== 'generate') {
      setError('Generate kalkulasi dulu sebelum menyimpan.')
      return
    }
    setLoading('simpan')
    setError('')
    setNotice('')
    try {
      const payload = { tahun: Number(tahun), bulan: Number(bulan), [cfg.kunci]: data }
      const res = await api.moduleWrite(cfg.simpan, payload)
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan nominatif')
      toastSuccess(r.message || 'Nominatif tersimpan.')
      setNotice(r.message || 'Nominatif tersimpan.')
      await muat('final')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setLoading('')
    }
  }

  const kolom = data.length
    ? Object.keys(data[0]).filter((k) => !['DIBUAT_OLEH', 'WAKTU_ENTRI'].includes(k)).slice(0, 7)
    : []
  const totalKey = data.length ? Object.keys(data[0]).find((k) => /NETTO|TUNJANGAN|INSENTIF/i.test(k)) : null
  const total = totalKey ? data.reduce((x, r) => x + (Number(String(r[totalKey]).replace(/[^0-9.-]/g, '')) || 0), 0) : 0

  return (
    <div>
      <div className="sub-tabs" style={{ marginBottom: 10 }}>
        {JENIS.map((j) => (
          <button
            key={j.id}
            type="button"
            className={`sub-tab ${jenis === j.id ? 'active' : ''}`}
            onClick={() => { setJenis(j.id); setData([]); setSumber(''); setError(''); setNotice('') }}
          >
            <i className={`fas ${j.id === 'siltap' ? 'fa-users' : j.id === 'bpd' ? 'fa-landmark' : 'fa-house'}`}></i> {j.label}
          </button>
        ))}
      </div>

      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Tahun</label>
          <select className="filter-select" value={tahun} onChange={(e) => setTahun(e.target.value)}>
            {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Bulan</label>
          <select className="filter-select" value={bulan} onChange={(e) => setBulan(e.target.value)}>
            {['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].map((b, i) => (
              <option key={b} value={i + 1}>{b}</option>
            ))}
          </select>
        </div>
        <div className="filter-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" type="button" onClick={() => muat('final')} disabled={!!loading}>
            {loading === 'final' ? <><i className="fas fa-spinner fa-spin"></i> Memuat…</> : <><i className="fas fa-database"></i> Data Tersimpan</>}
          </button>
          <button className="btn btn-primary" type="button" onClick={() => muat('generate')} disabled={!!loading}>
            {loading === 'generate' ? <><i className="fas fa-spinner fa-spin"></i> Menghitung…</> : <><i className="fas fa-calculator"></i> Generate Kalkulasi</>}
          </button>
        </div>
      </div>

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      {!data.length ? (
        <div className="empty-state">
          <i className="fas fa-users-rectangle"></i>
          <span className="state-title">Pilih periode lalu klik Generate atau Data Tersimpan.</span>
        </div>
      ) : (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead><tr>{kolom.map((k) => <th key={k}>{k.replace(/_/g, ' ')}</th>)}</tr></thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={i}>{kolom.map((k) => <td key={k}>{/NOMINAL|BRUTO|NETTO|POTONGAN|TUNJANGAN|INSENTIF/i.test(k) && !isNaN(Number(String(r[k]).replace(/[^0-9.-]/g, ''))) ? fmtRp(String(r[k]).replace(/[^0-9.-]/g, '')) : (r[k] === '' || r[k] == null ? '—' : String(r[k]))}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
            <div className="muted" style={{ fontSize: '0.82rem' }}>
              {data.length} baris · Sumber: {sumber === 'generate' ? 'hasil generate (belum tersimpan)' : 'tersimpan'}
              {totalKey ? ` · Total ${totalKey.replace(/_/g, ' ')}: ${fmtRp(total)}` : ''}
            </div>
            <button className="btn btn-primary" type="button" onClick={simpan} disabled={sumber !== 'generate' || !!loading}>
              {loading === 'simpan' ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Nominatif</>}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
