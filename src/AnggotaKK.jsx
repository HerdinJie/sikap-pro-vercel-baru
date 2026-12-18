import { useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

const KEDUDUKAN = ['Kepala Keluarga', 'Istri', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Famili Lain', 'Lainnya']

export default function AnggotaKK({ row, onClose }) {
  const nomorKK = row.NOMOR_KK || row.nomor_kk || ''
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cari, setCari] = useState('')
  const [hasil, setHasil] = useState([])
  const [pilih, setPilih] = useState(null)
  const [kedudukan, setKedudukan] = useState('Anak')
  const [busy, setBusy] = useState('')

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('kkDetail', { nomorKK })
      setData(res.result || null)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nomorKK])

  useEffect(() => {
    if (cari.trim().length < 2) {
      setHasil([])
      return
    }
    const t = setTimeout(async () => {
      try {
        const res = await api.moduleRead('cariWarga', { keyword: cari.trim() })
        setHasil(Array.isArray(res.result) ? res.result : [])
      } catch (_e) {
        setHasil([])
      }
    }, 400)
    return () => clearTimeout(t)
  }, [cari])

  async function tambah() {
    if (!pilih) {
      setError('Pilih warga terlebih dahulu.')
      return
    }
    setBusy('tambah')
    setError('')
    try {
      const res = await api.moduleWrite('tambahAnggotaKK', { nik: pilih.NIK, nomorKK, kedudukan })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menambah anggota')
      toastSuccess(r.message || 'Anggota ditambahkan.')
      setPilih(null)
      setCari('')
      setHasil([])
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function hapus(nik, nama) {
    if (!(await confirmDialog({ title: 'Keluarkan Anggota', message: `Keluarkan ${nama} dari KK ${nomorKK}?`, detail: 'Data warga tidak dihapus, hanya dikeluarkan dari KK.', type: 'warning', confirmText: 'Ya, Keluarkan' }))) return
    setBusy(nik)
    setError('')
    try {
      const res = await api.moduleWrite('hapusAnggotaKK', { nik, nomorKK })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengeluarkan anggota')
      toastSuccess(r.message || 'Anggota dikeluarkan.')
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  const kepala = data?.kepala_keluarga || {}
  const anggota = Array.isArray(data?.anggota) ? data.anggota : []

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 820 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>Anggota Kartu Keluarga</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>KK {nomorKK}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : (
            <>
              <div className="card" style={{ marginBottom: 12 }}>
                <div className="kv"><span>Kepala Keluarga</span><strong>{kepala['Nama Lengkap/Panggilan'] || data?.nama_kepala || '-'}</strong></div>
                <div className="kv"><span>NIK Kepala</span><strong>{kepala.NIK || data?.nik_kepala || '-'}</strong></div>
                <div className="kv"><span>Alamat</span><strong>{data?.alamat_kk || kepala['Alamat Lengkap'] || '-'}</strong></div>
                <div className="kv"><span>Status KK</span><strong>{data?.status_kk || 'Aktif'}</strong></div>
              </div>

              <h4 style={{ margin: '8px 0' }}>Anggota ({anggota.length})</h4>
              <div className="table-wrapper" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Nama</th><th>NIK</th><th>JK</th><th>Kedudukan</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {!anggota.length && <tr><td colSpan={5} className="empty">Belum ada anggota.</td></tr>}
                    {anggota.map((a, i) => (
                      <tr key={a.NIK || i}>
                        <td><strong>{a['Nama Lengkap/Panggilan'] || '-'}</strong></td>
                        <td>{a.NIK || '-'}</td>
                        <td>{a['Jenis Kelamin'] || '-'}</td>
                        <td><span className="badge-soft">{a['Kedudukan Dalam Keluarga'] || '-'}</span></td>
                        <td className="row-actions">
                          <button className="btn btn-ghost btn-icon-only" type="button" title="Keluarkan dari KK" disabled={!!busy} onClick={() => hapus(a.NIK, a['Nama Lengkap/Panggilan'])}>
                            <i className={busy === a.NIK ? 'fas fa-spinner fa-spin' : 'fas fa-user-minus'} style={{ color: 'var(--danger)' }}></i>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="card" style={{ marginTop: 14 }}>
                <h4 style={{ marginTop: 0 }}><i className="fas fa-user-plus"></i> Tambah Anggota</h4>
                <div className="ac-wrap">
                  <input className="filter-input" value={pilih ? `${pilih['Nama Lengkap/Panggilan']} (${pilih.NIK})` : cari} onChange={(e) => { setPilih(null); setCari(e.target.value) }} placeholder="Cari NIK atau nama warga…" autoComplete="off" />
                  {!pilih && hasil.length > 0 && (
                    <div className="ac-list">
                      {hasil.slice(0, 8).map((w, i) => (
                        <div className="ac-item" key={i} onClick={() => { setPilih(w); setHasil([]) }}>
                          <div className="ac-name">{w['Nama Lengkap/Panggilan']}</div>
                          <div className="ac-detail">NIK: {w.NIK} · KK sekarang: {w['Nomor KK'] || '-'}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div className="form-field" style={{ marginTop: 10 }}>
                  <label>Kedudukan Dalam Keluarga</label>
                  <select value={kedudukan} onChange={(e) => setKedudukan(e.target.value)}>
                    {KEDUDUKAN.map((k) => <option key={k}>{k}</option>)}
                  </select>
                </div>
                <button className="btn btn-primary" type="button" onClick={tambah} disabled={busy === 'tambah' || !pilih} style={{ marginTop: 10 }}>
                  {busy === 'tambah' ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-plus"></i> Tambahkan ke KK</>}
                </button>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  )
}
