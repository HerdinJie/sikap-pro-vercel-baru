import { useEffect, useState } from 'react'
import { api } from './api.js'

export default function PengingatAgenda() {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('statusPengingatAgenda')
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
    setBusy('ubah')
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('setPengingatAgenda', { aktif })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengubah pengingat')
      setNotice(r.message || 'Pengingat diperbarui.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function tes() {
    setBusy('tes')
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('tesPengingatAgenda', {})
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengirim tes')
      setNotice(r.message || 'Pesan tes dikirim ke Telegram.')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  if (loading) return <div className="skeleton skeleton-card"></div>

  const aktif = !!status?.aktif
  return (
    <div className="card" style={{ maxWidth: 620 }}>
      <h3><i className="fas fa-bell"></i> Pengingat Agenda Harian</h3>
      <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
        Mengirim ringkasan agenda hari ini dan besok ke Telegram setiap pagi sekitar 07:00 WITA.
      </p>
      {error && <div className="alert-box err">{error}</div>}
      {notice && <div className="alert-box info">{notice}</div>}
      <div className="kv"><span>Status pengingat</span><strong style={{ color: aktif ? 'var(--success)' : 'var(--text-muted)' }}>{aktif ? 'AKTIF' : 'MATI'}</strong></div>
      <div className="kv"><span>Telegram siap</span><strong>{status?.telegramSiap ? 'Ya' : 'Belum diatur'}</strong></div>
      {!status?.telegramSiap && (
        <div className="alert-box err" style={{ marginTop: 10 }}>
          Token bot / Chat ID / notifikasi Telegram belum lengkap. Atur di menu Pengaturan.
        </div>
      )}
      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <button className={`btn ${aktif ? 'btn-ghost' : 'btn-primary'}`} type="button" onClick={() => ubah(!aktif)} disabled={!!busy}>
          {busy === 'ubah' ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : aktif ? <><i className="fas fa-bell-slash"></i> Matikan</> : <><i className="fas fa-bell"></i> Aktifkan</>}
        </button>
        <button className="btn btn-ghost" type="button" onClick={tes} disabled={!!busy || !status?.telegramSiap}>
          {busy === 'tes' ? <><i className="fas fa-spinner fa-spin"></i> Mengirim…</> : <><i className="fas fa-paper-plane"></i> Kirim Tes</>}
        </button>
        <button className="btn btn-ghost" type="button" onClick={muat} disabled={!!busy}><i className="fas fa-sync-alt"></i> Muat Ulang</button>
      </div>
    </div>
  )
}
