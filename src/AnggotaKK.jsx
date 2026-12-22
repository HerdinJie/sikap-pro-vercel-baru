import { useEffect, useState } from 'react'
import { api } from './api.js'
import {confirmDialog, toastError, toastSuccess, useModalEsc } from './ui.jsx'

const KEDUDUKAN = ['Kepala Keluarga', 'Istri', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Famili Lain', 'Lainnya']

export default function AnggotaKK({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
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

  const [scan, setScan] = useState(null)
  const [scanBusy, setScanBusy] = useState('')

  async function pilihScan(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError('Ukuran file maksimal 5 MB.'); return }
    setScanBusy('baca')
    setError('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const base64 = dataUrl.split(',')[1]
      const res = await api.moduleWrite('ekstrakKk', { base64Data: base64, mimeType: file.type || 'image/jpeg' })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca KK')
      setScan({ base64, mime: file.type || 'image/jpeg', name: file.name, kk: r.kk || {}, anggota: Array.isArray(r.data) ? r.data : [] })
      toastSuccess('KK terbaca. Periksa lalu pilih tindakan.')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setScanBusy('')
    }
  }

  async function simpanFileKK() {
    if (!scan) return
    setScanBusy('file')
    setError('')
    try {
      const ext = /pdf/i.test(scan.mime) ? 'pdf' : /png/i.test(scan.mime) ? 'png' : 'jpg'
      const res = await api.moduleWrite('simpanLinkKK', {
        nomorKK: scan.kk.nomor_kk || nomorKK,
        base64Data: scan.base64,
        mimeType: scan.mime,
        ext,
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan file KK')
      toastSuccess('File KK tersimpan.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setScanBusy('')
    }
  }

  async function sinkronKeWarga() {
    if (!scan) return
    const peta = { nama: 'nama', jenis_kelamin: 'jenis_kelamin', tanggal_lahir: 'tanggal_lahir', agama: 'agama', pendidikan: 'pendidikan', pekerjaan: 'pekerjaan', status_perkawinan: 'status_perkawinan' }
    const per = {}
    ;(scan.anggota || []).forEach((a) => {
      const nik = String(a.nik || a.NIK || '').replace(/\D/g, '')
      if (nik.length !== 16) return
      per[nik] = per[nik] || { nik }
      Object.entries(peta).forEach(([src, target]) => {
        const v = a[src]
        if (v !== undefined && v !== null && String(v).trim() !== '') per[nik][target] = String(v).trim()
      })
    })
    const updates = Object.values(per).filter((x) => Object.keys(x).length > 1)
    if (!updates.length) { toastError('Tidak ada data anggota yang bisa disinkronkan.'); return }
    if (!(await confirmDialog({ title: 'Sinkronkan ke Data Warga', message: `Perbarui data ${updates.length} warga dari hasil scan KK?`, detail: 'Field dari KK akan menimpa MASTER_DATA. Periksa hasil scan terlebih dahulu.', type: 'warning', confirmText: 'Ya, Sinkronkan' }))) return
    setScanBusy('sinkron')
    setError('')
    try {
      const res = await api.moduleWrite('sinkronKK', { updates })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyinkronkan')
      toastSuccess(r.message || 'Data warga disinkronkan.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setScanBusy('')
    }
  }

  async function terapkanScan() {
    if (!scan) return
    if (!(await confirmDialog({ title: 'Terapkan Hasil Scan KK', message: 'Simpan data KK hasil scan ke sistem?', detail: 'Data KK dan data ekstensi anggota (orang tua, golongan darah, dll.) akan ditimpa bila sudah ada. Data warga tidak dihapus.', type: 'warning', confirmText: 'Ya, Terapkan' }))) return
    setScanBusy('terapkan')
    setError('')
    try {
      const res = await api.moduleWrite('simpanHasilKK', { kk: scan.kk, anggota: scan.anggota })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan hasil scan KK')
      toastSuccess('Data hasil scan KK tersimpan.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setScanBusy('')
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
                <h4 style={{ marginTop: 0 }}><i className="fas fa-camera"></i> Scan / Unggah File KK</h4>
                <p className="muted" style={{ fontSize: '0.8rem' }}>Unggah foto/PDF KK untuk membaca data dengan AI, lalu simpan file atau terapkan hasilnya.</p>
                <label className="btn btn-ghost" style={{ margin: 0, cursor: 'pointer' }}>
                  {scanBusy === 'baca' ? <><i className="fas fa-spinner fa-spin"></i> Membaca KK…</> : <><i className="fas fa-upload"></i> Pilih File KK</>}
                  <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={pilihScan} disabled={!!scanBusy} />
                </label>
                {scan && (
                  <div style={{ marginTop: 10 }}>
                    <div className="kv"><span>Nomor KK terbaca</span><strong>{scan.kk.nomor_kk || '-'}</strong></div>
                    <div className="kv"><span>Anggota terbaca</span><strong>{scan.anggota.length}</strong></div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                      <button className="btn btn-primary" type="button" onClick={simpanFileKK} disabled={!!scanBusy}>
                        <i className="fas fa-save"></i> Simpan File KK
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={terapkanScan} disabled={!!scanBusy}>
                        <i className="fas fa-wand-magic-sparkles"></i> Terapkan Data Scan
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={sinkronKeWarga} disabled={!!scanBusy}>
                        <i className="fas fa-arrows-rotate"></i> Sinkronkan ke Data Warga
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="card" style={{ marginTop: 14 }}>
                <h4 style={{ marginTop: 0 }}><i className="fas fa-user-plus"></i> Tambah Anggota</h4>
                <div className="ac-wrap">
                  <input className="filter-input" value={pilih ? `${pilih['Nama Lengkap/Panggilan']} (${pilih.NIK})` : cari} onChange={(e) => { setPilih(null); setCari(e.target.value) }} placeholder="Cari NIK atau nama warga…" autoComplete="off" />
                  {!pilih && hasil.length > 0 && (
                    <div className="ac-list">
                      {hasil.slice(0, 8).map((w, i) => (
                        <div className="ac-item" key={i} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => { setPilih(w); setHasil([]) }}>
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
