import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import { toastError, toastSuccess } from './ui.jsx'

const hariIni = () => new Date().toISOString().slice(0, 10)

export default function HargaInput() {
  const [komoditas, setKomoditas] = useState([])
  const [sumber, setSumber] = useState([])
  const [tanggal, setTanggal] = useState(hariIni())
  const [sumberId, setSumberId] = useState('')
  const [catatan, setCatatan] = useState('')
  const [harga, setHarga] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    Promise.allSettled([
      api.moduleRead('masterKomoditas', { status: 'Aktif' }),
      api.moduleRead('masterSumberHarga', { status: 'Aktif' }),
    ]).then(([k, s]) => {
      if (cancelled) return
      const kl = k.status === 'fulfilled' ? k.value.result : null
      const sl = s.status === 'fulfilled' ? s.value.result : null
      setKomoditas(Array.isArray(kl) ? kl : kl?.data || [])
      const daftarSumber = Array.isArray(sl) ? sl : sl?.data || []
      setSumber(daftarSumber)
      if (daftarSumber[0]) setSumberId(String(daftarSumber[0].ID))
      setLoading(false)
    })
    return () => { cancelled = true }
  }, [])

  const perKategori = useMemo(() => {
    const g = {}
    komoditas.forEach((k) => {
      const kat = k.KATEGORI || 'Lainnya'
      ;(g[kat] = g[kat] || []).push(k)
    })
    return Object.entries(g).sort(([a], [b]) => a.localeCompare(b))
  }, [komoditas])

  const jumlahTerisi = Object.values(harga).filter((v) => Number(v) > 0).length

  async function simpan() {
    setError('')
    setNotice('')
    if (!tanggal) { setError('Tanggal wajib diisi.'); return }
    if (!sumberId) { setError('Sumber harga wajib dipilih.'); return }
    const items = Object.entries(harga)
      .filter(([, v]) => Number(v) > 0)
      .map(([komoditas_id, v]) => ({ komoditas_id, harga: Number(v) }))
    if (!items.length) { setError('Isi minimal satu harga.'); return }
    setSaving(true)
    try {
      const res = await api.moduleWrite('simpanHargaMassal', {
        payload: { tanggal, sumber_id: sumberId, catatan, items },
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan harga')
      setNotice(r.message || `${items.length} harga tersimpan.`)
      toastSuccess('Harga komoditas tersimpan.')
      setHarga({})
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="skeleton skeleton-card"></div>

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Tanggal</label>
          <input className="filter-input" type="date" value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
        </div>
        <div className="filter-group grow">
          <label className="filter-label">Sumber Harga</label>
          <select className="filter-select" value={sumberId} onChange={(e) => setSumberId(e.target.value)}>
            <option value="">Pilih sumber…</option>
            {sumber.map((s) => <option key={s.ID} value={s.ID}>{s.NAMA}</option>)}
          </select>
        </div>
        <div className="filter-group grow">
          <label className="filter-label">Catatan</label>
          <input className="filter-input" value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Opsional" />
        </div>
        <div className="filter-actions">
          <button className="btn btn-primary" type="button" onClick={simpan} disabled={saving}>
            {saving ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Harga</>}
          </button>
        </div>
      </div>

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}
      {!sumber.length && <div className="alert-box err">Belum ada Sumber Harga aktif. Tambahkan di tab Master Sumber Harga.</div>}

      <div className="muted" style={{ fontSize: '0.8rem', marginBottom: 10 }}>
        {jumlahTerisi} harga terisi dari {komoditas.length} komoditas. Kosongkan yang tidak berubah.
      </div>

      {perKategori.map(([kat, list]) => (
        <div className="card" key={kat} style={{ marginBottom: 12 }}>
          <h3 style={{ fontSize: '0.95rem' }}>{kat}</h3>
          <div className="form-grid">
            {list.map((k) => (
              <div className="form-field" key={k.ID}>
                <label>{k.JENIS || k.NAMA} <span className="muted">({k.SATUAN || '-'})</span></label>
                <input
                  type="number"
                  min="0"
                  value={harga[k.ID] ?? ''}
                  placeholder="Harga"
                  onChange={(e) => setHarga((h) => ({ ...h, [k.ID]: e.target.value }))}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
      {!komoditas.length && <div className="empty-state"><i className="fas fa-box"></i><span className="state-title">Belum ada master komoditas aktif.</span></div>}
    </div>
  )
}
