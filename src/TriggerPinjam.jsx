import { useEffect, useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

export default function TriggerPinjam({ onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('pinjamTriggerStatus')
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal memuat status')
      setStatus(r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function ubah(aktif) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite(aktif ? 'lepasTriggerPinjam' : 'pasangTriggerPinjam', {})
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengubah trigger')
      setNotice(r.message || 'Status trigger diperbarui.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  const aktif = !!(status?.aktif ?? status?.active)

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="modal-dialog" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3><i className="fab fa-telegram"></i> Notifikasi Telegram Peminjaman Aset</h3>
          <button type="button" className="modal-close" onClick={() => onClose?.()}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          {notice && <div className="alert-box info">{notice}</div>}
          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : (
            <>
              <p className="muted" style={{ fontSize: '0.85rem' }}>
                Mengirim pengingat otomatis (Telegram) untuk peminjaman aset warga yang jatuh tempo atau terlambat.
              </p>
              <div className="kv"><span>Status trigger</span><strong style={{ color: aktif ? 'var(--success)' : 'var(--text-muted)' }}>{aktif ? 'AKTIF' : 'NONAKTIF'}</strong></div>
              <button className={`btn ${aktif ? 'btn-ghost' : 'btn-primary'}`} type="button" onClick={() => ubah(aktif)} disabled={busy} style={{ marginTop: 12 }}>
                {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : aktif ? <><i className="fas fa-bell-slash"></i> Matikan Notifikasi</> : <><i className="fas fa-bell"></i> Aktifkan Notifikasi</>}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
