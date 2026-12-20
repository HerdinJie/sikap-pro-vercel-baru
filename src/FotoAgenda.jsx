import { useState } from 'react'
import { api } from './api.js'
import {toastError, toastSuccess, confirmDialog, useModalEsc } from './ui.jsx'

const fotoUrl = (id, w) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w || 400}`
const daftarFoto = (v) =>
  String(v || '')
    .split(',')
    .map((x) => x.trim())
    .filter((x) => /^[A-Za-z0-9_-]{10,}$/.test(x))

export default function FotoAgenda({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [fotos, setFotos] = useState(() => daftarFoto(row.FOTO_DOKUMENTASI))
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [besar, setBesar] = useState(null)

  async function unggah(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 6 * 1024 * 1024) { setError('Ukuran foto maksimal 6 MB.'); return }
    setBusy('unggah')
    setError('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const res = await api.moduleWrite('uploadFotoAgenda', {
        id: row.ID,
        base64Data: dataUrl.split(',')[1],
        mimeType: file.type || 'image/jpeg',
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengunggah foto')
      const baru = daftarFoto(r.foto_dokumentasi || r.FOTO_DOKUMENTASI)
      if (baru.length) setFotos(baru)
      else {
        const idBaru = r.fileId || r.id
        if (idBaru) setFotos((f) => [...f, String(idBaru)])
      }
      toastSuccess('Foto diunggah.')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function hapus(fileId) {
    if (!(await confirmDialog({ title: 'Hapus Foto', message: 'Hapus foto ini?', type: 'danger', confirmText: 'Ya, Hapus' }))) return
    setBusy(fileId)
    setError('')
    try {
      const res = await api.moduleWrite('hapusFotoAgenda', { id: row.ID, fileId })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus foto')
      setFotos((f) => f.filter((x) => x !== fileId))
      toastSuccess('Foto dihapus.')
    } catch (e) {
      toastError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 760 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>Foto Dokumentasi</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{row.JUDUL_KEGIATAN}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
            <span className="muted" style={{ fontSize: '0.82rem' }}>{fotos.length} foto · maksimal 12</span>
            <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
              {busy === 'unggah' ? <><i className="fas fa-spinner fa-spin"></i> Mengunggah…</> : <><i className="fas fa-camera"></i> Unggah Foto</>}
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={unggah} disabled={!!busy} />
            </label>
          </div>
          {!fotos.length && <p className="muted">Belum ada foto untuk kegiatan ini.</p>}
          <div className="foto-grid">
            {fotos.map((id) => (
              <div className="foto-item" key={id}>
                <img src={fotoUrl(id, 300)} alt="Foto agenda" loading="lazy" onClick={() => setBesar(fotoUrl(id, 1400))} />
                <button type="button" className="foto-del" title="Hapus foto" disabled={!!busy} onClick={() => hapus(id)}>
                  <i className={busy === id ? 'fas fa-spinner fa-spin' : 'fas fa-times'}></i>
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
        </div>
      </div>

      {besar && (
        <div className="modal-overlay" style={{ zIndex: 3500 }} onMouseDown={(e) => e.target === e.currentTarget && setBesar(null)}>
          <img src={besar} alt="Foto" style={{ maxWidth: '92vw', maxHeight: '88vh', borderRadius: 8 }} />
          <button type="button" className="btn btn-ghost" style={{ position: 'absolute', top: 18, right: 18, color: '#fff' }} onClick={() => setBesar(null)}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
    </div>
  )
}
