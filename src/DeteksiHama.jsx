import { useState } from 'react'
import { api } from './api.js'

const LABEL = {
  nama_tanaman: 'Nama Tanaman',
  hama: 'Hama / Penyakit',
  severity: 'Tingkat Keparahan',
  penanganan: 'Penanganan',
  pencegahan: 'Pencegahan',
  catatan: 'Catatan',
}

export default function DeteksiHama() {
  const [preview, setPreview] = useState('')
  const [hasil, setHasil] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pilih(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { setError('Ukuran foto maksimal 8 MB.'); return }
    if (!/^image\//.test(file.type)) { setError('File harus berupa gambar.'); return }
    setError('')
    setHasil(null)
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      setPreview(dataUrl)
      setBusy(true)
      // deteksiHama terdaftar di _API_MODULE_READ_MAP_ (bukan write map) di ApiHttp.gs.
      const res = await api.moduleRead('deteksiHama', { base64Data: dataUrl.split(',')[1], mimeType: file.type })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal menganalisis foto')
      setHasil(r.data || r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  const entri = hasil ? Object.entries(hasil).filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object') : []

  return (
    <div className="card" style={{ maxWidth: 760 }}>
      <h3><i className="fas fa-bug"></i> Deteksi Hama Tanaman</h3>
      <p className="muted" style={{ fontSize: '0.83rem' }}>
        Unggah foto tanaman yang bermasalah. AI akan menebak jenis hama/penyakit, tingkat keparahan, dan saran penanganan.
      </p>
      {error && <div className="alert-box err">{error}</div>}
      <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
        {busy ? <><i className="fas fa-spinner fa-spin"></i> Menganalisis…</> : <><i className="fas fa-camera"></i> Pilih / Ambil Foto Tanaman</>}
        <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={pilih} disabled={busy} />
      </label>

      {preview && <div style={{ marginTop: 12 }}><img src={preview} alt="Tanaman" style={{ maxWidth: '100%', maxHeight: 240, borderRadius: 10, border: '1px solid var(--border)' }} /></div>}

      {hasil && (
        <div style={{ marginTop: 14 }}>
          <h4>Hasil Analisis AI</h4>
          <div className="table-wrapper" style={{ margin: 0 }}>
            <table className="data-table">
              <thead><tr><th>Aspek</th><th>Hasil</th></tr></thead>
              <tbody>
                {entri.map(([k, v]) => (
                  <tr key={k}><td>{LABEL[k] || k.replace(/_/g, ' ')}</td><td style={{ whiteSpace: 'normal' }}>{String(v)}</td></tr>
                ))}
                {!entri.length && <tr><td colSpan={2} className="empty">AI tidak mengembalikan rincian.</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="muted" style={{ fontSize: '0.72rem', marginTop: 8 }}>
            <i className="fas fa-info-circle"></i> Hasil AI bersifat saran awal, bukan diagnosis resmi. Konsultasikan ke penyuluh pertanian untuk keputusan.
          </p>
        </div>
      )}
    </div>
  )
}
