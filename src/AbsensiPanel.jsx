import { useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog } from './ui.jsx'

const STATUS = ['Hadir', 'Izin', 'Sakit', 'Cuti', 'Alpa']
const hariIni = () => new Date().toISOString().slice(0, 10)

export default function AbsensiPanel() {
  const [tanggal, setTanggal] = useState(hariIni())
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat(t = tanggal) {
    setLoading(true)
    setError('')
    setNotice('')
    try {
      const [m, a] = await Promise.all([
        api.moduleRead('masterPegawai', { status: 'Aktif', limit: 999 }),
        api.moduleRead('absensiByTanggal', { tanggal: t }),
      ])
      const mp = Array.isArray(m.result) ? m.result : m.result?.data || []
      const ex = Array.isArray(a.result) ? a.result : a.result?.data || []
      const byId = {}
      ex.forEach((x) => {
        byId[String(x.PEGAWAI_ID || x.ID)] = x
      })
      setRows(
        mp.map((p) => {
          const x = byId[String(p.ID)] || {}
          return {
            pegawai_id: p.ID,
            nama_pegawai: p.NAMA || '',
            status: x.STATUS || 'Hadir',
            jam_masuk: x.JAM_MASUK || '',
            jam_keluar: x.JAM_KELUAR || '',
            keterangan: x.KETERANGAN || '',
          }
        }),
      )
      if (ex.length) setNotice(`${ex.length} data absensi sudah ada untuk tanggal ini. Menyimpan akan menimpanya.`)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat(hariIni())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function ubah(i, k, v) {
    setRows((rs) => rs.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)))
  }

  async function simpan() {
    if (!rows.length) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('simpanAbsensi', { tanggal, listAbsensi: rows })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan absensi')
      setNotice(r.message || 'Absensi tersimpan.')
      await muat(tanggal)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setSaving(false)
    }
  }

  async function hapusTanggal() {
    if (!(await confirmDialog({ title: 'Hapus Absensi', message: `Hapus semua absensi tanggal ${tanggal}?`, type: 'danger', confirmText: 'Ya, Hapus' }))) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('hapusAbsensi', { tanggal })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      setNotice(r.message || 'Absensi dihapus.')
      await muat(tanggal)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setSaving(false)
    }
  }

  const jumlah = (st) => rows.filter((r) => r.status === st).length

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Tanggal</label>
          <input className="filter-input" type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
        </div>
        <div className="filter-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" type="button" onClick={() => muat(tanggal)} disabled={loading || saving}>
            <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-search'}`}></i> Muat
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setRows((rs) => rs.map((r) => ({ ...r, status: 'Hadir' })))} disabled={saving || !rows.length}>
            <i className="fas fa-check-double"></i> Semua Hadir
          </button>
          <button className="btn btn-primary" type="button" onClick={simpan} disabled={saving || !rows.length}>
            {saving ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Absensi</>}
          </button>
          <button className="btn btn-ghost" type="button" onClick={hapusTanggal} disabled={saving} style={{ color: 'var(--danger)' }}>
            <i className="fas fa-trash"></i> Hapus Tanggal Ini
          </button>
        </div>
      </div>

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {STATUS.map((st) => (
          <span className="badge-soft" key={st}>{st}: {jumlah(st)}</span>
        ))}
        <span className="badge-soft">{rows.length} pegawai</span>
      </div>

      {loading ? (
        <div className="skeleton skeleton-card"></div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>Nama Pegawai</th><th>Status</th><th>Jam Masuk</th><th>Jam Keluar</th><th>Keterangan</th></tr>
            </thead>
            <tbody>
              {!rows.length && <tr><td colSpan={5} className="empty">Belum ada pegawai aktif.</td></tr>}
              {rows.map((r, i) => (
                <tr key={r.pegawai_id || i}>
                  <td><strong>{r.nama_pegawai || '-'}</strong></td>
                  <td>
                    <select value={r.status} onChange={(e) => ubah(i, 'status', e.target.value)} style={{ margin: 0, padding: '5px 8px' }}>
                      {STATUS.map((st) => <option key={st}>{st}</option>)}
                    </select>
                  </td>
                  <td><input type="time" value={r.jam_masuk} onChange={(e) => ubah(i, 'jam_masuk', e.target.value)} style={{ margin: 0, padding: '5px 8px' }} /></td>
                  <td><input type="time" value={r.jam_keluar} onChange={(e) => ubah(i, 'jam_keluar', e.target.value)} style={{ margin: 0, padding: '5px 8px' }} /></td>
                  <td><input value={r.keterangan} onChange={(e) => ubah(i, 'keterangan', e.target.value)} placeholder="Opsional" style={{ margin: 0, padding: '5px 8px' }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
