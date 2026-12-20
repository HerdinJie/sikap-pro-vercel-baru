import { useState } from 'react'
import { api } from './api.js'
import {toastError, toastSuccess, useModalEsc } from './ui.jsx'

const JENIS = ['SK Kepala Kampung', 'Perkam', 'Perkakam', 'SK Pengangkatan', 'SK Penetapan', 'SK Lainnya']

function parseSK(teks) {
  const t = String(teks || '')
  const ambil = (mulai, akhir) => {
    const m = t.match(new RegExp(mulai, 'i'))
    if (!m) return ''
    const sisa = t.slice(m.index + m[0].length)
    if (!akhir) return sisa.replace(/^[\\s:.-]+/, '').trim()
    const j = sisa.search(new RegExp(akhir, 'i'))
    return (j === -1 ? sisa : sisa.slice(0, j)).replace(/^[\\s:.-]+/, '').trim()
  }
  const tentangM = t.match(/TENTANG\s*:?\s*\n?\s*([^\n]+)/i)
  const nomorM = t.match(/NOMOR\s*:?\s*([^\n]+)/i)
  const tahunM = t.match(/\b(20\d{2})\b/)
  return {
    tentang: tentangM ? tentangM[1].trim().replace(/^["']|["']$/g, '') : '',
    nomor: nomorM ? nomorM[1].trim() : '',
    tahun: tahunM ? tahunM[1] : String(new Date().getFullYear()),
    menimbang: ambil('Menimbang', 'Mengingat|Memperhatikan|Memutuskan'),
    mengingat: ambil('Mengingat', 'Memperhatikan|Memutuskan'),
    memperhatikan: ambil('Memperhatikan', 'Memutuskan'),
    memutuskan: ambil('Memutuskan'),
  }
}

export default function SKGenerator({ onIsiForm, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [jenis, setJenis] = useState(JENIS[0])
  const [detail, setDetail] = useState('')
  const [busy, setBusy] = useState(false)
  const [hasil, setHasil] = useState('')
  const [error, setError] = useState('')

  async function generate() {
    if (detail.trim().length < 10) {
      setError('Jelaskan kebutuhan SK minimal 10 karakter.')
      return
    }
    setBusy(true)
    setError('')
    setHasil('')
    try {
      const res = await api.moduleRead('aiSk', { jenisSK: jenis, detailInput: detail.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membuat draf SK')
      const teks = r.konten_lengkap || r.konten || r.data || ''
      if (!teks) throw new Error('AI tidak mengembalikan isi SK.')
      setHasil(String(teks))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function salin() {
    try {
      await navigator.clipboard.writeText(hasil)
      toastSuccess('Draf SK disalin.')
    } catch (_e) {
      toastError('Gagal menyalin.')
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 900 }}>
        <div className="modal-header">
          <h3><i className="fas fa-wand-magic-sparkles"></i> Generator SK dengan AI</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <div className="form-grid">
            <div className="form-field">
              <label>Jenis Dokumen</label>
              <select value={jenis} onChange={(e) => setJenis(e.target.value)}>
                {JENIS.map((j) => <option key={j}>{j}</option>)}
              </select>
            </div>
            <div className="form-field full">
              <label>Detail / Kebutuhan</label>
              <textarea rows={3} value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Contoh: SK penetapan penerima BLT Dana Desa tahun 2026, 25 penerima, dasar Perbup..." />
            </div>
          </div>
          <button className="btn btn-primary" type="button" onClick={generate} disabled={busy}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Menyusun SK…</> : <><i className="fas fa-magic"></i> Buat Draf SK</>}
          </button>

          {hasil && (
            <div style={{ marginTop: 14 }}>
              <h4>Pratinjau Draf</h4>
              <pre style={{ maxHeight: 340, overflow: 'auto', background: 'var(--bg-hover)', padding: 12, borderRadius: 8, whiteSpace: 'pre-wrap', fontSize: '0.78rem' }}>{hasil}</pre>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          {hasil && (
            <>
              <button className="btn btn-ghost" type="button" onClick={salin}><i className="fas fa-copy"></i> Salin</button>
              <button className="btn btn-primary" type="button" onClick={() => { onIsiForm(parseSK(hasil)); onClose() }}>
                <i className="fas fa-file-import"></i> Isi Form Produk Hukum
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
