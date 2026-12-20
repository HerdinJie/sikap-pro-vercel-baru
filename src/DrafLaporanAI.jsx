import { useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const BAGIAN = [
  ['hasil', 'Hasil Kegiatan'],
  ['masalah', 'Masalah'],
  ['solusi', 'Solusi'],
  ['saran', 'Saran'],
]

export default function DrafLaporanAI({ row, onIsiForm, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [catatan, setCatatan] = useState('')
  const [hasil, setHasil] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function buat() {
    if (catatan.trim().length < 10) {
      setError('Tulis catatan kasar minimal 10 karakter.')
      return
    }
    setBusy(true)
    setError('')
    setHasil(null)
    try {
      const sptData = {
        tujuan: row.KOTA_TUJUAN || row.TEMPAT_KEGIATAN || '',
        maksud: row.MAKSUD_PERJALANAN || '',
        tanggal: row.TGL_BERANGKAT ? String(row.TGL_BERANGKAT).slice(0, 10) : '',
        pegawai: row.PEGAWAI_JSON || '',
      }
      const res = await api.moduleRead('aiLaporanPerjadin', { sptData, catatanKasar: catatan.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal menyusun laporan')
      const d = r.data || r
      setHasil({ hasil: d.hasil || '', masalah: d.masalah || '', solusi: d.solusi || '', saran: d.saran || '' })
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  function isi() {
    if (!hasil) return
    onIsiForm(hasil)
    onClose()
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 760 }}>
        <div className="modal-header">
          <h3><i className="fas fa-robot"></i> Draf Laporan Perjalanan AI</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <div className="alert-box info" style={{ fontSize: '0.82rem' }}>
            SPT: <strong>{row.NO_SURAT || row.ID || '-'}</strong> · {row.MAKSUD_PERJALANAN || '-'}
          </div>
          <div className="form-field">
            <label>Catatan Kasar (apa yang terjadi di lapangan)</label>
            <textarea rows={4} value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Contoh: rapat di kantor camat, 3 pegawai berangkat, hasil musyawarah stunting..." />
          </div>
          <button className="btn btn-primary" type="button" onClick={buat} disabled={busy}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Menyusun…</> : <><i className="fas fa-wand-magic-sparkles"></i> Susun Draf Laporan</>}
          </button>

          {hasil && (
            <div style={{ marginTop: 14 }}>
              {BAGIAN.map(([k, label]) => (
                <div className="card" key={k} style={{ marginBottom: 10 }}>
                  <div className="stat-label">{label}</div>
                  <p style={{ whiteSpace: 'pre-wrap', margin: '4px 0 0', fontSize: '0.86rem' }}>{hasil[k] || '—'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={isi} disabled={!hasil || busy}>
            <i className="fas fa-file-import"></i> Isi Form Laporan
          </button>
        </div>
      </div>
    </div>
  )
}
