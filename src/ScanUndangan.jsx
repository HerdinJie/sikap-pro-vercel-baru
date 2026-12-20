import { useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const TAMPIL = [
  ['no_surat', 'Nomor Surat'],
  ['tanggal_surat', 'Tanggal Surat'],
  ['pengirim', 'Pengirim'],
  ['maksud', 'Maksud'],
  ['tanggal_mulai_kegiatan', 'Mulai Kegiatan'],
  ['tanggal_selesai_kegiatan', 'Selesai Kegiatan'],
  ['tempat', 'Tempat'],
  ['kategori_rute', 'Kategori Rute'],
  ['kota_tujuan', 'Kota Tujuan'],
]

export default function ScanUndangan({ onIsiForm, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [nama, setNama] = useState('')
  const [hasil, setHasil] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pilih(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { setError('Ukuran file maksimal 8 MB.'); return }
    setError('')
    setHasil(null)
    setNama(file.name)
    setBusy(true)
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const res = await api.moduleRead('aiEkstrakUndangan', {
        base64Data: dataUrl.split(',')[1],
        mimeType: file.type || 'application/pdf',
        originalName: file.name,
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca surat')
      const d = r.data || r
      if (d.is_valid === false) throw new Error('Dokumen tidak dikenali sebagai surat undangan.')
      setHasil({ ...d, file_url: r.file_url || d.file_url || '' })
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  function isi() {
    if (!hasil) return
    onIsiForm({
      dasar_pelaksanaan: hasil.no_surat ? `Surat Nomor ${hasil.no_surat}${hasil.pengirim ? ' dari ' + hasil.pengirim : ''}` : '',
      maksud_perjalanan: hasil.maksud || '',
      tgl_berangkat: hasil.tanggal_mulai_kegiatan || '',
      tgl_kembali: hasil.tanggal_selesai_kegiatan || '',
      tempat_kegiatan: hasil.tempat || '',
      kategori_rute: hasil.kategori_rute || '',
      kota_tujuan: hasil.kota_tujuan || '',
      link_surat_undangan: hasil.file_url || '',
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 760 }}>
        <div className="modal-header">
          <h3><i className="fas fa-file-circle-plus"></i> Scan Surat Undangan (Perjadin)</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Membaca surat…</> : <><i className="fas fa-file-arrow-up"></i> Pilih PDF / Foto Surat</>}
            <input type="file" accept="application/pdf,image/*" style={{ display: 'none' }} onChange={pilih} disabled={busy} />
          </label>
          {nama && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>{nama}</div>}
          {hasil && (
            <>
              <h4 style={{ marginTop: 14 }}>Hasil AI (periksa dulu)</h4>
              <div className="table-wrapper" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Field</th><th>Nilai</th></tr></thead>
                  <tbody>
                    {TAMPIL.map(([k, label]) => (
                      <tr key={k}><td>{label}</td><td style={{ whiteSpace: 'normal' }}>{hasil[k] ? String(hasil[k]) : '—'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={isi} disabled={!hasil || busy}>
            <i className="fas fa-file-import"></i> Isi Form SPT
          </button>
        </div>
      </div>
    </div>
  )
}
