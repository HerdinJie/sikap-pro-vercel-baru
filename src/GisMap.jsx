import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet.markercluster'
import { api } from './api.js'

// Port dari Script_GIS.html (SIKAP-PRO GAS): Leaflet + marker cluster,
// layer toggle, filter spasial, choropleth, dan popup berfoto.
const LAYER_DEFS = [
  { id: 'pembangunan', label: 'Pembangunan', icon: 'fa-hard-hat', color: '#8B5CF6' },
  { id: 'pengaduan', label: 'Pengaduan Warga', icon: 'fa-comment-dots', color: '#DC2626' },
  { id: 'aset_desa', label: 'Aset Desa', icon: 'fa-building', color: '#1E3A5F' },
  { id: 'aset_warga', label: 'Aset Warga', icon: 'fa-home', color: '#059669' },
  { id: 'umkm', label: 'UMKM', icon: 'fa-store', color: '#C9A227' },
  { id: 'bencana', label: 'Rawan Bencana', icon: 'fa-triangle-exclamation', color: '#DC2626' },
]

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function driveThumb(url) {
  const src = String(url || '')
  if (!src) return ''
  if (src.indexOf('drive.google.com') !== -1) {
    const m = src.match(/\/d\/([a-zA-Z0-9_-]+)/)
    if (m && m[1]) return 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w400'
  }
  return src
}

function fotoPopup(url, placeholder) {
  const src = driveThumb(url)
  if (!src) {
    return `<div class="popup-img" style="display:flex;align-items:center;justify-content:center;border:1px dashed var(--border);color:var(--text-muted);font-size:12px;"><i class="fas fa-camera" style="margin-right:6px;"></i>${esc(placeholder || 'Tidak ada foto')}</div>`
  }
  return `<img class="popup-img" alt="" src="${esc(src)}" onerror="this.style.display='none'" />`
}

function popupHtml(kind, color, title, rows, fotoUrl, fotoPlaceholder) {
  const rowsHtml = rows
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `<div class="popup-row"><span>${esc(k)}</span><strong>${esc(v)}</strong></div>`)
    .join('')
  return `<div style="min-width:220px;max-width:280px;">
    ${fotoPopup(fotoUrl, fotoPlaceholder)}
    <div class="popup-kind" style="color:${color}">${esc(kind)}</div>
    <div style="font-size:14px;font-weight:800;color:var(--text-primary);line-height:1.3;margin-bottom:8px;">${esc(title)}</div>
    ${rowsHtml}
  </div>`
}

