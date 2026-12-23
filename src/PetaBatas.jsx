import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet-draw'
import { api } from './api.js'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

const WARNA = ['#C9A227', '#1E3A5F', '#059669', '#DC2626', '#7C3AED', '#0284C7']

export default function PetaBatas() {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const drawnRef = useRef(null)
  const batasLayerRef = useRef(null)
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState(null)

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('batasWilayah')
      const r = res.result
      setList(Array.isArray(r) ? r : r?.data || [])
    } catch (e) {
      setError(e.message || String(e))
      setList([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  useEffect(() => {
    if (!elRef.current || mapRef.current) return
    const map = L.map(elRef.current).setView([2.11, 117.8], 12)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: '&copy; Esri', maxZoom: 19 }).addTo(map)
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 }).addTo(map)
    L.control.scale({ imperial: false, position: 'bottomright' }).addTo(map)

    const drawn = new L.FeatureGroup()
    drawn.addTo(map)
    drawnRef.current = drawn

    map.addControl(
      new L.Control.Draw({
        position: 'topright',
        draw: {
          polygon: { allowIntersection: false, shapeOptions: { color: '#C9A227', weight: 3, fillOpacity: 0.25 } },
          marker: false, circle: false, circlemarker: false, polyline: false, rectangle: false,
        },
        edit: { featureGroup: drawn, remove: false },
      }),
    )

    map.on(L.Draw.Event.CREATED, (e) => {
      drawn.clearLayers()
      drawn.addLayer(e.layer)
      const geo = e.layer.toGeoJSON()
      setForm({
        geojson: JSON.stringify(geo.geometry || geo),
        nama: '',
        tipe: 'Kampung',
        warna: WARNA[0],
        keterangan: '',
      })
    })

    mapRef.current = map
    const tInvalidate = setTimeout(() => {
      if (mapRef.current === map) map.invalidateSize()
    }, 250)
    return () => {
      clearTimeout(tInvalidate)
      try { map.stop() } catch (_e) {}
      map.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (batasLayerRef.current) map.removeLayer(batasLayerRef.current)
    const g = L.featureGroup()
    list.forEach((b) => {
      try {
        const geo = typeof b.GEOJSON === 'string' ? JSON.parse(b.GEOJSON) : b.GEOJSON
        if (!geo) return
        L.geoJSON(geo, { style: { color: b.WARNA || '#3b82f6', weight: 2.5, fillOpacity: 0.16 } })
          .bindTooltip(String(b.NAMA || ''), { sticky: true })
          .addTo(g)
      } catch (_e) { /* poligon rusak dilewati */ }
    })
    g.addTo(map)
    batasLayerRef.current = g
    try {
      const bd = g.getBounds()
      if (bd.isValid()) map.fitBounds(bd, { padding: [30, 30], maxZoom: 16 })
    } catch (_e) { /* abaikan */ }
  }, [list])

  async function simpan() {
    if (!form?.nama?.trim()) {
      setError('Nama wilayah wajib diisi.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await api.moduleWrite('tambahBatasWilayah', {
        data: { nama: form.nama.trim(), tipe: form.tipe, geojson: form.geojson, warna: form.warna, keterangan: form.keterangan },
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan batas wilayah')
      toastSuccess(r.message || 'Batas wilayah disimpan.')
      setForm(null)
      if (drawnRef.current) drawnRef.current.clearLayers()
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function hapus(id, nama) {
    if (!(await confirmDialog({ title: 'Hapus Batas Wilayah', message: `Hapus poligon "${nama}"?`, type: 'danger', confirmText: 'Ya, Hapus' }))) return
    try {
      const res = await api.moduleWrite('hapusBatasWilayah', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      toastSuccess('Batas wilayah dihapus.')
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    }
  }

  return (
    <div className="two-col" style={{ alignItems: 'start' }}>
      <div>
        <div className="alert-box info" style={{ marginBottom: 10 }}>
          <i className="fas fa-draw-polygon"></i> Klik ikon poligon di kanan atas peta, gambar batas wilayah, lalu isi nama dan simpan.
        </div>
        {error && <div className="alert-box err">{error}</div>}
        <div ref={elRef} style={{ height: 520, borderRadius: 'var(--r)', border: '1px solid var(--border)', overflow: 'hidden' }}></div>
      </div>

      <div className="card">
        <h3><i className="fas fa-layer-group"></i> Batas Wilayah Tersimpan</h3>
        {loading && <div className="skeleton skeleton-card"></div>}
        {!loading && !list.length && <p className="muted">Belum ada poligon batas wilayah.</p>}
        {list.map((b) => (
          <div className="activity" key={b.ID} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div>
              <strong><i className="fas fa-draw-polygon" style={{ color: b.WARNA || 'var(--primary)', marginRight: 6 }}></i>{b.NAMA}</strong>
              <div className="muted" style={{ fontSize: '0.75rem' }}>{b.TIPE || '-'} · {b.KETERANGAN || 'Tanpa keterangan'}</div>
            </div>
            <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus" onClick={() => hapus(b.ID, b.NAMA)}>
              <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
            </button>
          </div>
        ))}
      </div>

      {form && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && !busy && setForm(null)}>
          <div className="modal-dialog" style={{ maxWidth: 520 }}>
            <div className="modal-header">
              <h3>Simpan Batas Wilayah</h3>
              <button type="button" className="modal-close" onClick={() => setForm(null)} disabled={busy}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-field">
                <label>Nama Wilayah <span style={{ color: 'var(--danger)' }}>*</span></label>
                <input value={form.nama} onChange={(e) => setForm((f) => ({ ...f, nama: e.target.value }))} placeholder="Contoh: Kampung Pegat Batumbuk" />
              </div>
              <div className="form-field">
                <label>Tipe</label>
                <select value={form.tipe} onChange={(e) => setForm((f) => ({ ...f, tipe: e.target.value }))}>
                  {['Kampung', 'RT', 'Dusun', 'Kawasan', 'Lainnya'].map((x) => <option key={x}>{x}</option>)}
                </select>
              </div>
              <div className="form-field">
                <label>Warna Poligon</label>
                <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                  {WARNA.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, warna: w }))}
                      style={{ width: 30, height: 30, borderRadius: '50%', background: w, border: form.warna === w ? '3px solid var(--text-primary)' : '2px solid var(--border)' }}
                      aria-label={`Warna ${w}`}
                    />
                  ))}
                </div>
              </div>
              <div className="form-field">
                <label>Keterangan</label>
                <textarea rows={2} value={form.keterangan} onChange={(e) => setForm((f) => ({ ...f, keterangan: e.target.value }))} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setForm(null)} disabled={busy}>Batal</button>
              <button className="btn btn-primary" type="button" onClick={simpan} disabled={busy}>
                {busy ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Poligon</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
