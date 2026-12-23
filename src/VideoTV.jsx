import { useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog } from './ui.jsx'

const fmtSize = (n) => {
  const x = Number(n) || 0
  if (x > 1024 * 1024) return (x / 1024 / 1024).toFixed(1) + ' MB'
  if (x > 1024) return (x / 1024).toFixed(0) + ' KB'
  return x + ' B'
}

export default function VideoTV() {
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [aksesDitolak, setAksesDitolak] = useState(false)
  const [notice, setNotice] = useState('')
  const [link, setLink] = useState('')
  const [info, setInfo] = useState(null)

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('tvVideoList')
      const r = res.result || {}
      if (r.success === false && /tidak punya akses/i.test(String(r.message || ''))) {
        setAksesDitolak(true)
        setError('')
        setList([])
        setLoading(false)
        return
      }
      setAksesDitolak(false)
      if (r.success === false) throw new Error(r.message || 'Gagal memuat daftar video')
      setList(Array.isArray(r) ? r : r.data || [])
    } catch (e) {
      setError(e.message || String(e))
      setList([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  async function periksaLink() {
    if (!link.trim()) { setError('Masukkan link video dulu.'); return }
    setBusy('info')
    setError('')
    setNotice('')
    setInfo(null)
    try {
      const res = await api.moduleWrite('tvVideoInfo', { link: link.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Link tidak dikenali')
      setInfo(r.info || r.data || r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function simpan() {
    if (!info) { await periksaLink(); return }
    setBusy('simpan')
    setError('')
    setNotice('')
    try {
      const data = { link: link.trim(), ...(info || {}), aktif: true }
      const res = await api.moduleWrite('tvVideoSimpan', { data })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan video')
      setNotice(r.message || 'Video tersimpan.')
      setLink('')
      setInfo(null)
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function toggle(row) {
    setBusy('t' + row.ID)
    setError('')
    try {
      const aktif = !(row.AKTIF === true || String(row.AKTIF).toUpperCase() === 'TRUE' || String(row.AKTIF) === 'Ya')
      const res = await api.moduleWrite('tvVideoAktif', { id: row.ID, aktif })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengubah status')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function hapus(row) {
    if (!(await confirmDialog({ title: 'Hapus Video', message: `Hapus video "${row.JUDUL || row.ID}"?`, type: 'danger', confirmText: 'Ya, Hapus' }))) return
    setBusy('h' + row.ID)
    setError('')
    try {
      const res = await api.moduleWrite('tvVideoHapus', { id: row.ID })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  const aktifDari = (v) => v === true || String(v).toUpperCase() === 'TRUE' || String(v) === 'Ya'

  return (
    <div>
      {error && <div className="alert-box err">{error}</div>}
      {notice && <div className="alert-box info">{notice}</div>}

      {aksesDitolak ? (
        <div className="card empty-state">
          <i className="fas fa-lock" style={{ fontSize: '1.6rem', marginBottom: 8 }}></i>
          <div>Pengelolaan Video TV hanya dapat diakses oleh Sekdes atau Admin.</div>
        </div>
      ) : (
      <>
      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fas fa-video"></i> Tambah Video TV</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>Tempel link video (Google Drive/YouTube yang sudah publik/diizinkan). Sistem memeriksa link sebelum menyimpan.</p>
        <div className="form-grid">
          <div className="form-field full">
            <label>Link Video</label>
            <input value={link} onChange={(e) => { setLink(e.target.value); setInfo(null) }} placeholder="https://drive.google.com/file/d/…" />
          </div>
        </div>
        {info && (
          <div className="alert-box info" style={{ marginTop: 10 }}>
            <div className="kv"><span>Judul</span><strong>{info.judul || info.nama || '-'}</strong></div>
            <div className="kv"><span>Tipe</span><strong>{info.mime || info.mimeType || '-'}</strong></div>
            <div className="kv"><span>Ukuran</span><strong>{fmtSize(info.ukuran || info.size)}</strong></div>
          </div>
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" type="button" onClick={periksaLink} disabled={!!busy}>
            {busy === 'info' ? <><i className="fas fa-spinner fa-spin"></i> Memeriksa…</> : <><i className="fas fa-magnifying-glass"></i> Periksa Link</>}
          </button>
          <button className="btn btn-primary" type="button" onClick={simpan} disabled={!!busy}>
            {busy === 'simpan' ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Video</>}
          </button>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}><i className="fas fa-list"></i> Daftar Video</h3>
          <button className="btn btn-ghost" type="button" aria-label="Muat ulang daftar video" title="Muat ulang daftar video" onClick={muat} disabled={loading}><i className="fas fa-sync-alt"></i></button>
        </div>
        {loading ? (
          <div className="skeleton skeleton-card"></div>
        ) : (
          <div className="table-wrapper" style={{ margin: 0 }}>
            <table className="data-table">
              <thead><tr><th>Judul</th><th>Tipe</th><th style={{ textAlign: 'right' }}>Ukuran</th><th>Status</th><th>Aksi</th></tr></thead>
              <tbody>
                {!list.length && <tr><td colSpan={5} className="empty">Belum ada video.</td></tr>}
                {list.map((row) => {
                  const aktif = aktifDari(row.AKTIF)
                  return (
                    <tr key={row.ID}>
                      <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{row.JUDUL || row.NAMA || '-'}</td>
                      <td>{row.MIME || row.TIPE || '-'}</td>
                      <td style={{ textAlign: 'right' }}>{fmtSize(row.UKURAN || row.SIZE)}</td>
                      <td><span className={`badge-soft ${aktif ? 'green' : ''}`}>{aktif ? 'Aktif' : 'Nonaktif'}</span></td>
                      <td className="row-actions">
                        <button className="btn btn-ghost btn-icon-only" type="button" title={aktif ? 'Nonaktifkan' : 'Aktifkan'} disabled={!!busy} onClick={() => toggle(row)}>
                          <i className={busy === 't' + row.ID ? 'fas fa-spinner fa-spin' : aktif ? 'fas fa-toggle-on' : 'fas fa-toggle-off'}></i>
                        </button>
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus" disabled={!!busy} onClick={() => hapus(row)}>
                          <i className={busy === 'h' + row.ID ? 'fas fa-spinner fa-spin' : 'fas fa-trash'} style={{ color: 'var(--danger)' }}></i>
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </>
      )}
    </div>
  )
}
