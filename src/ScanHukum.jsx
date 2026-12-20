import { useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const TAMPIL = [
  ['jenis', 'Jenis'],
  ['nomor', 'Nomor'],
  ['tahun', 'Tahun'],
  ['tentang', 'Tentang'],
  ['tanggal_ditetapkan', 'Tanggal Ditetapkan'],
  ['dasar_hukum', 'Dasar Hukum'],
  ['ringkasan', 'Ringkasan'],
]

const ISI_FORM = ['jenis', 'nomor', 'tahun', 'tentang', 'tanggal_ditetapkan', 'dasar_hukum', 'ringkasan', 'menimbang', 'mengingat', 'memperhatikan', 'memutuskan']

export default function ScanHukum({ onIsiForm, onClose }) {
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
      const res = await api.moduleRead('aiEkstrakHukum', { base64Data: dataUrl.split(',')[1], mimeType: file.type || 'application/pdf' })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca dokumen')
      const d = r.data || r
      if (d.is_valid === false) throw new Error('Dokumen tidak dikenali sebagai produk hukum.')
      setHasil(d)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  function isi() {
    if (!hasil) return
    const nilai = {}
    ISI_FORM.forEach((k) => { if (hasil[k]) nilai[k] = Array.isArray(hasil[k]) ? hasil[k].join('\n') : String(hasil[k]) })
    onIsiForm(nilai)
    onClose()
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 760 }}>
        <div className="modal-header">
          <h3><i className="fas fa-file-import"></i> Scan Dokumen Produk Hukum</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Membaca dokumen…</> : <><i className="fas fa-file-arrow-up"></i> Pilih PDF / Foto Dokumen</>}
            <input type="file" accept="application/pdf,image/*" style={{ display: 'none' }} onChange={pilih} disabled={busy} />
          </label>
          {nama && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>{nama}</div>}

          {hasil && (
            <>
              <h4 style={{ marginTop: 14 }}>Hasil AI (periksa dulu)</h4>
              <div className="table-wrapper" style={{ margin: 0, maxHeight: 300 }}>
                <table className="data-table">
                  <thead><tr><th>Field</th><th>Nilai</th></tr></thead>
                  <tbody>
                    {TAMPIL.map(([k, label]) => (
                      <tr key={k}><td>{label}</td><td style={{ whiteSpace: 'normal' }}>{hasil[k] ? String(Array.isArray(hasil[k]) ? hasil[k].join('; ') : hasil[k]) : '—'}</td></tr>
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
            <i className="fas fa-file-import"></i> Isi Form Produk Hukum
          </button>
        </div>
      </div>
    </div>
  )
}
