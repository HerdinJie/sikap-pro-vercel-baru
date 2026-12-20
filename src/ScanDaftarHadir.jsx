import { useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const norm = (v) => String(v || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

export default function ScanDaftarHadir({ programId, onClose, onDone }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [nama, setNama] = useState('')
  const [baris, setBaris] = useState([])
  const [pilih, setPilih] = useState({})
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function pilihFile(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 8 * 1024 * 1024) { setError('Ukuran file maksimal 8 MB.'); return }
    setError('')
    setBaris([])
    setPilih({})
    setNama(file.name)
    setBusy('baca')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const res = await api.moduleRead('bacaDaftarHadir', { base64Data: dataUrl.split(',')[1], mimeType: file.type || 'image/jpeg' })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca daftar hadir')
      const arr = Array.isArray(r.data) ? r.data : Array.isArray(r.nama) ? r.nama : r.data?.daftar || []
      const namaList = arr.map((x) => (typeof x === 'string' ? x : x.nama || x.NAMA || '')).map((x) => String(x).trim()).filter(Boolean)
      if (!namaList.length) throw new Error('Tidak ada nama terbaca dari dokumen.')
      setBaris(namaList.map((n) => ({ nama: n, status: 'belum', nik: '', namaSistem: '' })))
      setNotice(`${namaList.length} nama terbaca. Klik "Cocokkan Nama" untuk mencocokkan ke data warga.`)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy('')
    }
  }

  async function cocokkan() {
    if (!baris.length) return
    setBusy('cocok')
    setError('')
    setNotice('')
    const hasil = []
    const pilihBaru = {}
    for (let i = 0; i < baris.length; i++) {
      const b = baris[i]
      try {
        const res = await api.moduleRead('cariWargaProgram', { keyword: b.nama })
        const r = res.result
        const arr = Array.isArray(r) ? r : r?.data || []
        const exact = arr.find((x) => norm(x.nama || x.NAMA || x['Nama Lengkap/Panggilan']) === norm(b.nama))
        const pakai = exact || arr[0]
        if (pakai) {
          const nik = String(pakai.nik || pakai.NIK || '')
          const namaSistem = String(pakai.nama || pakai.NAMA || pakai['Nama Lengkap/Panggilan'] || '')
          hasil.push({ ...b, status: exact ? 'cocok' : 'mirip', nik, namaSistem })
          pilihBaru[i] = !!exact
        } else {
          hasil.push({ ...b, status: 'tidak', nik: '', namaSistem: '' })
        }
      } catch (_e) {
        hasil.push({ ...b, status: 'tidak', nik: '', namaSistem: '' })
      }
    }
    setBaris(hasil)
    setPilih(pilihBaru)
    setBusy('')
    setNotice('Pencocokan selesai. Periksa hasil sebelum impor.')
  }

  async function impor() {
    const target = baris.map((b, i) => ({ b, i })).filter(({ b, i }) => pilih[i] && b.nik)
    if (!target.length) { setError('Pilih minimal satu baris yang punya NIK.'); return }
    setBusy('impor')
    setError('')
    let sukses = 0
    let gagal = 0
    const today = new Date().toISOString().slice(0, 10)
    for (const { b } of target) {
      try {
        const res = await api.moduleWrite('tambahPenerima', { data: { program_id: programId, nik: b.nik, kegiatan_id: '', tanggal: today, manfaat: '', keterangan: 'Impor AI daftar hadir' } })
        const r = res.result || {}
        if (r.success === false) gagal++
        else sukses++
      } catch (_e) {
        gagal++
      }
    }
    setBusy('')
    setNotice(`Impor selesai: ${sukses} berhasil${gagal ? `, ${gagal} gagal` : ''}.`)
    if (onDone) onDone()
  }

  const jumlahDipilih = Object.values(pilih).filter(Boolean).length

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 820 }}>
        <div className="modal-header">
          <h3><i className="fas fa-file-image"></i> Impor Daftar Hadir AI</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          {notice && <div className="alert-box info">{notice}</div>}
          <label className="btn btn-primary" style={{ margin: 0, cursor: 'pointer' }}>
            {busy === 'baca' ? <><i className="fas fa-spinner fa-spin"></i> Membaca…</> : <><i className="fas fa-camera"></i> Unggah Foto/PDF Daftar Hadir</>}
            <input type="file" accept="image/*,application/pdf" style={{ display: 'none' }} onChange={pilihFile} disabled={!!busy} />
          </label>
          {nama && <div className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>{nama}</div>}

          {baris.length > 0 && (
            <>
              <div style={{ display: 'flex', gap: 8, margin: '10px 0', flexWrap: 'wrap' }}>
                <button className="btn btn-ghost" type="button" onClick={cocokkan} disabled={!!busy}>
                  {busy === 'cocok' ? <><i className="fas fa-spinner fa-spin"></i> Mencocokkan…</> : <><i className="fas fa-users-viewfinder"></i> Cocokkan Nama</>}
                </button>
                <button className="btn btn-primary" type="button" onClick={impor} disabled={!!busy || !jumlahDipilih}>
                  {busy === 'impor' ? <><i className="fas fa-spinner fa-spin"></i> Mengimpor…</> : <><i className="fas fa-file-import"></i> Impor {jumlahDipilih} Terpilih</>}
                </button>
              </div>
              <div className="table-wrapper" style={{ margin: 0, maxHeight: 320 }}>
                <table className="data-table">
                  <thead><tr><th style={{ width: 34 }}></th><th>Nama di Dokumen</th><th>Hasil Cocok</th><th>Status</th></tr></thead>
                  <tbody>
                    {baris.map((b, i) => (
                      <tr key={i}>
                        <td><input type="checkbox" checked={!!pilih[i]} disabled={!b.nik} onChange={(e) => setPilih((x) => ({ ...x, [i]: e.target.checked }))} /></td>
                        <td>{b.nama}</td>
                        <td>{b.namaSistem || '—'}{b.nik ? <div className="muted" style={{ fontSize: '0.72rem' }}>{b.nik}</div> : null}</td>
                        <td>
                          <span className={`badge-soft ${b.status === 'cocok' ? 'green' : b.status === 'mirip' ? 'gold' : b.status === 'tidak' ? 'red' : ''}`}>
                            {b.status === 'cocok' ? 'Cocok' : b.status === 'mirip' ? 'Mirip' : b.status === 'tidak' ? 'Tidak ditemukan' : 'Belum'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