function markerIcon(icon, color, size = 30) {
  return L.divIcon({
    className: 'custom-map-icon',
    html: `<div style="background:${color};color:#fff;border-radius:${icon === 'fa-hard-hat' ? '8px' : '50%'};width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 5px rgba(0,0,0,.4);font-size:${size / 2.4}px;"><i class="fas ${icon}"></i></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  })
}

function normCoord(m) {
  const lat = parseFloat(m.lat)
  const lng = parseFloat(m.lng)
  if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat === 0 && lng === 0)) return null
  return [lat, lng]
}

function normalizeSimple(result) {
  // Bentuk umum: { success, data: [...] } atau data berkategori { rumah: [...], lahan: [...] }
  const data = result && result.data !== undefined ? result.data : result
  const out = {}
  if (Array.isArray(data)) {
    out.aset = data
  } else if (data && typeof data === 'object') {
    Object.keys(data).forEach((k) => {
      if (Array.isArray(data[k])) out[k] = data[k]
    })
    if (!Object.keys(out).length && data.success !== undefined) out.aset = []
  }
  return out
}

export default function GisMap({ read, simple = false, pdf = false }) {
  const elRef = useRef(null)
  const mapRef = useRef(null)
  const layersRef = useRef({})
  const polygonsRef = useRef(null)
  const [panelOpen, setPanelOpen] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [counts, setCounts] = useState({})
  const [visible, setVisible] = useState(() => Object.fromEntries(LAYER_DEFS.map((l) => [l.id, true])))
  const [choro, setChoro] = useState('none')
  const [choroData, setChoroData] = useState([])
  const [info, setInfo] = useState(null)
  const [summary, setSummary] = useState({ totalPenduduk: 0, totalKK: 0, laki: 0, perempuan: 0 })
  const rawRef = useRef({})

  // Init peta sekali.
  useEffect(() => {
    if (!elRef.current || mapRef.current) return
    const map = L.map(elRef.current, { zoomControl: false }).setView([2.11, 117.8], 12)
    L.control.zoom({ position: 'bottomleft' }).addTo(map)
    const satelit = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri', maxZoom: 19 },
    )
    const labels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19 },
    )
    const hybrid = L.layerGroup([satelit, labels]).addTo(map)
    const jalan = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OSM', maxZoom: 19 })
    L.control.layers({ 'Satelit + Label': hybrid, 'Peta Jalan': jalan }, null, { position: 'topright', collapsed: true }).addTo(map)
    L.control.scale({ imperial: false, position: 'bottomright' }).addTo(map)
    mapRef.current = map
    const tInvalidate = setTimeout(() => {
      if (mapRef.current === map) map.invalidateSize()
    }, 250)
    return () => {
      clearTimeout(tInvalidate)
      // Hentikan animasi pan/zoom sebelum remove(); jika tidak, Leaflet masih
      // mengakses _leaflet_pos pada _mapPane yang sudah dihapus dari DOM.
      try { map.stop() } catch (_e) {}
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Ambil data.
  useEffect(() => {
    if (!read || !read.module) {
      setLoading(false)
      setError('Konfigurasi peta belum lengkap (modul data tidak diatur).')
      return
    }
    let cancelled = false
    setLoading(true)
    setError('')
    // Choropleth dijalankan paralel dengan layer utama agar tidak menambah latensi berurutan.
    const choroP = simple ? null : api.moduleRead('gisChoropleth')
    if (choroP) choroP.catch(() => {}) // cegah unhandled rejection bila gisPeta gagal lebih dulu
    api
      .moduleRead(read.module, { page: 1, limit: 25 })
      .then((res) => {
        if (cancelled) return
        const result = res?.result
        if (simple) {
          rawRef.current = normalizeSimple(result)
        } else {
          // Backend membungkus layer di dalam { success, data: {...} }.
          const isi = (result && result.data) ? result.data : (result || {})
          rawRef.current = {
            pembangunan: isi.pembangunan || [],
            pengaduan: isi.pengaduan || [],
            aset_desa: isi.aset_desa || [],
            aset_warga: isi.aset_warga || [],
            umkm: isi.umkm || [],
            bencana: isi.bencana || [],
          }
          return choroP
        }
      })
      .then((choroRes) => {
        if (cancelled || !choroRes) return
        const r = choroRes.result
        const list = Array.isArray(r) ? r : Array.isArray(r?.data) ? r.data : []
        setChoroData(list)
        if (r?.globalStats) {
          setSummary({
            totalPenduduk: r.globalStats.totalPenduduk || 0,
            totalKK: r.globalStats.totalKK || 0,
            laki: r.globalStats.laki || 0,
            perempuan: r.globalStats.perempuan || 0,
          })
        }
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [read.module, simple])

  // Render marker layers setiap data/visibility berubah.
  useEffect(() => {
    const map = mapRef.current
    if (!map || loading) return

    Object.keys(layersRef.current).forEach((k) => {
      if (layersRef.current[k]) map.removeLayer(layersRef.current[k])
    })
    layersRef.current = {}
    const nextCounts = {}

    const addLayer = (id, group) => {
      layersRef.current[id] = group
      if (visible[id]) group.addTo(map)
      nextCounts[id] = group.getLayers ? group.getLayers().length : 0
    }

    if (simple) {
      const defs = [
        { id: 'aset', label: 'Aset', icon: 'fa-map-marker-alt', color: '#059669' },
        { id: 'rumah', label: 'Rumah', icon: 'fa-home', color: '#059669' },
        { id: 'lahan', label: 'Lahan', icon: 'fa-seedling', color: '#D97706' },
        { id: 'tambak', label: 'Tambak', icon: 'fa-water', color: '#0284C7' },
        { id: 'ternak', label: 'Ternak', icon: 'fa-paw', color: '#8B5CF6' },
        { id: 'transportasi', label: 'Transportasi', icon: 'fa-ship', color: '#1E3A5F' },
        { id: 'alat', label: 'Alat', icon: 'fa-toolbox', color: '#C9A227' },
      ]
      Object.keys(rawRef.current).forEach((key) => {
        const rows = rawRef.current[key] || []
        const def = defs.find((d) => d.id === key.toLowerCase()) || { label: key, icon: 'fa-map-marker-alt', color: '#059669' }
        const group = L.featureGroup()
        rows.forEach((m) => {
          const c = normCoord(m)
          if (!c) return
          const nama = m.nama || m.Nama || m.pemilik || m.tipe || key
          const rowsInfo = Object.keys(m)
            .filter((k) => !['lat', 'lng', 'foto_url', 'geojson', 'warna'].includes(k) && m[k] !== '' && typeof m[k] !== 'object')
            .slice(0, 5)
            .map((k) => [k.replace(/_/g, ' '), m[k]])
          group.addLayer(
            L.marker(c, { icon: markerIcon(def.icon, def.color, 28) }).bindPopup(
              popupHtml(def.label, def.color, nama, rowsInfo, m.foto_url, 'Foto belum ada'),
              { maxWidth: 300 },
            ),
          )
        })
        addLayer(key, group)
      })
    } else {
      const raw = rawRef.current
      const build = (id, rows, icon, color, kind, mapper) => {
        const group = typeof L.markerClusterGroup === 'function' ? L.markerClusterGroup({ maxClusterRadius: 40 }) : L.featureGroup()
        rows.forEach((m) => {
          const c = normCoord(m)
          if (!c) return
          const { title, rowsInfo, foto, placeholder } = mapper(m)
          group.addLayer(
            L.marker(c, { icon: markerIcon(icon, color) }).bindPopup(
              popupHtml(kind, color, title, rowsInfo, foto, placeholder),
              { maxWidth: 300 },
            ),
          )
        })
        addLayer(id, group)
      }

      build('pembangunan', raw.pembangunan, 'fa-hard-hat', '#8B5CF6', 'PEMBANGUNAN', (m) => ({
        title: m.nama,
        foto: m.foto_selesai || m.foto_75 || m.foto_50 || m.foto_25 || m.foto_mulai,
        placeholder: 'Belum ada foto progress',
        rowsInfo: [['Progres', m.progress != null ? m.progress + '%' : ''], ['Pagu', m.pagu != null ? 'Rp ' + Number(m.pagu).toLocaleString('id-ID') : '']],
      }))
      build('pengaduan', raw.pengaduan, 'fa-comment-dots', '#DC2626', 'PENGADUAN WARGA', (m) => ({
        title: m.subjek,
        foto: m.foto_url,
        placeholder: 'Foto bukti belum ada',
        rowsInfo: [['Status', m.status], ['Pelapor', m.pelapor]],
      }))
      build('aset_desa', raw.aset_desa, 'fa-building', '#1E3A5F', 'ASET DESA', (m) => ({
        title: m.nama,
        foto: m.foto_url,
        placeholder: 'Foto aset belum ada',
        rowsInfo: [['Kategori', m.kategori], ['Nilai', m.nilai != null ? 'Rp ' + Number(m.nilai).toLocaleString('id-ID') : '']],
      }))
      build('aset_warga', raw.aset_warga, 'fa-home', '#059669', 'ASET WARGA', (m) => ({
        title: m.nama,
        foto: m.foto_url,
        placeholder: 'Foto aset belum ada',
        rowsInfo: [['Tipe', m.tipe], ['Detail', m.detail]],
      }))
      build('umkm', raw.umkm, 'fa-store', '#C9A227', 'UMKM', (m) => ({
        title: m.nama,
        rowsInfo: [['Pemilik', m.pemilik], ['Jenis', m.jenis]],
      }))
      build('bencana', raw.bencana, 'fa-triangle-exclamation', '#DC2626', 'RAWAN BENCANA', (m) => ({
        title: m.jenis,
        foto: m.foto_url,
        placeholder: 'Foto bencana belum ada',
        rowsInfo: [['Risiko', m.risiko], ['Lokasi', m.lokasi]],
      }))
    }

    setCounts(nextCounts)

    // Fit bounds jika data masuk akal.
    const bounds = L.latLngBounds()
    let has = false
    Object.values(layersRef.current).forEach((layer) => {
      try {
        const b = layer.getBounds()
        if (b.isValid() && b.getNorth() - b.getSouth() < 5 && b.getEast() - b.getWest() < 5) {
          bounds.extend(b)
          has = true
        }
      } catch (_e) {}
    })
    if (has && bounds.isValid()) map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 })
    else map.setView([2.11, 117.8], 12)
  }, [loading, visible, simple])

  // Choropleth poligon.
  useEffect(() => {
    const map = mapRef.current
    if (!map || loading || simple) return
    if (polygonsRef.current) map.removeLayer(polygonsRef.current)

    const isNone = choro === 'none'
    let max = 0
    choroData.forEach((d) => {
      const v = Number(d[choro]) || 0
      if (v > max) max = v
    })
    const color = (v) => {
      if (!v || isNone) return null
      const ratio = v / max
      if (ratio > 0.75) return '#DC2626'
      if (ratio > 0.5) return '#D97706'
      if (ratio > 0.25) return '#C9A227'
      return '#059669'
    }

    const group = L.featureGroup()
    choroData.forEach((item) => {
      try {
        const geo = typeof item.geojson === 'string' ? JSON.parse(item.geojson) : item.geojson
        const fill = color(item[choro])
        const layer = L.geoJSON(geo, {
          style: { color: item.warna || '#3b82f6', fillColor: fill, fillOpacity: fill ? 0.7 : 0.1, weight: 2 },
          onEachFeature: (_f, lyr) => {
            lyr.bindTooltip(`<strong>${esc(item.nama)}</strong>${isNone ? '' : '<br>' + esc(choro) + ': ' + esc(item[choro])}`, { sticky: true })
            lyr.on('click', () => {
              setInfo({ nama: item.nama, penduduk: item.penduduk, umkm: item.umkm, rtlh: item.rtlh, stunting: item.stunting })
            })
          },
        })
        const b = layer.getBounds()
        if (b.isValid() && b.getNorth() - b.getSouth() < 5 && b.getEast() - b.getWest() < 5) group.addLayer(layer)
      } catch (_e) {}
    })
    group.addTo(map)
    polygonsRef.current = group
  }, [choro, choroData, loading, simple])

  const legend = (() => {
    if (choro === 'none') return null
    const vals = choroData.map((d) => Number(d[choro]) || 0)
    return { max: Math.max(0, ...vals) }
  })()

  return (
    <div className="map-shell">
      <div className="map-canvas" ref={elRef} />

      {!panelOpen && (
        <button className="map-toggle-float" type="button" onClick={() => setPanelOpen(true)} title="Buka kontrol peta">
          <i className="fas fa-bars"></i>
        </button>
      )}

      <div className={`map-panel ${panelOpen ? '' : 'hidden'}`}>
        {pdf && (
          <button className="btn btn-primary" type="button" style={{ minHeight: 32, fontSize: '0.76rem' }}
            onClick={async () => {
              try {
                const res = await api.moduleWrite('gisPdf', {})
                const r = res.result || {}
                if (r.success === false) throw new Error(r.message || 'Gagal membuat PDF')
                if (r.url) window.open(r.url, '_blank')
                else if (r.base64) {
                  const bin = atob(r.base64); const arr = new Uint8Array(bin.length)
                  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
                  const u = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }))
                  window.open(u, '_blank'); setTimeout(() => URL.revokeObjectURL(u), 120000)
                }
              } catch (e) { setError(e.message || String(e)) }
            }}>
            <i className="fas fa-file-pdf"></i> Cetak Laporan PDF
          </button>
        )}
        <div className="map-panel-title">
          <span><i className="fas fa-map"></i> Kontrol Peta</span>
          <button className="btn btn-ghost" style={{ padding: '2px 8px', minHeight: 26 }} type="button" aria-label="Tutup panel peta" title="Tutup panel peta" onClick={() => setPanelOpen(false)}>
            <i className="fas fa-chevron-left"></i>
          </button>
        </div>

        {error && <div className="alert-box err">{error}</div>}
        {loading && <div className="muted" style={{ fontSize: '0.8rem' }}><i className="fas fa-spinner fa-spin"></i> Memuat data spasial…</div>}

        <div>
          <div className="muted" style={{ fontWeight: 800, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--border)', paddingBottom: 6, marginBottom: 8 }}>
            Layer Data
          </div>
          {(simple
            ? Object.keys(counts).map((id) => ({ id, label: id, icon: 'fa-map-marker-alt' }))
            : LAYER_DEFS
          ).map((l) => (
            <label className="map-layer-row" key={l.id}>
              <input
                type="checkbox"
                checked={visible[l.id] !== false}
                onChange={(ev) => setVisible((v) => ({ ...v, [l.id]: ev.target.checked }))}
              />
              <i className={`fas ${l.icon}`}></i>
              <span style={{ flex: 1, textTransform: 'capitalize' }}>{l.label}</span>
              <span className="badge-soft">{counts[l.id] || 0}</span>
            </label>
          ))}
        </div>

        {!simple && (
          <>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
              <label style={{ margin: 0 }}>Pewarnaan Peta (Choropleth)</label>
              <select value={choro} aria-label="Pewarnaan Peta (Choropleth)" onChange={(e) => setChoro(e.target.value)} style={{ marginTop: 6 }}>
                <option value="none">Warna Default</option>
                <option value="penduduk">Jumlah Penduduk</option>
                <option value="umkm">Jumlah UMKM</option>
                <option value="rtlh">Jumlah RTLH</option>
                <option value="stunting">Kasus Stunting</option>
              </select>
              {legend && (
                <div style={{ marginTop: 8, fontSize: '0.72rem' }}>
                  <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                    <div style={{ flex: 1, height: 8, background: '#059669', borderRadius: 2 }}></div>
                    <div style={{ flex: 1, height: 8, background: '#C9A227', borderRadius: 2 }}></div>
                    <div style={{ flex: 1, height: 8, background: '#D97706', borderRadius: 2 }}></div>
                    <div style={{ flex: 1, height: 8, background: '#DC2626', borderRadius: 2 }}></div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                    <span>Rendah (0)</span><span>Tinggi ({legend.max})</span>
                  </div>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, minHeight: 90 }}>
              {info ? (
                <>
                  <div style={{ fontWeight: 800, fontSize: '0.8rem', color: 'var(--primary)', marginBottom: 6 }}>
                    <i className="fas fa-map-marker-alt"></i> {info.nama}
                  </div>
                  <div className="map-kv"><span>Penduduk</span><strong>{info.penduduk ?? '—'}</strong></div>
                  <div className="map-kv"><span>UMKM</span><strong>{info.umkm ?? '—'}</strong></div>
                  <div className="map-kv"><span>RTLH</span><strong>{info.rtlh ?? '—'}</strong></div>
                  <div className="map-kv"><span>Stunting</span><strong>{info.stunting ?? '—'}</strong></div>
                  <button className="btn btn-ghost" style={{ width: '100%', marginTop: 8, minHeight: 28, fontSize: '0.72rem' }} type="button" onClick={() => setInfo(null)}>
                    <i className="fas fa-undo"></i> Kembali
                  </button>
                </>
              ) : (
                <>
                  <div className="muted" style={{ fontWeight: 800, fontSize: '0.72rem', marginBottom: 6 }}>RINGKASAN DESA</div>
                  <div className="map-kv"><span>Total Penduduk</span><strong>{Number(summary.totalPenduduk).toLocaleString('id-ID')}</strong></div>
                  <div className="map-kv"><span>Total KK</span><strong>{Number(summary.totalKK).toLocaleString('id-ID')}</strong></div>
                  <div className="map-kv"><span>Laki-laki</span><strong>{Number(summary.laki).toLocaleString('id-ID')}</strong></div>
                  <div className="map-kv"><span>Perempuan</span><strong>{Number(summary.perempuan).toLocaleString('id-ID')}</strong></div>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
