import { useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

export default function BackupPanel() {
  const [status, setStatus] = useState(null)
  const [list, setList] = useState([])
  const [pwd, setPwd] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pwdForm, setPwdForm] = useState({ lama: '', baru: '', konfirmasi: '' })
  const [restore, setRestore] = useState({ id: '', password: '', teks: '' })

  async function muat() {
    setLoading(true)
    try {
      const [st, ls, pw] = await Promise.allSettled([
        api.moduleRead('backupStatus'),
        api.moduleRead('backupList'),
        api.moduleRead('backupPwdStatus'),
      ])
      setStatus(st.status === 'fulfilled' ? st.value.result : null)
      const l = ls.status === 'fulfilled' ? ls.value.result : null
      setList(Array.isArray(l) ? l : l?.data || [])
      setPwd(pw.status === 'fulfilled' ? pw.value.result : null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  async function jalankan(fn, payload, pesan) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite(fn, payload)
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Aksi gagal')
      setNotice(r.message || pesan || 'Berhasil.')
      toastSuccess(r.message || pesan || 'Berhasil.')
      await muat()
      return true
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  async function buatBackup() {
    if (!(await confirmDialog({ title: 'Backup Sekarang', message: 'Salin seluruh spreadsheet ke Google Drive?', type: 'info', confirmText: 'Ya, Backup' }))) return
    jalankan('backupNow', { manual: true }, 'Backup dibuat.')
  }

  async function simpanPassword() {
    const sudahAda = !!(pwd && (pwd.has_password || pwd.success && pwd.has_password))
    if (pwdForm.baru.length < 8) { setError('Password baru minimal 8 karakter.'); return }
    if (pwdForm.baru !== pwdForm.konfirmasi) { setError('Konfirmasi password tidak cocok.'); return }
    if (sudahAda && !pwdForm.lama) { setError('Password lama wajib diisi.'); return }
    const ok = sudahAda
      ? await jalankan('changeBackupPwd', { oldP: pwdForm.lama, newP: pwdForm.baru }, 'Password backup diganti.')
      : await jalankan('setupBackupPwd', { password: pwdForm.baru }, 'Password backup disimpan.')
    if (ok) setPwdForm({ lama: '', baru: '', konfirmasi: '' })
  }

  async function jalankanRestore() {
    if (!restore.id) { setError('Pilih backup yang akan direstore.'); return }
    if (!restore.password) { setError('Password restore wajib diisi.'); return }
    if (restore.teks.trim() !== 'RESTORE') { setError('Ketik RESTORE (huruf kapital) untuk konfirmasi.'); return }
    const pilih = list.find((x) => String(x.id || x.ID) === String(restore.id))
    const ok = await confirmDialog({
      title: 'Restore Backup',
      message: 'Semua data saat ini akan DIGANTI dengan isi backup.',
      detail: `Backup: ${pilih?.nama || restore.id}\n\nSistem membuat safety backup otomatis sebelum restore. Akun user, log, dan pengaturan tidak ikut dipulihkan.`,
      type: 'danger',
      confirmText: 'Ya, Restore Sekarang',
    })
    if (!ok) return
    const sukses = await jalankan('restoreBackup', { backupFileId: restore.id, password: restore.password }, 'Restore selesai. Muat ulang aplikasi.')
    if (sukses) setRestore({ id: '', password: '', teks: '' })
  }

  const sudahAdaPassword = !!(pwd && (pwd.has_password === true))

  return (
    <div>
      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fas fa-cloud-upload-alt"></i> Backup Data</h3>
        {loading ? (
          <div className="skeleton skeleton-card"></div>
        ) : (
          <>
            <div className="kv"><span>Status folder</span><strong>{status?.ada_folder ? 'Siap' : 'Belum ada folder'}</strong></div>
            <div className="kv"><span>Total backup</span><strong>{Number(status?.total_backup || list.length || 0).toLocaleString('id-ID')}</strong></div>
            {status?.terakhir?.dibuat && <div className="kv"><span>Backup terakhir</span><strong>{String(status.terakhir.dibuat).slice(0, 19)}</strong></div>}
            {status?.folder_url && (
              <a className="btn btn-ghost" href={status.folder_url} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}>
                <i className="fas fa-folder-open"></i> Buka Folder Drive
              </a>
            )}
            <button className="btn btn-primary" type="button" onClick={buatBackup} disabled={busy} style={{ marginTop: 10 }}>
              {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-cloud-upload-alt"></i> Backup Sekarang</>}
            </button>
          </>
        )}
      </div>

      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fas fa-shield-alt"></i> Password Proteksi Restore</h3>
        <p className="muted" style={{ fontSize: '0.82rem' }}>
          {sudahAdaPassword
            ? 'Password aktif. Restore memerlukan password ini.'
            : 'Belum di-setup. Tanpa password, restore tidak bisa dijalankan dari panel ini.'}
        </p>
        <div className="form-grid">
          {sudahAdaPassword && (
            <div className="form-field full">
              <label>Password Lama</label>
              <input type="password" value={pwdForm.lama} onChange={(e) => setPwdForm((f) => ({ ...f, lama: e.target.value }))} />
            </div>
          )}
          <div className="form-field">
            <label>Password Baru (min 8)</label>
            <input type="password" value={pwdForm.baru} onChange={(e) => setPwdForm((f) => ({ ...f, baru: e.target.value }))} />
          </div>
          <div className="form-field">
            <label>Konfirmasi</label>
            <input type="password" value={pwdForm.konfirmasi} onChange={(e) => setPwdForm((f) => ({ ...f, konfirmasi: e.target.value }))} />
          </div>
        </div>
        <button className="btn btn-primary" type="button" onClick={simpanPassword} disabled={busy} style={{ marginTop: 10 }}>
          <i className="fas fa-key"></i> {sudahAdaPassword ? 'Ganti Password' : 'Setup Password'}
        </button>
      </div>

      <div className="card" style={{ borderLeft: '4px solid var(--danger)' }}>
        <h3 style={{ color: 'var(--danger)' }}><i className="fas fa-undo"></i> Restore dari Backup</h3>
        <div className="alert-box err" style={{ fontSize: '0.82rem' }}>
          Restore menimpa data spreadsheet saat ini. Akun user, log login, dan pengaturan tidak dipulihkan. Gunakan hanya bila benar-benar perlu.
        </div>
        <div className="form-grid">
          <div className="form-field full">
            <label>Pilih Backup</label>
            <select value={restore.id} onChange={(e) => setRestore((r) => ({ ...r, id: e.target.value }))}>
              <option value="">Pilih file backup…</option>
              {list.map((b) => (
                <option key={b.id || b.ID} value={b.id || b.ID}>
                  {b.nama || b.NAMA} {b.dibuat ? '· ' + String(b.dibuat).slice(0, 16) : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Password Restore</label>
            <input type="password" value={restore.password} onChange={(e) => setRestore((r) => ({ ...r, password: e.target.value }))} />
          </div>
          <div className="form-field">
            <label>Ketik RESTORE untuk konfirmasi</label>
            <input value={restore.teks} onChange={(e) => setRestore((r) => ({ ...r, teks: e.target.value }))} placeholder="RESTORE" />
          </div>
        </div>
        <button className="btn btn-danger" type="button" onClick={jalankanRestore} disabled={busy} style={{ marginTop: 10 }}>
          <i className="fas fa-undo"></i> Restore Backup Ini
        </button>
      </div>
    </div>
  )
}
