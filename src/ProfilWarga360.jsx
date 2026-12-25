import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'
import './ProfilWarga360.css'

// Profil 360 Warga — port dari CITIZEN PROFILER 360 (Script_Core.html / getProfilWargaLengkap).
// Satu permintaan baca (profilWarga) sudah berisi seluruh data lintas sheet dari backend,
// peta aset dimuat malas hanya saat tab Peta Aset dibuka (asetByNik).
const TABS = [
  { id: 'data', label: 'Data Warga', icon: 'fas fa-user' },
  { id: 'peta', label: 'Peta Aset', icon: 'fas fa-map-marked-alt' },
  { id: 'sosial', label: 'Kesehatan & Sosial', icon: 'fas fa-heartbeat' },
  { id: 'ekonomi', label: 'Ekonomi', icon: 'fas fa-store' },
  { id: 'lembaga', label: 'Kelembagaan', icon: 'fas fa-users-cog' },
]

const ASET_LABEL = {
  rumah: 'Rumah',
  lahan: 'Lahan',
  tambak: 'Tambak',
  ternak: 'Ternak',
  transportasi: 'Transportasi',
  alat: 'Alat Tangkap',
}

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const list = (v) => (Array.isArray(v) ? v : [])
const rupiah = (v) => 'Rp ' + (Number(String(v ?? 0).replace(/[^0-9.-]+/g, '')) || 0).toLocaleString('id-ID')

