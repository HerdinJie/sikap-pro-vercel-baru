import { useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

const fmtSize = (n) => {
  const x = Number(n) || 0
  if (x > 1024 * 1024) return (x / 1024 / 1024).toFixed(2) + ' MB'
  if (x > 1024) return (x / 1024).toFixed(0) + ' KB'
  return x + ' B'
}

export default function PemeliharaanPanel() {
  const [arsip, setArsip] = useState(null)
  const [scan, setScan] = useState(null)
  const [dipilih, setDipilih] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muatArsip() {
    try {
      const res = await api.moduleRead('arsipStatus')
      const r = res.result || {}
      if (r.error) throw new Error(r.error)
      setArsip(r)
    } catch (e) {
      setError(e.message || String(e))
    }
  }

  useEffect(() => {
    muatArsip()
  }, [])

  async function jalankan(fn, payload, label) {
    setBusy(label)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite(fn, payload || {})
      const r = res.result || {}
      if (r.success === false || r.error) throw new Error(r.message || r.error || 'Gagal')
      return r
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
      return null
    } finally {
      setBusy('')
    }
  }

  async function arsipDry() {
    const r = await jalankan('jalankanArsip', { dryRun: true }, 'dry')
    if (r) {
      const total = Number(r.total_archived) || 0
      setNotice(`Dry run: ${total} file akan dipindah (belum ada yang dipindah).`)
    }
  }

  async function arsipJalan() {
    if (!(await confirmDialog({ title: 'Jalankan Auto-Arsip', message: 'Pindahkan file tahun lalu ke sub-folder Arsip_YYYY?', detail: 'File tidak dihapus, hanya dipindah.', type: 'warning', confirmText: 'Ya, Jalankan' }))) return
    const r = await jalankan('jalankanArsip', { dryRun: false }, 'jalan')
    if (r) {
      setNotice(`Arsip selesai: ${Number(r.total_archived) || 0} file dipindah.`)
      await muatArsip()
    }
  }

  async function arsipToggle() {
    const aktif = !!arsip?.auto_aktif
    const r = await jalankan(aktif ? 'lepasTriggerArsip' : 'pasangTriggerArsip', {}, 'toggle')
    if (r) {
      setNotice(r.message || (aktif ? 'Trigger auto-arsip dimatikan.' : 'Trigger auto-arsip dipasang.'))
      await muatArsip()
    }
  }

  async function pindai() {
    const r = await jalankan('scanOrphan', { opts: { max_age_hours: 24 } }, 'scan')
    if (r) {
      setScan(r)
      setDipilih(Object.fromEntries((r.orphan || []).map((x) => [x.file_id, true])))
      setNotice(`${r.total_orphan || 0} file orphan ditemukan (${fmtSize(r.total_size)}).`)
    }
  }

  async function hapus() {
    const ids = Object.keys(dipilih).filter((k) => dipilih[k])
    if (!ids.length) {
      toastError('Pilih file dulu.')
      return
    }
    if (!(await confirmDialog({ title: 'Hapus File Orphan', message: `Hapus ${ids.length} file ke Trash?`, detail: 'File masuk Trash Drive dan bisa dipulihkan 30 hari.', type: 'danger', confirmText: 'Ya, Hapus' }))) return
    const r = await jalankan('hapusOrphan', { fileIds: ids }, 'hapus')
    if (r) {
      toastSuccess(`${r.deleted || 0} file dihapus${r.failed ? ` (${r.failed} gagal)` : ''}.`)
      setScan(null)
      setDipilih({})
    }
  }

  const orphan = scan?.orphan || []

  return (
    <div>
      {error && <div className="alert-box err">{error}</div>}
      {notice && <div className="alert-box info">{notice}</div>}

      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fas fa-archive"></i> Auto-Arsip File</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>
          Pindahkan file tahun lalu ke sub-folder <code>Arsip_YYYY/</code>. File tetap ada, hanya dipindah.
        </p>
        {arsip ? (
          <>
            <div className="kv"><span>Status trigger</span><strong style={{ color: arsip.auto_aktif ? 'var(--success)' : 'var(--text-muted)' }}>{arsip.auto_aktif ? 'AKTIF' : 'NONAKTIF'}</strong></div>
            <div className="kv"><span>Tahun berjalan</span><strong>{arsip.tahun_berjalan || '-'}</strong></div>
            {(arsip.folders || []).map((f, i) => (
              <div className="kv" key={i}><span>{f.label}</span><strong>Aktif {f.total_aktif} · Arsip {f.total_arsip || 0}</strong></div>
            ))}
          </>
        ) : <div className="skeleton skeleton-card"></div>}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <button className="btn btn-ghost" type="button" onClick={arsipDry} disabled={!!busy}>
            {busy === 'dry' ? <><i className="fas fa-spinner fa-spin"></i> Memeriksa…</> : <><i className="fas fa-eye"></i> Cek Dulu (Dry Run)</>}
          </button>
          <button className="btn btn-primary" type="button" onClick={arsipJalan} disabled={!!busy}>
            {busy === 'jalan' ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-play"></i> Jalankan Arsip</>}
          </button>
          <button className="btn btn-ghost" type="button" onClick={arsipToggle} disabled={!!busy}>
            {busy === 'toggle' ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-power-off"></i> {arsip?.auto_aktif ? 'Matikan Trigger' : 'Aktifkan Trigger'}</>}
          </button>
          <button className="btn btn-ghost" type="button" aria-label="Muat ulang arsip" title="Muat ulang arsip" onClick={muatArsip} disabled={!!busy}><i className="fas fa-sync-alt"></i></button>
        </div>
      </div>

      <div className="card">
        <h3><i className="fas fa-broom"></i> Pembersihan File Drive</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>
          Cari file PDF di folder yang sudah tidak ter-link di aplikasi (orphan). File yang dihapus masuk Trash dan bisa dipulihkan 30 hari.
        </p>
        <button className="btn btn-primary" type="button" onClick={pindai} disabled={!!busy}>
          {busy === 'scan' ? <><i className="fas fa-spinner fa-spin"></i> Memindai…</> : <><i className="fas fa-search"></i> Scan File Sampah</>}
        </button>

        {scan && (
          <div style={{ marginTop: 12 }}>
            <div className="muted" style={{ fontSize: '0.82rem', marginBottom: 8 }}>
              {orphan.length ? `${orphan.length} file · ${fmtSize(scan.total_size)}` : 'Tidak ada file orphan.'}
            </div>
            {orphan.length > 0 && (
              <>
                <div className="table-wrapper" style={{ margin: 0, maxHeight: 300 }}>
                  <table className="data-table">
                    <thead><tr><th style={{ width: 34 }}></th><th>Nama File</th><th>Folder</th><th style={{ textAlign: 'right' }}>Ukuran</th><th>Dibuat</th></tr></thead>
                    <tbody>
                      {orphan.map((o) => (
                        <tr key={o.file_id}>
                          <td><input type="checkbox" checked={!!dipilih[o.file_id]} onChange={(e) => setDipilih((d) => ({ ...d, [o.file_id]: e.target.checked }))} /></td>
                          <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{o.nama}</td>
                          <td>{o.folder_label || '-'}</td>
                          <td style={{ textAlign: 'right' }}>{fmtSize(o.ukuran)}</td>
                          <td>{o.dibuat || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <button className="btn btn-danger" type="button" onClick={hapus} disabled={!!busy} style={{ marginTop: 10 }}>
                  {busy === 'hapus' ? <><i className="fas fa-spinner fa-spin"></i> Menghapus…</> : <><i className="fas fa-trash"></i> Hapus yang Terpilih</>}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
