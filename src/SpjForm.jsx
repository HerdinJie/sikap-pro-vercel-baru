import { useEffect, useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const JENIS_DOK = [
  'SPTB (Surat Pernyataan Tanggung Jawab Belanja)',
  'BAHP (Berita Acara Hasil Pekerjaan)',
  'BAST (Berita Acara Serah Terima)',
  'Nota Dinas',
  'Kwitansi Pembayaran',
  'Nota / Faktur Toko',
  'SPK (Surat Perintah Kerja)',
  'Bukti Setor Pajak',
  'Dokumentasi 0%', 'Dokumentasi 40%', 'Dokumentasi 80%', 'Dokumentasi 100%',
  'Daftar Hadir / Tanda Terima',
  'Lainnya',
]

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

let rowSeq = 0
const barisBaru = (init = {}) => ({ key: ++rowSeq, jenis: init.jenis || JENIS_DOK[0], url: init.url || '', ket: init.ket || '', status: init.url ? 'ok' : '' })

export default function SpjForm({ row, onClose, onSaved }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10))
  const [nominal, setNominal] = useState(String(row?.NILAI_BAYAR || row?.NOMINAL || ''))
  const [rows, setRows] = useState([barisBaru()])
  const [spjId, setSpjId] = useState('')
  const [checklist, setChecklist] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    async function muat() {
      setLoading(true)
      try {
        const [spjRes, cekRes] = await Promise.allSettled([
          api.moduleRead('spjBySpp', { id: row.ID }),
          api.moduleRead('spjChecklist', { id: row.ID }),
        ])
        if (cancelled) return
        if (spjRes.status === 'fulfilled') {
          const d = spjRes.value?.result || {}
          const spj = Array.isArray(d) ? d[0] : d.data || d
          if (spj && (spj.ID || spj.TANGGAL_SPJ)) {
            setSpjId(String(spj.ID || ''))
            if (spj.TANGGAL_SPJ) setTanggal(String(spj.TANGGAL_SPJ).slice(0, 10))
            if (spj.NOMINAL_REALISASI) setNominal(String(spj.NOMINAL_REALISASI))
            if (Array.isArray(spj.dokumen) && spj.dokumen.length) {
              setRows(spj.dokumen.map((x) => barisBaru({ jenis: x.JENIS_DOKUMEN, url: x.FILE_URL, ket: x.KETERANGAN })))
            }
          }
        }
        if (cekRes.status === 'fulfilled') {
          const c = cekRes.value?.result
          setChecklist(Array.isArray(c?.data) ? c.data : Array.isArray(c) ? c : null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    muat()
    return () => {
      cancelled = true
    }
  }, [row.ID])

  function ubah(key, patch) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  }

  async function pilihFile(r, file) {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      ubah(r.key, { status: 'err' })
      setError('Ukuran file maksimal 5 MB.')
      return
    }
    if (!['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      ubah(r.key, { status: 'err' })
      setError('Hanya PDF, JPG, atau PNG.')
      return
    }
    ubah(r.key, { status: 'upload' })
    setError('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const res = await api.moduleWrite('uploadDrive', {
        base64Data: dataUrl,
        fileName: `${String(row.NO_SPP || 'SPJ').replace(/[^\w-]+/g, '_')}_${Date.now()}_${file.name}`,
        mimeType: file.type,
      })
      const r2 = res.result || {}
      if (r2.success === false || !r2.url) throw new Error(r2.message || 'Upload gagal')
      ubah(r.key, { url: r2.url, status: 'ok' })
      setNotice('Dokumen terunggah.')
    } catch (e) {
      ubah(r.key, { status: 'err' })
      setError('Upload gagal: ' + (e.message || e))
    }
  }

  async function simpan() {
    if (!tanggal) {
      setError('Tanggal SPJ wajib diisi.')
      return
    }
    const dok = rows.filter((r) => r.url)
    if (!dok.length) {
      setError('Minimal 1 dokumen wajib diunggah.')
      return
    }
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('simpanSPJ', {
        headerData: {
          id: spjId,
          spp_id: row.ID,
          tanggal_spj: tanggal,
          nominal_realisasi: Number(nominal) || 0,
        },
        dokumenData: dok.map((r) => ({ jenis_dokumen: r.jenis, file_url: r.url, keterangan: r.ket })),
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan SPJ')
      setNotice(r.message || 'SPJ tersimpan.')
      if (onSaved) onSaved()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 860 }}>
        <div className="modal-header">
          <h3><i className="fas fa-file-invoice"></i> Input SPJ</h3>
          <button type="button" className="modal-close" onClick={onClose} disabled={saving}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="alert-box info" style={{ marginBottom: 14 }}>
            SPP <strong>{row.NO_SPP || '-'}</strong> · {row.URAIAN || '-'} · Nilai {fmtRp(row.NILAI_BAYAR || row.NOMINAL)}
          </div>

          {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
          {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : (
            <>
              <div className="form-grid">
                <div className="form-field">
                  <label>Tanggal SPJ <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
                </div>
                <div className="form-field">
                  <label>Nominal Realisasi (Rp) <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input type="number" value={nominal} onChange={(e) => setNominal(e.target.value)} />
                </div>
              </div>

              {checklist && checklist.length > 0 && (
                <div className="card" style={{ marginTop: 14 }}>
                  <h3 style={{ fontSize: '0.95rem' }}><i className="fas fa-clipboard-check"></i> Checklist Kelengkapan</h3>
                  <ul className="spj-checklist">
                    {checklist.filter((c) => c.wajib !== false).map((c, i) => (
                      <li key={i} className={c.sudahAda ? 'ok' : 'miss'}>
                        <i className={`fas ${c.sudahAda ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
                        {c.nama}
                        <span className="muted">{c.sudahAda ? ' (sudah diunggah)' : ' (belum ada)'}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="card" style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <h3 style={{ fontSize: '0.95rem', margin: 0 }}><i className="fas fa-paperclip"></i> Dokumen SPJ</h3>
                  <button className="btn btn-ghost" type="button" onClick={() => setRows((rs) => [...rs, barisBaru()])}>
                    <i className="fas fa-plus"></i> Tambah Dokumen
                  </button>
                </div>

                {rows.map((r) => (
                  <div className="spj-dok-row" key={r.key}>
                    <select value={r.jenis} onChange={(e) => ubah(r.key, { jenis: e.target.value })}>
                      {JENIS_DOK.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png"
                      onChange={(e) => {
                        pilihFile(r, e.target.files?.[0])
                        e.target.value = ''
                      }}
                    />
                    {r.status === 'upload' && <span className="muted"><i className="fas fa-spinner fa-spin"></i></span>}
                    {r.status === 'ok' && r.url && (
                      <a href={r.url} target="_blank" rel="noreferrer" className="ok" style={{ fontSize: '0.75rem' }}>
                        <i className="fas fa-check-circle"></i> Buka
                      </a>
                    )}
                    {r.status === 'err' && <span className="err" style={{ fontSize: '0.75rem' }}>Gagal</span>}
                    <input type="text" placeholder="Keterangan" value={r.ket} onChange={(e) => ubah(r.key, { ket: e.target.value })} />
                    <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus baris" onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>
                      <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose} disabled={saving}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={simpan} disabled={saving || loading}>
            {saving ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan SPJ</>}
          </button>
        </div>
      </div>
    </div>
  )
}
