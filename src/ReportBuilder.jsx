import { useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

const asArray = (r) => (Array.isArray(r) ? r : Array.isArray(r?.data) ? r.data : [])
const labelModul = (m) => (typeof m === 'string' ? m : m.label || m.nama || m.id || '-')
const idModul = (m) => (typeof m === 'string' ? m : m.id || m.kode || m.label)

function Preview({ data }) {
  if (!data) return <p className="muted">Belum ada pratinjau. Klik tombol putar pada laporan tersimpan.</p>
  const isi = data.data || data.result || data
  const skalar = Object.entries(isi || {}).filter(([, v]) => v !== null && v !== undefined && typeof v !== 'object')
  const arrays = Object.entries(isi || {}).filter(([, v]) => Array.isArray(v) && v.length)
  const objek = Object.entries(isi || {}).filter(([k, v]) => k !== 'data' && v && typeof v === 'object' && !Array.isArray(v))
  return (
    <>
      {data.message && <p className="muted">{String(data.message)}</p>}
      {skalar.length > 0 && (
        <div className="stat-grid" style={{ marginBottom: 12 }}>
          {skalar.slice(0, 12).map(([k, v]) => (
            <div className="card stat-card" key={k}>
              <span className="stat-label">{k.replace(/_/g, ' ')}</span>
              <strong style={{ fontSize: '1.15rem' }}>{typeof v === 'number' ? v.toLocaleString('id-ID') : String(v)}</strong>
            </div>
          ))}
        </div>
      )}
      {objek.slice(0, 5).map(([k, v]) => (
        <div className="card" key={k} style={{ marginBottom: 12 }}>
          <h3 style={{ textTransform: 'capitalize' }}>{k.replace(/_/g, ' ')}</h3>
          <Preview data={v} />
        </div>
      ))}
      {arrays.slice(0, 5).map(([k, rows]) => {
        const cols = Object.keys(rows[0] || {}).slice(0, 6)
        return (
          <div key={k} style={{ marginBottom: 12 }}>
            <h3 style={{ textTransform: 'capitalize', fontSize: '0.95rem' }}>{k.replace(/_/g, ' ')}</h3>
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead><tr>{cols.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr></thead>
                <tbody>
                  {rows.slice(0, 50).map((r, i) => (
                    <tr key={i}>{cols.map((c) => <td key={c}>{r[c] === null || r[c] === undefined || r[c] === '' ? '—' : String(r[c])}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      })}
    </>
  )
}

export default function ReportBuilder() {
  const nowY = new Date().getFullYear()
  const [modul, setModul] = useState([])
  const [tersimpan, setTersimpan] = useState([])
  const [dipilih, setDipilih] = useState({})
  const [nama, setNama] = useState('')
  const [tahun, setTahun] = useState(String(nowY))
  const [rt, setRt] = useState('all')
  const [preview, setPreview] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loadingSaved, setLoadingSaved] = useState(true)
  const [error, setError] = useState('')

  async function muat() {
    setLoadingSaved(true)
    setError('')
    try {
      const [m, l] = await Promise.allSettled([
        api.moduleRead('modulTersedia'),
        api.moduleRead('laporanCustom'),
      ])
      if (m.status === 'fulfilled') setModul(asArray(m.value.result))
      if (l.status === 'fulfilled') setTersimpan(asArray(l.value.result))
      if (l.status === 'rejected') setError(l.reason?.message || String(l.reason))
    } finally {
      setLoadingSaved(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  function toggle(id) {
    setDipilih((d) => ({ ...d, [id]: !d[id] }))
  }

  async function simpan() {
    const list = Object.keys(dipilih).filter((k) => dipilih[k])
    if (!nama.trim()) { setError('Nama laporan wajib diisi.'); return }
    if (!list.length) { setError('Pilih minimal satu modul.'); return }
    setBusy(true)
    setError('')
    try {
      const res = await api.moduleWrite('tambahLaporanCustom', {
        data: { nama: nama.trim(), modul_list: list, filter: { tahun, rt } },
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan laporan')
      toastSuccess('Laporan kustom tersimpan.')
      setNama('')
      setDipilih({})
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function jalankan(id) {
    setBusy(true)
    setError('')
    setPreview(null)
    try {
      const res = await api.moduleRead('previewLaporanCustom', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal membuat laporan')
      setPreview(r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function hapus(id, label) {
    if (!(await confirmDialog({ title: 'Hapus Laporan', message: `Hapus laporan "${label}"?`, type: 'danger', confirmText: 'Ya, Hapus' }))) return
    try {
      const res = await api.moduleWrite('hapusLaporanCustom', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      toastSuccess('Laporan dihapus.')
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    }
  }

  return (
    <div className="two-col" style={{ alignItems: 'start' }}>
      <div className="card">
        <h3><i className="fas fa-plus-circle"></i> Buat Laporan Baru</h3>
        {error && <div className="alert-box err">{error}</div>}
        <div className="form-field">
          <label>Nama Laporan</label>
          <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: Laporan Bulanan Lengkap" />
        </div>
        <div className="form-grid">
          <div className="form-field">
            <label>Tahun</label>
            <input type="number" value={tahun} onChange={(e) => setTahun(e.target.value)} />
          </div>
          <div className="form-field">
            <label>RT</label>
            <select value={rt} onChange={(e) => setRt(e.target.value)}>
              <option value="all">Semua RT</option>
              <option value="001">RT 001</option>
              <option value="002">RT 002</option>
              <option value="003">RT 003</option>
            </select>
          </div>
        </div>

        <label style={{ marginTop: 12 }}>Modul yang Disertakan</label>
        <div className="modul-pilih">
          {modul.map((m) => {
            const id = idModul(m)
            return (
              <label key={id} className={`modul-chip ${dipilih[id] ? 'aktif' : ''}`}>
                <input type="checkbox" checked={!!dipilih[id]} onChange={() => toggle(id)} />
                {m.icon && <i className={m.icon.startsWith('fa') ? `fas ${m.icon}` : m.icon}></i>}
                <span>{labelModul(m)}</span>
              </label>
            )
          })}
          {!modul.length && <p className="muted">Daftar modul belum tersedia.</p>}
        </div>

        <button className="btn btn-primary" type="button" onClick={simpan} disabled={busy} style={{ marginTop: 14, width: '100%' }}>
          {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-save"></i> Simpan Laporan</>}
        </button>
      </div>

      <div>
        <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
          <h3><i className="fas fa-folder-open"></i> Laporan Tersimpan</h3>
          {loadingSaved && <div className="skeleton skeleton-card"></div>}
          {!loadingSaved && !tersimpan.length && <p className="muted">Belum ada laporan kustom.</p>}
          {tersimpan.map((x) => (
            <div className="activity" key={x.ID}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                <strong>{x.NAMA}</strong>
                <span style={{ display: 'flex', gap: 4 }}>
                  <button className="btn btn-ghost btn-icon-only" type="button" title="Jalankan / pratinjau" onClick={() => jalankan(x.ID)} disabled={busy}>
                    <i className="fas fa-play"></i>
                  </button>
                  <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus" onClick={() => hapus(x.ID, x.NAMA)}>
                    <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
                  </button>
                </span>
              </div>
              <div className="muted" style={{ fontSize: '0.75rem' }}>
                {x.DIBUAT_OLEH || ''} {x.WAKTU_ENTRI ? '· ' + String(x.WAKTU_ENTRI).slice(0, 16) : ''}
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <h3><i className="fas fa-eye"></i> Pratinjau</h3>
          <Preview data={preview} />
        </div>
      </div>
    </div>
  )
}
