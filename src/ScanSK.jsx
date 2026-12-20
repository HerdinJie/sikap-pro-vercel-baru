import { useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const LABEL = {
  nama_kelompok: 'Nama Kelompok', ketua: 'Ketua', nama_ketua: 'Nama Ketua', nik_ketua: 'NIK Ketua',
  alamat: 'Alamat', rt: 'RT', no_sk: 'Nomor SK', tanggal_sk: 'Tanggal SK', jumlah_anggota: 'Jumlah Anggota',
  nama_usaha: 'Nama Usaha', pemilik: 'Pemilik', jenis_usaha: 'Jenis Usaha',
}

export default function ScanSK({ judul, modul, create, peta, onIsiForm, onClose }) {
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
      const res = await api.moduleRead(modul, { base64Data: dataUrl.split(',')[1], mimeType: file.type || 'application/pdf' })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca dokumen')
      const d = r.data || r
      if (!d || !Object.keys(d).length) throw new Error('Tidak ada data terbaca.')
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
    Object.entries(peta || {}).forEach(([src, target]) => {
      const v = hasil[src]
      if (v !== undefined && v !== null && String(v).trim() !== '') nilai[target] = String(v)
    })
    if (!Object.keys(nilai).length) { setError('Tidak ada field yang cocok untuk diisi.'); return }
    onIsiForm(nilai)
    onClose()
  }

  const entries = hasil ? Object.entries(hasil).filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object') : []

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <h3><i className="fas fa-file-circle-plus"></i> {judul || 'Scan SK dengan AI'}</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Membaca SK…</> : <><i className="fas fa-file-arrow-up"></i> Pilih PDF / Foto SK</>}
            <input type="file" accept="application/pdf,image/*" style={{ display: 'none' }} onChange={pilih} disabled={busy} />
          </label>
          {nama && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>{nama}</div>}
          {hasil && (
            <>
              <h4 style={{ marginTop: 14 }}>Hasil AI (periksa dulu)</h4>
              <div className="table-wrapper" style={{ margin: 0, maxHeight: 260 }}>
                <table className="data-table">
                  <thead><tr><th>Field</th><th>Nilai</th></tr></thead>
                  <tbody>
                    {entries.map(([k, v]) => (
                      <tr key={k}><td>{LABEL[k] || k.replace(/_/g, ' ')}</td><td>{String(v)}</td></tr>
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
            <i className="fas fa-file-import"></i> Isi Form
          </button>
        </div>
      </div>
    </div>
  )
}
