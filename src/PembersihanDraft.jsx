import { useEffect, useState } from 'react'
import { api } from './api.js'

export default function PembersihanDraft() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('statusPembersihanDraft')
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
      const res = await api.moduleWrite(aktif ? 'nonaktifkanPembersihanDraft' : 'aktifkanPembersihanDraft', {})
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengubah status')
      setNotice(r.message || 'Status diperbarui.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="skeleton skeleton-card"></div>

  const aktif = !!status?.active
  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h3><i className="fas fa-broom"></i> Pembersihan Draft Otomatis</h3>
      <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
        Menghapus otomatis draft dan PDF sementara yang berumur lebih dari 30 hari, agar folder Drive dan data draft tidak menumpuk.
      </p>
      {error && <div className="alert-box err">{error}</div>}
      {notice && <div className="alert-box info">{notice}</div>}
      <div className="kv"><span>Status</span><strong style={{ color: aktif ? 'var(--success)' : 'var(--text-muted)' }}>{aktif ? 'AKTIF' : 'NONAKTIF'}</strong></div>
      <button className={`btn ${aktif ? 'btn-ghost' : 'btn-primary'}`} type="button" onClick={() => ubah(aktif)} disabled={busy} style={{ marginTop: 12 }}>
        {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : aktif ? <><i className="fas fa-bell-slash"></i> Matikan Otomatis</> : <><i className="fas fa-bell"></i> Aktifkan Otomatis</>}
      </button>
    </div>
  )
}