function tglIndo(v) {
  if (!v) return '-'
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (m) {
    const idx = Number(m[2]) - 1
    if (idx >= 0 && idx < 12) return `${Number(m[3])} ${BULAN[idx]} ${m[1]}`
  }
  const d = new Date(v)
  return isNaN(d.getTime()) ? String(v) : `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

function Seksi({ judul, children, innerRef, aksi }) {
  return (
    <section className="p360-seksi" ref={innerRef}>
      <h4 className="p360-judul">
        <span><i className="fas fa-circle-dot" aria-hidden="true"></i> {judul}</span>
        {aksi}
      </h4>
      {children}
    </section>
  )
}

function Kosong({ children }) {
  return <p className="p360-kosong">{children}</p>
}

// Peta koordinat aset warga — hanya dipasang saat tab "Peta Aset" aktif.
function PetaAset360({ nik }) {
  const elRef = useRef(null)
  const [state, setState] = useState({ loading: true, error: '', items: [] })

  useEffect(() => {
    let batal = false
    api.moduleRead('asetByNik', { nik })
      .then((res) => {
        if (batal) return
        const r = res?.result
        if (r && r.success === false) throw new Error(r.message || 'Data koordinat tidak tersedia')
        setState({ loading: false, error: '', items: list(r?.data ?? r) })
      })
      .catch((e) => {
        if (!batal) setState({ loading: false, error: e.message || String(e), items: [] })
      })
    return () => { batal = true }
  }, [nik])

  useEffect(() => {
    if (state.loading || state.error || !elRef.current) return undefined
    const el = elRef.current
    const warna = {
      Rumah: ['#D97706', 'fa-home'],
      Lahan: ['#059669', 'fa-tree'],
      Tambak: ['#1E3A5F', 'fa-water'],
      Ternak: ['#7C3AED', 'fa-paw'],
      'Alat Produksi': ['#C9A227', 'fa-tools'],
      Transportasi: ['#64748B', 'fa-ship'],
      'Alat Tangkap': ['#64748B', 'fa-fish'],
    }
    const titik = state.items.filter((a) => Number(a.lat) && Number(a.lng) && !isNaN(Number(a.lat)) && !isNaN(Number(a.lng)))
    if (!titik.length) return undefined

    const map = L.map(el, { zoomControl: true }).setView([Number(titik[0].lat), Number(titik[0].lng)], 14)
    const sat = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { attribution: 'Tiles &copy; Esri', maxZoom: 19 })
    const label = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
    const jalan = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
    const hybrid = L.layerGroup([sat, label, jalan])
    const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap', maxZoom: 19 })
    hybrid.addTo(map)
    L.control.layers({ 'Satelit + Label': hybrid, 'Peta Jalan': osm }, null, { position: 'topright', collapsed: true }).addTo(map)

    const bounds = []
    titik.forEach((a) => {
      const [color, icon] = warna[a.kategori] || ['#64748B', 'fa-map-marker-alt']
      const lat = Number(a.lat)
      const lng = Number(a.lng)
      const mark = L.marker([lat, lng], {
        icon: L.divIcon({
          className: 'p360-pin',
          html: `<div style="background:${color};color:#fff;border-radius:50%;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.45);font-size:13px;"><i class="fas ${icon}"></i></div>`,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
          popupAnchor: [0, -15],
        }),
      }).addTo(map)
      mark.bindTooltip(`<strong>${esc(a.kategori)}</strong><br>${esc(a.detail)}`, { direction: 'top', offset: [0, -15] })
      mark.bindPopup(
        `<div style="min-width:150px"><strong style="font-size:13px">${esc(a.kategori)}</strong>` +
        `<div style="font-size:12px;margin-top:4px">${esc(a.detail)}</div>` +
        `<div style="margin-top:6px"><a href="https://www.google.com/maps?q=${lat},${lng}" target="_blank" rel="noopener noreferrer">Buka di GMaps</a></div></div>`,
      )
      bounds.push([lat, lng])
    })
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 17 })
    const t = setTimeout(() => map.invalidateSize(), 250)
    return () => {
      clearTimeout(t)
      map.remove()
    }
  }, [state])

  const titikCount = state.items.filter((a) => Number(a.lat) && Number(a.lng)).length
  return (
    <div>
      {state.loading && <div className="skeleton" style={{ height: 360, borderRadius: 12 }} />}
      {!state.loading && state.error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> Peta belum dapat ditampilkan: {state.error}</div>}
      {!state.loading && !state.error && (
        <>
          <div ref={elRef} className="p360-map" style={{ display: titikCount ? 'block' : 'none' }} />
          {titikCount ? (
            <p className="p360-map-info"><i className="fas fa-location-dot"></i> Menampilkan <strong>{titikCount}</strong> titik aset berkordinat dari {state.items.length} aset terdata.</p>
          ) : (
            <Kosong>Warga ini belum memiliki koordinat aset yang tersimpan.</Kosong>
          )}
          {state.items.length > 0 && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead><tr><th>Kategori</th><th>Detail</th><th>Koordinat</th><th>Nilai</th></tr></thead>
                <tbody>
                  {state.items.map((a, i) => (
                    <tr key={i}>
                      <td>{a.kategori || '-'}</td>
                      <td>{a.detail || '-'}</td>
                      <td>{a.lat && a.lng ? `${Number(a.lat).toFixed(5)}, ${Number(a.lng).toFixed(5)}` : '—'}</td>
                      <td>{rupiah(a.nilai)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function ProfilWarga360({ nik, onClose, onBukaBiasa, onNavigateMenu }) {
  const [nikAktif, setNikAktif] = useState(String(nik || '').replace(/^'/, '').trim())
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [tab, setTab] = useState('data')
  const dialogRef = useRef(null)
  const keluargaRef = useRef(null)
  const timelineRef = useRef(null)
  useModalEsc(onClose)

  useEffect(() => {
    setNikAktif(String(nik || '').replace(/^'/, '').trim())
  }, [nik])

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!nikAktif) { setLoading(false); setErr('NIK tidak diberikan.'); return undefined }
    let batal = false
    setLoading(true)
    setErr('')
    api.moduleRead('profilWarga', { nik: nikAktif }, { batch: false })
      .then((res) => {
        if (batal) return
        const raw = res?.result
        if (raw && raw.success === false) throw new Error(raw.message || 'Profil tidak ditemukan')
        const d = raw?.data || (raw?.profil ? raw : null)
        if (!d || !d.profil) throw new Error('Data profil untuk NIK ini belum tersedia.')
        setData(d)
      })
      .catch((e) => {
        if (!batal) { setData(null); setErr(e.message || String(e)) }
      })
      .finally(() => { if (!batal) setLoading(false) })
    return () => { batal = true }
  }, [nikAktif])

  const ringkasan = useMemo(() => {
    if (!data) return { aset: [], totalAset: 0, totalNilai: 0, events: [] }
    const aset = Object.entries(ASET_LABEL).flatMap(([key, label]) =>
      list(data.aset?.[key]).map((a) => ({ ...a, _kategori: label })),
    )
    const totalNilai = aset.reduce((s, a) => s + (Number(String(a.NILAI_ESTIMASI ?? 0).replace(/[^0-9.-]+/g, '')) || 0), 0)
    const events = [
      ...list(data.peristiwa).map((e) => ({
        tanggal: e.TANGGAL_PERISTIWA || e.WAKTU_ENTRI,
        icon: 'fa-users', warna: 'var(--info)',
        judul: e.JENIS_PERISTIWA || 'Peristiwa',
        detail: e.KETERANGAN || '',
      })),
      ...list(data.surat).map((s) => ({
        tanggal: s.WAKTU_PEMBUATAN || s.TANGGAL_SURAT,
        icon: 'fa-file-alt', warna: 'var(--primary)',
        judul: `${s.JENIS_SURAT || 'Surat'} (Status: ${s.STATUS || '-'})`,
        detail: `No: ${s.NOMOR_SURAT || '-'}`,
      })),
      ...list(data.pengaduan).map((p) => ({
        tanggal: p.WAKTU_PENGADUAN,
        icon: 'fa-comment-dots', warna: 'var(--danger)',
        judul: p.SUBJEK || 'Pengaduan',
        detail: `Status: ${p.STATUS || '-'}`,
      })),
    ].sort((a, b) => new Date(b.tanggal || 0).getTime() - new Date(a.tanggal || 0).getTime())
    return { aset, totalAset: aset.length, totalNilai, events }
  }, [data])

  const pindahTab = (id) => {
    setTab(id)
    if (id === 'data' && keluargaRef.current) {
      // Dipanggil dari kartu stat "Anggota Keluarga".
      setTimeout(() => keluargaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    }
  }

  const p = data?.profil
  const nama = p?.['Nama Lengkap/Panggilan'] || '-'
  const desil = data?.desil_estimasi
  const kb = data?.kelayakan_bansos

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog p360-dialog" role="dialog" aria-modal="true" aria-labelledby="p360Title" tabIndex={-1} ref={dialogRef}>
        <div className="modal-header">
          <h3 id="p360Title"><i className="fas fa-id-card" style={{ marginRight: 8, color: 'var(--accent)' }}></i> Profil 360 Warga</h3>
          <div className="p360-head-aksi">
            <button type="button" className="p360-print-btn" onClick={() => window.print()} title="Cetak atau simpan sebagai PDF" aria-label="Cetak atau simpan sebagai PDF">
              <i className="fas fa-print" aria-hidden="true"></i> <span>Cetak / PDF</span>
            </button>
            <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup profil">&times;</button>
          </div>
        </div>

        <div className="modal-body p360-body">
          {loading && (
            <div aria-busy="true">
              <div className="skeleton skeleton-card" style={{ height: 92 }} />
              <div className="p360-stat-grid">
                {[0, 1, 2, 3].map((i) => <div className="skeleton" key={i} style={{ height: 78 }} />)}
              </div>
              <div className="skeleton skeleton-card" style={{ height: 220 }} />
            </div>
          )}
          {!loading && err && (
            <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {err}</div>
          )}
          {!loading && !err && p && (
            <>
              <div className="p360-header">
                <div className="p360-avatar" aria-hidden="true">{String(nama).charAt(0).toUpperCase()}</div>
                <div className="p360-identitas">
                  <div className="p360-nama">{nama}</div>
                  <div className="p360-sub"><i className="fas fa-id-card"></i> NIK: {p.NIK || '-'} &middot; KK: {p['Nomor KK'] || '-'}</div>
                  <div className="p360-sub"><i className="fas fa-map-marker-alt"></i> {p['Alamat Lengkap'] || '-'}</div>
                </div>
              </div>

              {list(data.alerts).length > 0 && (
                <div className="p360-notices">
                  {data.alerts.map((a, i) => (
                    <div className={`p360-notice ${a.tipe || 'info'}`} key={i}>
                      <i className={`fas ${a.icon || 'fa-bell'}`} aria-hidden="true"></i>
                      <span>{a.teks}</span>
                    </div>
                  ))}
                </div>
              )}
              {list(data.insights).length > 0 && (
                <div className="p360-notices">
                  {data.insights.map((ins, i) => (
                    <div className="p360-notice insight" key={i}>
                      <i className={`fas ${ins.icon || 'fa-lightbulb'}`} aria-hidden="true"></i>
                      <span>{ins.teks}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="p360-badges">
                {p['Jenis Kelamin'] && <span className="badge-soft blue">{p['Jenis Kelamin']}</span>}
                {p['Status Perkawinan'] && <span className="badge-soft green">{p['Status Perkawinan']}</span>}
                {p['Pekerjaan'] && <span className="badge-soft gold">{p['Pekerjaan']}</span>}
                {p['Agama'] && <span className="badge-soft">{p['Agama']}</span>}
                {desil?.success && <span className="badge-soft">Desil {desil.desil}</span>}
              </div>

              <div className="p360-stat-grid">
                <button type="button" className="stat-card p360-stat" onClick={() => pindahTab('data')} title="Lihat anggota keluarga">
                  <span className="stat-label">Anggota Keluarga</span>
                  <span className="stat-value">{list(data.keluarga).length} <small>Jiwa</small></span>
                  <span className="stat-icon"><i className="fas fa-users"></i></span>
                </button>
                <button type="button" className="stat-card p360-stat" onClick={() => setTab('peta')} title="Lihat peta aset">
                  <span className="stat-label">Aset Terdata</span>
                  <span className="stat-value">{ringkasan.totalAset} <small>Unit</small></span>
                  <span className="stat-icon gold"><i className="fas fa-building"></i></span>
                </button>
                <button type="button" className="stat-card p360-stat" onClick={() => setTab('peta')} title="Lihat peta aset">
                  <span className="stat-label">Estimasi Aset</span>
                  <span className="stat-value p360-nilai">{rupiah(ringkasan.totalNilai)}</span>
                  <span className="stat-icon green"><i className="fas fa-coins"></i></span>
                </button>
                <button type="button" className="stat-card p360-stat" onClick={() => { setTab('data'); setTimeout(() => timelineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60) }} title="Lihat timeline layanan">
                  <span className="stat-label">Rekam Jejak</span>
                  <span className="stat-value">{list(data.surat).length} <small>Surat</small></span>
                  <span className="p360-stat-sub">{list(data.pengaduan).length} Pengaduan</span>
                  <span className="stat-icon red"><i className="fas fa-file-alt"></i></span>
                </button>
              </div>

              <div className="sub-tabs p360-tabs" role="tablist" aria-label="Bagian profil warga">
                {TABS.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    role="tab"
                    aria-selected={tab === t.id}
                    className={`sub-tab ${tab === t.id ? 'active' : ''}`}
                    onClick={() => setTab(t.id)}
                  >
                    <i className={t.icon} aria-hidden="true"></i> {t.label}
                  </button>
                ))}
              </div>

              <div role="tabpanel">
                {tab === 'data' && (
                  <>
                    <Seksi judul="Biodata">
                      <div className="p360-info-grid">
                        <div className="p360-info"><span>Tempat, Tanggal Lahir</span><strong>{p['Tempat Lahir'] || '-'}, {p['Tanggal Lahir'] ? tglIndo(p['Tanggal Lahir']) : '-'}</strong></div>
                        <div className="p360-info"><span>Pendidikan Terakhir</span><strong>{p['Pendidikan Terakhir'] || '-'}</strong></div>
                        <div className="p360-info"><span>Kedudukan Keluarga</span><strong>{p['Kedudukan Dalam Keluarga'] || '-'}</strong></div>
                        <div className="p360-info"><span>Kewarganegaraan</span><strong>{p['Kewarganegaraan'] || '-'}</strong></div>
                        {p['Golongan Darah'] && <div className="p360-info"><span>Golongan Darah</span><strong>{p['Golongan Darah']}</strong></div>}
                      </div>
                    </Seksi>

                    <Seksi judul={`Anggota Keluarga (${list(data.keluarga).length})`} innerRef={keluargaRef}>
                      {list(data.keluarga).length ? (
                        <div className="table-wrapper">
                          <table className="data-table">
                            <thead><tr><th>Nama</th><th>NIK</th><th>JK</th><th>Kedudukan</th><th>Profil</th></tr></thead>
                            <tbody>
                              {data.keluarga.map((k, i) => {
                                const self = k.NIK === p.NIK
                                return (
                                  <tr key={i} className={self ? 'p360-self' : ''}>
                                    <td><strong>{k['Nama Lengkap/Panggilan'] || '-'}</strong>{self && <span className="badge-soft blue" style={{ marginLeft: 6 }}>Diri sendiri</span>}</td>
                                    <td>{k.NIK || '-'}</td>
                                    <td>{k['Jenis Kelamin'] || '-'}</td>
                                    <td>{k['Kedudukan Dalam Keluarga'] || '-'}</td>
                                    <td>{k.NIK && !self && <button type="button" className="p360-link" onClick={() => setNikAktif(String(k.NIK).replace(/^'/, '').trim())}>Lihat 360 <i className="fas fa-arrow-right"></i></button>}</td>
                                  </tr>
                                )
                              })}
                            </tbody>
                          </table>
                        </div>
                      ) : <Kosong>Data anggota keluarga belum tersedia.</Kosong>}
                    </Seksi>

                    {ringkasan.aset.length > 0 && (
                      <Seksi judul={`Aset Warga (${ringkasan.aset.length})`}>
                        {Object.entries(ASET_LABEL).map(([key, label]) => {
                          const arr = list(data.aset?.[key])
                          if (!arr.length) return null
                          return (
                            <div className="p360-aset-group" key={key}>
                              <div className="p360-aset-label">{label}</div>
                              <ul>
                                {arr.map((a, i) => (
                                  <li key={i}>
                                    {a.NAMA_TAMBAK || a.LOKASI_LAHAN || a.JENIS_TERNAK || a.JENIS_ALAT_TANGKAP || a.JENIS_TRANSPORTASI || a.JENIS_ALAT || `Rumah ${a.LUAS_BANGUNAN || '-'} m²`}
                                    <span className="muted"> ({rupiah(a.NILAI_ESTIMASI)})</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )
                        })}
                      </Seksi>
                    )}

                    <Seksi
                      judul="Timeline Layanan Warga"
                      innerRef={timelineRef}
                      aksi={onNavigateMenu && (
                        <button
                          type="button"
                          className="p360-seksi-aksi"
                          onClick={() => { onNavigateMenu('surat', 'arsip-surat', nama !== '-' ? nama : ''); onClose() }}
                          title="Buka Arsip Surat warga ini di Layanan Surat"
                          aria-label={`Buka Arsip Surat ${nama !== '-' ? nama : 'warga ini'}`}
                        >
                          <i className="fas fa-folder-open" aria-hidden="true"></i> Arsip Surat
                          {list(data.surat).length > 0 && <span className="p360-aksi-count">{list(data.surat).length}</span>}
                        </button>
                      )}
                    >
                      {ringkasan.events.length ? (
                        <ol className="p360-timeline">
                          {ringkasan.events.map((e, i) => (
                            <li key={i}>
                              <span className="p360-dot" style={{ borderColor: e.warna }} aria-hidden="true"></span>
                              <div className="p360-tgl">{e.tanggal && !isNaN(new Date(e.tanggal).getTime()) ? tglIndo(e.tanggal) : 'Waktu tidak diketahui'}</div>
                              <div className="p360-event"><i className={`fas ${e.icon}`} style={{ color: e.warna }} aria-hidden="true"></i> {e.judul}</div>
                              {e.detail && <div className="p360-event-detail">{e.detail}</div>}
                            </li>
                          ))}
                        </ol>
                      ) : <Kosong>Belum ada peristiwa, surat, atau pengaduan tercatat.</Kosong>}
                    </Seksi>
                  </>
                )}

                {tab === 'peta' && <PetaAset360 nik={nikAktif} />}

                {tab === 'sosial' && (
                  <>
                    <Seksi judul="Status Bantuan Sosial">
                      {list(data.bansos).length ? (
                        <ul className="p360-list">
                          {data.bansos.map((b, i) => (
                            <li key={i}><strong>{b.JENIS_BANTUAN || '-'}</strong> ({b.PERIODE || '-'}) — {rupiah(b.NOMINAL)}{b.STATUS ? ` · ${b.STATUS}` : ''}</li>
                          ))}
                        </ul>
                      ) : <Kosong>Warga ini tidak terdaftar sebagai penerima Bansos aktif.</Kosong>}
                    </Seksi>

                    <Seksi judul="Status Kesehatan (Posyandu)">
                      {list(data.ibuHamil).length > 0 && (
                        <div className="p360-card-info">
                          <div className="p360-card-judul"><i className="fas fa-baby"></i> Terdata Sebagai Ibu Hamil</div>
                          <div>Usia Kandungan: <strong>{data.ibuHamil[0].USIA_KEHAMILAN || '-'}</strong> &middot; Status: <strong>{data.ibuHamil[0].STATUS || '-'}</strong></div>
                        </div>
                      )}
                      {list(data.balita).length > 0 && (
                        <div className="p360-card-info">
                          <div className="p360-card-judul"><i className="fas fa-child"></i> Data Anak (Balita)</div>
                          <ul className="p360-list">
                            {data.balita.map((b, i) => <li key={i}><strong>{b.NAMA || '-'}</strong> (Lahir: {b.TANGGAL_LAHIR ? tglIndo(b.TANGGAL_LAHIR) : '-'})</li>)}
                          </ul>
                        </div>
                      )}
                      {!list(data.ibuHamil).length && !list(data.balita).length && <Kosong>Warga ini tidak terdata aktif sebagai Ibu Hamil atau memiliki Balita di Posyandu.</Kosong>}
                    </Seksi>

                    {desil?.success && (
                      <Seksi judul="Estimasi Desil Kesejahteraan">
                        <div className="p360-score-card" style={{ borderLeftColor: desil.kategori?.warna === 'red' ? 'var(--danger)' : desil.kategori?.warna === 'gold' ? 'var(--warning)' : desil.kategori?.warna === 'blue' ? 'var(--info)' : 'var(--success)' }}>
                          <div className="p360-score-head">
                            <strong>Desil {desil.desil} — {desil.kategori?.label || '-'}</strong>
                            <span>Skor: {desil.skor_total}/100 &middot; Prioritas Bansos: {desil.kategori?.prioritas_bansos || '-'}</span>
                          </div>
                          <div className="p360-progress"><span style={{ width: `${Math.min(100, Math.max(0, Number(desil.skor_total) || 0))}%` }} /></div>
                          {Array.isArray(desil.detail) && (
                            <div className="p360-var-grid">
                              {desil.detail.map((v, i) => (
                                <div className="p360-var" key={i} style={{ borderLeftColor: v.skor_mentah <= 3 ? 'var(--danger)' : v.skor_mentah <= 6 ? 'var(--warning)' : 'var(--success)' }}>
                                  <span>{v.variabel}</span>
                                  <strong>{v.kontribusi} <small>({v.bobot})</small></strong>
                                </div>
                              ))}
                            </div>
                          )}
                          {desil.catatan && <p className="muted" style={{ fontSize: '0.75rem', marginTop: 10 }}><i className="fas fa-circle-info"></i> {desil.catatan}</p>}
                        </div>
                      </Seksi>
                    )}

                    {kb?.success && (
                      <Seksi judul="AI Kelayakan Bansos (RegSoS)">
                        <div className="p360-score-card" style={{ borderLeftColor: kb.kategori?.warna === 'red' ? 'var(--danger)' : kb.kategori?.warna === 'gold' ? 'var(--warning)' : 'var(--info)' }}>
                          <div className="p360-score-head"><strong>Desil {kb.desil} — {kb.kategori?.label || '-'}</strong></div>
                          <p className="muted" style={{ fontSize: '0.75rem' }}><i className="fas fa-circle-info"></i> Berdasarkan estimasi desil internal SIKAP-PRO. Bukan desil resmi Kemensos.</p>
                          {list(kb.program_layak).length > 0 && (
                            <>
                              <div className="p360-subjudul ok"><i className="fas fa-circle-check"></i> Program yang Layak Diterima ({kb.program_layak.length})</div>
                              {kb.program_layak.map((x, i) => (
                                <div className="p360-program ok" key={i}>
                                  <div><strong>{x.program}</strong> <span className={`badge-soft ${x.prioritas === 'Tinggi' ? 'red' : 'gold'}`}>{x.prioritas}</span></div>
                                  <div className="muted">{x.alasan} · {x.besaran}</div>
                                </div>
                              ))}
                            </>
                          )}
                          {list(kb.program_tidak_layak).length > 0 && (
                            <>
                              <div className="p360-subjudul"><i className="fas fa-circle-xmark"></i> Program yang Tidak Layak ({kb.program_tidak_layak.length})</div>
                              {kb.program_tidak_layak.map((x, i) => (
                                <div className="p360-program" key={i}><strong>{x.program}</strong>: {x.alasan}</div>
                              ))}
                            </>
                          )}
                        </div>
                      </Seksi>
                    )}
                  </>
                )}

                {tab === 'ekonomi' && (
                  <>
                    <Seksi judul="Usaha / UMKM">
                      {list(data.umkm).length ? (
                        <ul className="p360-list">
                          {data.umkm.map((u, i) => <li key={i}><strong>{u.NAMA_USAHA || '-'}</strong> ({u.JENIS_USAHA || '-'})</li>)}
                        </ul>
                      ) : <Kosong>Warga ini belum memiliki usaha terdata di UMKM.</Kosong>}
                    </Seksi>
                    <Seksi judul="Tabungan Bank Sampah">
                      {list(data.bankSampah).length ? (
                        <div className="p360-card-info">Saldo Aktif: <strong className="p360-saldo">{rupiah(data.bankSampah[0].SALDO)}</strong></div>
                      ) : <Kosong>Warga ini belum menjadi nasabah Bank Sampah.</Kosong>}
                    </Seksi>
                  </>
                )}

                {tab === 'lembaga' && (
                  <Seksi judul="Keterlibatan Lembaga & Jabatan">
                    {list(data.lembaga).length ? (
                      <div className="table-wrapper">
                        <table className="data-table">
                          <thead><tr><th>Nama</th><th>Jabatan / Bidang</th><th>Asal Instansi</th></tr></thead>
                          <tbody>
                            {data.lembaga.map((l, i) => <tr key={i}><td><strong>{l.nama || '-'}</strong></td><td>{l.jabatan || '-'}</td><td><span className="badge-soft blue">{l.asal || '-'}</span></td></tr>)}
                          </tbody>
                        </table>
                      </div>
                    ) : <Kosong>Warga ini tidak terdaftar sebagai Perangkat Desa, Pegawai, atau Kader Posyandu.</Kosong>}
                  </Seksi>
                )}

                <p className="p360-disclaimer"><i className="fas fa-shield-halved"></i> Aktivitas membuka profil ini dicatat oleh sistem untuk keamanan dan audit data kependudukan.</p>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Tutup</button>
          <button type="button" className="btn btn-primary" disabled={!data?.profil?.NIK} onClick={() => onBukaBiasa?.(data?.profil?.NIK || nikAktif)}>
            <i className="fas fa-user"></i> Buka Profil Biasa
          </button>
        </div>
      </div>
    </div>
  )
}
