import { useEffect, useState } from 'react'
import { api } from './api.js'

const JENIS = ['BUMDes', 'LPMD', 'PKK', 'Karang Taruna', 'RT/RK', 'LPHD', 'Kelompok Tani', 'Lainnya']

export default function KapasitasForm() {
  const [indikator, setIndikator] = useState([])
  const [jawab, setJawab] = useState({})
  const [nama, setNama] = useState('')
  const [jenis, setJenis] = useState(JENIS[0])
  const [tanggal, setTanggal] = useState(() => new Date().toISOString().slice(0, 10))
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    api
      .moduleRead('kapasitasIndikator')
      .then((r) => {
        if (cancelled) return
        const list = Array.isArray(r.result) ? r.result : r.result?.data || []
        setIndikator(list)
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [])

  const total = indikator.length
  const tercentang = Object.values(jawab).filter(Boolean).length
  const skor = total ? Math.round((tercentang / total) * 100) : 0

  async function simpan() {
    if (!nama.trim()) {
      setError('Nama lembaga wajib diisi.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const detail = indikator.map((x) => ({ id: x.ID, nilai: jawab[x.ID] ? 1 : 0 }))
      const res = await api.moduleWrite('simpanKapasitas', {
        data: {
          nama_lembaga: nama.trim(),
          jenis_lembaga: jenis,
          tanggal,
          skor,
          total_indikator: total,
          detail_jawaban: JSON.stringify(detail),
        },
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan penilaian')
      setNotice(r.message || 'Penilaian kapasitas tersimpan.')
      setNama('')
      setJawab({})
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <div className="skeleton skeleton-card"></div>

  return (
    <div className="card" style={{ maxWidth: 860 }}>
      <h3><i className="fas fa-clipboard-check"></i> Penilaian Kapasitas Lembaga</h3>
      {error && <div className="alert-box err">{error}</div>}
      {notice && <div className="alert-box info">{notice}</div>}

      <div className="form-grid">
        <div className="form-field">
          <label>Nama Lembaga <span style={{ color: 'var(--danger)' }}>*</span></label>
          <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Contoh: BUMDes Sejahtera" />
        </div>
        <div className="form-field">
          <label>Jenis Lembaga</label>
          <select value={jenis} onChange={(e) => setJenis(e.target.value)}>
            {JENIS.map((j) => <option key={j}>{j}</option>)}
          </select>
        </div>
        <div className="form-field">
          <label>Tanggal Penilaian</label>
          <input type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
        </div>
      </div>

      <h4 style={{ marginTop: 14 }}>Checklist Indikator</h4>
      {!indikator.length && <p className="muted">Belum ada indikator kapasitas di sistem.</p>}
      {indikator.map((x, i) => (
        <label key={x.ID || i} className="checkbox-field" style={{ alignItems: 'flex-start' }}>
          <input type="checkbox" checked={!!jawab[x.ID]} onChange={(e) => setJawab((j) => ({ ...j, [x.ID]: e.target.checked }))} style={{ marginTop: 3 }} />
          <span>
            {x.PERTANYAAN || x.INDIKATOR || '-'}
            {x.KATEGORI && <span className="muted" style={{ display: 'block', fontSize: '0.72rem' }}>{x.KATEGORI}</span>}
          </span>
        </label>
      ))}

      <div style={{ marginTop: 12 }}>
        <div className="muted" style={{ fontSize: '0.8rem', marginBottom: 4 }}>Skor otomatis: {tercentang}/{total} indikator ({skor}%)</div>
        <div className="bar-track"><div className="bar-fill" style={{ width: skor + '%' }}></div></div>
      </div>

      <button className="btn btn-primary" type="button" onClick={simpan} disabled={busy || !total} style={{ marginTop: 14 }}>
        {busy ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Penilaian</>}
      </button>
    </div>
  )
}
