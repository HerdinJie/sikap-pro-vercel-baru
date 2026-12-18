import { useState } from 'react'
import { api } from './api.js'
import { muatXLSX } from './xlsx.js'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

export default function ImportPenduduk() {
  const [rows, setRows] = useState(null)
  const [nama, setNama] = useState('')
  const [busy, setBusy] = useState(false)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')
  const [tplBusy, setTplBusy] = useState(false)

  async function pilih(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    setError('')
    setHasil(null)
    setRows(null)
    try {
      const XLSX = await muatXLSX()
      const buf = await file.arrayBuffer()
      const wb = XLSX.read(buf, { type: 'array' })
      const sh = wb.Sheets[wb.SheetNames[0]]
      const json = XLSX.utils.sheet_to_json(sh, { defval: '' })
      if (!json.length) throw new Error('File kosong atau format tidak dikenali.')
      setRows(json)
      setNama(file.name)
    } catch (e) {
      setError(e.message || String(e))
    }
  }

  async function impor() {
    if (!rows?.length) return
    const ok = await confirmDialog({
      title: 'Impor Penduduk',
      message: `Impor ${rows.length} baris ke data penduduk?`,
      detail: 'NIK yang sudah ada akan dilewati. Periksa file sebelum melanjutkan.',
      type: 'warning',
      confirmText: 'Ya, Impor',
    })
    if (!ok) return
    setBusy(true)
    setError('')
    try {
      const res = await api.moduleWrite('importPenduduk', { rows })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Impor gagal')
      setHasil(r)
      toastSuccess(r.message || 'Impor selesai.')
      setRows(null)
      setNama('')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function unduhTemplate() {
    setTplBusy(true)
    setError('')
    try {
      const res = await api.moduleWrite('templateImporPenduduk', {})
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal membuat template')
      if (r.url) window.open(r.url, '_blank')
      else toastSuccess('Template dibuat di Drive.')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setTplBusy(false)
    }
  }

  const headers = rows?.[0] ? Object.keys(rows[0]) : []

  return (
    <div className="card" style={{ maxWidth: 900 }}>
      <h3><i className="fas fa-file-import"></i> Impor Penduduk (Excel/CSV)</h3>
      <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
        Unggah file sesuai template: baris pertama berisi header kolom (NIK, Nama Lengkap/Panggilan, dst).
        NIK yang sudah terdaftar akan dilewati, bukan ditimpa.
      </p>
      {error && <div className="alert-box err">{error}</div>}
      {hasil && (
        <div className="alert-box info">
          <strong>{hasil.message}</strong>
          {Array.isArray(hasil.errors) && hasil.errors.length > 0 && (
            <ul style={{ margin: '6px 0 0 16px', padding: 0, fontSize: '0.8rem' }}>
              {hasil.errors.slice(0, 10).map((x, i) => <li key={i}>{String(x)}</li>)}
            </ul>
          )}
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
          <i className="fas fa-upload"></i> Pilih File Excel/CSV
          <input type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={pilih} disabled={busy} />
        </label>
        <button className="btn btn-ghost" type="button" onClick={unduhTemplate} disabled={tplBusy}>
          {tplBusy ? <><i className="fas fa-spinner fa-spin"></i> Menyiapkan…</> : <><i className="fas fa-download"></i> Unduh Template</>}
        </button>
      </div>

      {rows && (
        <div style={{ marginTop: 14 }}>
          <div className="kv"><span>File</span><strong>{nama}</strong></div>
          <div className="kv"><span>Baris terbaca</span><strong>{rows.length}</strong></div>
          <div className="table-wrapper" style={{ marginTop: 10 }}>
            <table className="data-table">
              <thead><tr>{headers.slice(0, 6).map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, 5).map((r, i) => (
                  <tr key={i}>{headers.slice(0, 6).map((h) => <td key={h}>{String(r[h] ?? '').slice(0, 32)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <button className="btn btn-primary" type="button" onClick={impor} disabled={busy} style={{ marginTop: 12 }}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Mengimpor…</> : <><i className="fas fa-check"></i> Impor {rows.length} Baris</>}
          </button>
        </div>
      )}
    </div>
  )
}
