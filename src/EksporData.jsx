import { useEffect, useState } from 'react'
import { api } from './api.js'
import { muatXLSX } from './xlsx.js'
import { toastError, toastSuccess } from './ui.jsx'

const MODUL = [
  ['penduduk', 'Data Penduduk'],
  ['mutasi', 'Buku Mutasi'],
  ['umkm', 'UMKM'],
  ['nelayan', 'Kelompok Nelayan'],
  ['kub', 'KUB'],
  ['rumah', 'Kepemilikan Rumah'],
  ['lahan', 'Kepemilikan Lahan'],
  ['tambak', 'Kepemilikan Tambak'],
  ['transportasi', 'Transportasi'],
  ['alat_tangkap', 'Alat Tangkap'],
  ['aset_desa', 'Aset Desa'],
  ['bumdes_unit', 'BUMDes Unit Usaha'],
  ['bumdes_kas', 'BUMDes Kas'],
  ['bansos', 'Bantuan Sosial'],
  ['agenda', 'Agenda Kegiatan'],
  ['pengaduan', 'Pengaduan'],
  ['surat', 'Arsip Surat'],
  ['pemerintahan_profil', 'Perangkat Kampung'],
  ['pemerintahan_bpd', 'BPD'],
  ['pemerintahan_sejarah', 'Sejarah Kampung'],
  ['potensi_sda', 'Potensi SDA'],
  ['potensi_sdm', 'Potensi SDM'],
  ['potensi_kelembagaan', 'Kelembagaan'],
  ['potensi_prasarana', 'Prasarana'],
  ['sosbud', 'Sosial Budaya'],
]

