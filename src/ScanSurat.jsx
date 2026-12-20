import { useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const FIELD = [
  ['no_surat', 'Nomor Surat'],
  ['tanggal_surat', 'Tanggal Surat'],
  ['asal_tujuan', 'Asal / Tujuan'],
  ['perihal', 'Perihal'],
  ['sifat', 'Sifat'],
  ['lampiran_url', 'Lampiran'],
]

export default function ScanSurat({ onIsiForm, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [data, setData] = useState(null)
  const [nama, setNama] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pilih(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { setError('Ukuran file maksimal 8 MB.'); return }
    if (!/^image\//.test(file.type) && file.type !== 'application/pdf') { setError('File harus gambar atau PDF.'); return }
    setError('')
    setData(null)
    setNama(file.name)
    setBusy(true)
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const res = await api.moduleWrite('scanSuratAI', {
        base64Data: dataUrl.split(',')[1],
        mimeType: file.type || 'image/jpeg',
        originalName: file.name,
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca surat')
      setData(r.data || r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  function isiForm() {
    if (!data) return
    onIsiForm({
      jenis: 'Masuk',
      no_surat: data.no_surat || '',
      tanggal_surat: data.tanggal_surat || '',
      asal_tujuan: data.asal_tujuan || '',
      perihal: data.perihal || '',
      sifat: data.sifat || 'Biasa',
      lampiran_url: data.lampiran_url || '',
    })
    onClose()
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h3><i className="fas fa-file-circle-plus"></i> Scan Surat Masuk dengan AI</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Membaca surat…</> : <><i className="fas fa-camera"></i> Pilih / Ambil Foto Surat</>}
            <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={pilih} disabled={busy} />
          </label>
          {nama && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>{nama}</div>}

          {data && (
            <>
              <h4 style={{ marginTop: 14 }}>Hasil AI (periksa dulu)</h4>
              <div className="table-wrapper" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Field</th><th>Nilai</th></tr></thead>
                  <tbody>
                    {FIELD.map(([k, label]) => (
                      <tr key={k}><td>{label}</td><td>{data[k] ? String(data[k]) : '—'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={isiForm} disabled={!data || busy}>
            <i className="fas fa-file-import"></i> Isi Form Surat
          </button>
        </div>
      </div>
    </div>
  )
}
