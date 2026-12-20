import { useState } from 'react'
import { api } from './api.js'
import {toastError, toastSuccess, useModalEsc } from './ui.jsx'

const HEADER_MAP = {
  nama: 'Nama Lengkap/Panggilan',
  tempat_lahir: 'Tempat Lahir',
  tanggal_lahir: 'Tanggal Lahir',
  jenis_kelamin: 'Jenis Kelamin',
  agama: 'Agama',
  pekerjaan: 'Pekerjaan',
  status_perkawinan: 'Status Perkawinan',
  kewarganegaraan: 'Kewarganegaraan',
}

const normJK = (v) => {
  const s = String(v || '').toLowerCase()
  if (s.indexOf('perempuan') !== -1 || s === 'p') return 'Perempuan'
  if (s.indexOf('laki') !== -1 || s === 'l') return 'Laki-Laki'
  return ''
}

export default function ScanKtp({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [berkas, setBerkas] = useState(null) // { base64, mime, name, dataUrl }
  const [ocr, setOcr] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function pilihFile(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { setError('Ukuran gambar maksimal 8 MB.'); return }
    if (!/^image\//.test(file.type)) { setError('File harus berupa gambar.'); return }
    const dataUrl = await new Promise((resolve, reject) => {
      const fr = new FileReader()
      fr.onload = () => resolve(String(fr.result || ''))
      fr.onerror = () => reject(new Error('Gagal membaca file'))
      fr.readAsDataURL(file)
    })
    setBerkas({ base64: dataUrl.split(',')[1], mime: file.type, name: file.name, dataUrl })
    setOcr(null)
    setError('')
    setNotice('')
    setBusy('ocr')
    try {
      const res = await api.moduleWrite('ekstrakKtp', { base64Data: dataUrl.split(',')[1], mimeType: file.type })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca KTP')
      setOcr(r.data || r)
      setNotice('KTP terbaca. Periksa hasilnya sebelum menerapkan.')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function terapkan() {
    if (!ocr) return
    const data = {}
    Object.entries(HEADER_MAP).forEach(([src, target]) => {
      let v = ocr[src]
      if (v === undefined || v === null || v === '') return
      if (src === 'jenis_kelamin') v = normJK(v) || v
      data[target] = String(v)
    })
    if (ocr.alamat || ocr.rt || ocr.rw || ocr.kelurahan || ocr.kecamatan) {
      let al = String(ocr.alamat || '')
      if (ocr.rt) al += (al ? ' ' : '') + 'RT. ' + ocr.rt
      if (ocr.rw) al += ' RW. ' + ocr.rw
      if (ocr.kelurahan) al += ', ' + ocr.kelurahan
      if (ocr.kecamatan) al += ', ' + ocr.kecamatan
      data['Alamat Lengkap'] = al
    }
    if (!Object.keys(data).length) { setError('Tidak ada data yang bisa diterapkan.'); return }
    setBusy('terapkan')
    setError('')
    try {
      const res = await api.moduleWrite('updatePenduduk', { nik: row.NIK, data })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal memperbarui penduduk')
      toastSuccess(r.message || 'Data penduduk diperbarui dari KTP.')
      setNotice('Data penduduk diperbarui. Tutup lalu muat ulang tabel.')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function simpanFile(jenis) {
    if (!berkas) return
    setBusy(jenis)
    setError('')
    try {
      const res = jenis === 'ktp'
        ? await api.moduleWrite('simpanKtp', { nik: row.NIK, base64Data: berkas.base64 })
        : await api.moduleWrite('simpanFoto', { nik: row.NIK, base64Data: berkas.base64 })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan')
      toastSuccess(r.message || (jenis === 'ktp' ? 'File KTP tersimpan.' : 'Foto profil tersimpan.'))
      setNotice(r.message || 'Tersimpan.')
    } catch (e) {
      toastError(e.message || String(e))
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  const barisOcr = ocr
    ? Object.entries(ocr).filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
    : []

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 720 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>Scan KTP</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{row['Nama Lengkap/Panggilan']} · {row.NIK}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          {notice && <div className="alert-box info">{notice}</div>}

          <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
            {busy === 'ocr' ? <><i className="fas fa-spinner fa-spin"></i> Membaca KTP…</> : <><i className="fas fa-camera"></i> Pilih / Ambil Foto KTP</>}
            <input type="file" accept="image/*" capture="environment" style={{ display: 'none' }} onChange={pilihFile} disabled={!!busy} />
          </label>

          {berkas && (
            <div style={{ marginTop: 12 }}>
              <img src={berkas.dataUrl} alt="KTP" style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 8, border: '1px solid var(--border)' }} />
            </div>
          )}

          {ocr && (
            <div style={{ marginTop: 14 }}>
              <h4>Hasil AI (periksa dulu)</h4>
              <div className="table-wrapper" style={{ margin: 0, maxHeight: 260 }}>
                <table className="data-table">
                  <thead><tr><th>Field</th><th>Nilai</th></tr></thead>
                  <tbody>
                    {barisOcr.map(([k, v]) => (
                      <tr key={k}><td>{k.replace(/_/g, ' ')}</td><td>{String(v)}</td></tr>
                    ))}
                    {!barisOcr.length && <tr><td colSpan={2} className="empty">Tidak ada field terbaca.</td></tr>}
                  </tbody>
                </table>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button className="btn btn-primary" type="button" onClick={terapkan} disabled={!!busy}>
                  {busy === 'terapkan' ? <><i className="fas fa-spinner fa-spin"></i> Menerapkan…</> : <><i className="fas fa-check-double"></i> Terapkan ke Penduduk</>}
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-ghost" type="button" onClick={() => simpanFile('ktp')} disabled={!berkas || !!busy}>
            <i className="fas fa-id-card"></i> Simpan File KTP
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => simpanFile('foto')} disabled={!berkas || !!busy}>
            <i className="fas fa-image-portrait"></i> Jadikan Foto Profil
          </button>
        </div>
      </div>
    </div>
  )
}