const csvEscape = (v) => {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

function unduhBlob(nama, isi, mime) {
  const blob = new Blob([isi], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nama
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export default function EksporData({ mode = 'ekspor' }) {
  const [modul, setModul] = useState('penduduk')
  const [rt, setRt] = useState('all')
  const [meta, setMeta] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (mode !== 'splp') return
    let cancelled = false
    api
      .moduleRead('splpMetadata')
      .then((r) => !cancelled && setMeta(r.result || null))
      .catch(() => {})
    return () => { cancelled = true }
  }, [mode])

  async function eksporExcel() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleRead('dataEkspor', { modul, rt })
      const r = res.result || {}
      if (r.success === false || r.error) throw new Error(r.message || r.error || 'Tidak ada data')
      const rows = r.rows || []
      if (!rows.length) throw new Error('Tidak ada data untuk diekspor.')
      const XLSX = await muatXLSX()
      const wb = XLSX.utils.book_new()
      const ws = XLSX.utils.aoa_to_sheet([r.headers || [], ...rows])
      XLSX.utils.book_append_sheet(wb, ws, String(modul).slice(0, 30))
      XLSX.writeFile(wb, `${modul}_${new Date().toISOString().slice(0, 10)}.xlsx`)
      setNotice(`${rows.length} baris diekspor ke Excel.`)
      toastSuccess('File Excel dibuat.')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function ambilSplp() {
    const res = await api.moduleRead('splpEkspor', { modul, filter: { rt } })
    const r = res.result || {}
    if (r.success === false || r.error) throw new Error(r.message || r.error || 'Tidak ada data SPLP')
    if (!r.rows || !r.rows.length) throw new Error('Tidak ada data SPLP untuk modul ini.')
    return r
  }

  async function eksporSplpExcel() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const r = await ambilSplp()
      const XLSX = await muatXLSX()
      const wb = XLSX.utils.book_new()
      const md = r.metadata || {}
      const metaRows = [
        ['METADATA EKSPOR SPLP'], [],
        ['Kode Desa', md.kode_desa], ['Kode Kecamatan', md.kode_kecamatan],
        ['Kode Kabupaten', md.kode_kabupaten], ['Kode Provinsi', md.kode_provinsi],
        ['Nama Kampung', md.nama_kampung], ['Nama Kecamatan', md.nama_kecamatan],
        ['Nama Kabupaten', md.nama_kabupaten], ['Nama Provinsi', md.nama_provinsi], [],
        ['Modul', r.modul], ['Total Baris', r.total], ['Tanggal Ekspor', md.tanggal_ekspor],
        ['Standar', md.standar], ['Versi Format', md.versi_format], ['Aplikasi', md.aplikasi],
      ]
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(metaRows), 'METADATA')
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([r.headers || [], ...(r.rows || [])]), 'DATA_UTAMA')
      const dict = [
        ['Nama Kolom', 'Tipe Data', 'Deskripsi', 'Aturan Validasi'],
        ...(r.dictionary || []).map((d) => [d.nama_kolom, d.tipe_data, d.deskripsi, d.aturan_validasi]),
      ]
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(dict), 'DICTIONARY')
      XLSX.writeFile(wb, `SPLP_${modul}_${new Date().toISOString().slice(0, 10)}.xlsx`)
      setNotice('SPLP Excel 3 sheet dibuat (METADATA, DATA_UTAMA, DICTIONARY).')
      toastSuccess('File SPLP dibuat.')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function eksporSplpCsv() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const r = await ambilSplp()
      const md = r.metadata || {}
      const lines = [
        '# SPLP Export — ' + (md.standar || ''),
        '# Kode Desa: ' + (md.kode_desa || ''),
        '# Nama Kampung: ' + (md.nama_kampung || ''),
        '# Tanggal Ekspor: ' + (md.tanggal_ekspor || ''),
        '# Total Baris: ' + (r.total || 0),
        '',
        (r.headers || []).map(csvEscape).join(','),
      ]
      ;(r.rows || []).forEach((row) => lines.push((row || []).map(csvEscape).join(',')))
      unduhBlob(`SPLP_${modul}_${new Date().toISOString().slice(0, 10)}.csv`, '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8;')
      setNotice('CSV flat dibuat.')
      toastSuccess('File CSV dibuat.')
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card">
      <h3>
        <i className={`fas ${mode === 'splp' ? 'fa-share-nodes' : 'fa-file-export'}`}></i>{' '}
        {mode === 'splp' ? 'Ekspor SPLP — Satu Data Indonesia' : 'Ekspor Data'}
      </h3>
      <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
        {mode === 'splp'
          ? 'Format sesuai Permendesa 13/2025 & Perpres 39/2019. Excel berisi 3 sheet: METADATA, DATA_UTAMA, DICTIONARY. CSV flat untuk unggah ke portal.'
          : 'Pilih modul dan RT, lalu unduh sebagai Excel. Data diambil langsung dari spreadsheet.'}
      </p>

      {mode === 'splp' && meta && (
        <div className="card" style={{ background: 'var(--bg-hover)', marginBottom: 12 }}>
          <div className="kv"><span>Kode Desa</span><strong>{meta.kode_desa || '(belum diisi di Pengaturan)'}</strong></div>
          <div className="kv"><span>Kampung</span><strong>{meta.nama_kampung || '-'}</strong></div>
          <div className="kv"><span>Kecamatan / Kabupaten</span><strong>{[meta.nama_kecamatan, meta.nama_kabupaten].filter(Boolean).join(' / ') || '-'}</strong></div>
          {!meta.kode_desa_valid && <p className="err" style={{ fontSize: '0.78rem', marginTop: 6 }}>Kode Desa belum valid (10 digit). Isi di menu Pengaturan.</p>}
        </div>
      )}

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      <div className="form-grid">
        <div className="form-field">
          <label>Modul</label>
          <select value={modul} onChange={(e) => setModul(e.target.value)}>
            {MODUL.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label>Filter RT</label>
          <select value={rt} onChange={(e) => setRt(e.target.value)}>
            <option value="all">Semua RT</option>
            <option value="001">RT 001</option>
            <option value="002">RT 002</option>
            <option value="003">RT 003</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
        {mode === 'splp' ? (
          <>
            <button className="btn btn-primary" type="button" onClick={eksporSplpExcel} disabled={busy}>
              {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-file-excel"></i> Excel 3 Sheet</>}
            </button>
            <button className="btn btn-ghost" type="button" onClick={eksporSplpCsv} disabled={busy}>
              <i className="fas fa-file-csv"></i> CSV Flat
            </button>
          </>
        ) : (
          <button className="btn btn-primary" type="button" onClick={eksporExcel} disabled={busy}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-file-excel"></i> Unduh Excel</>}
          </button>
        )}
      </div>
    </div>
  )
}
