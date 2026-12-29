import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api.js'
import useModuleLoading from './useModuleLoading.jsx'
import { MODULES, MENU_CONFIG, MODULE_DESC, TAB_GROUPS, AKSI_AGENDA, AKSI_PENGUMUMAN, AKSI_UNDANGAN_MASSAL, AKSI_LAPORAN_PERJADIN, AKSI_COUNTER_SURAT } from './modules.js'
import { muatXLSX } from './xlsx.js'
import AiQuery from './AiQuery.jsx'
import KeuanganAlurPanel from './KeuanganAlurPanel.jsx'
import { confirmDialog, promptDialog } from './ui.jsx'
import BansosLaporan from './BansosLaporan.jsx'
import BumdesLaporan from './BumdesLaporan.jsx'
import DeteksiHama from './DeteksiHama.jsx'
import DrafLaporanAI from './DrafLaporanAI.jsx'
import ImportPenduduk from './ImportPenduduk.jsx'
import KapasitasForm from './KapasitasForm.jsx'
import LaporanOtomatisPanel from './LaporanOtomatisPanel.jsx'
import NominatifPanel from './NominatifPanel.jsx'
import PembangunanLaporan from './PembangunanLaporan.jsx'
import PembersihanDraft from './PembersihanDraft.jsx'
import PemeliharaanPanel from './PemeliharaanPanel.jsx'
import PengingatAgenda from './PengingatAgenda.jsx'
import PreviewHtml from './PreviewHtml.jsx'
import VideoTV from './VideoTV.jsx'
import ScanHukum from './ScanHukum.jsx'
import ScanSK from './ScanSK.jsx'
import ScanSurat from './ScanSurat.jsx'
import ScanUndangan from './ScanUndangan.jsx'
import StatusSistem from './StatusSistem.jsx'
import TriggerPinjam from './TriggerPinjam.jsx'

// Jenis tab yang tidak memakai module.read (komponennya mengurus data sendiri).
const KIND_TANPA_READ = ['static', 'map', 'surat-builder', 'rak-editor', 'pos', 'pos-riwayat', 'absensi-harian', 'pusat-publik', 'rekonsiliasi', 'report-builder', 'agenda-kalender', 'agenda-dokumentasi', 'harga-input', 'antrian-petugas', 'ekspor-data', 'ekspor-splp', 'backup-panel', 'ai-query', 'integrasi-panel', 'peta-batas', 'pengingat-agenda', 'status-sistem', 'impor-penduduk', 'nominatif', 'bansos-laporan', 'pembangunan-laporan', 'kapasitas-form', 'bumdes-laporan', 'pemeliharaan-panel', 'laporan-otomatis-panel', 'deteksi-hama', 'video-tv', 'keuangan-alur']

// Prefetch saat hover/fokus menu: muat chunk komponen + data tab pertama lebih awal.
const PRELOAD_KIND = {
  'surat-builder': () => import('./SuratBuilder.jsx'),
  'rak-editor': () => import('./RakEditor.jsx'),
  'pos': () => import('./PosKasir.jsx'),
  'pos-riwayat': () => import('./RiwayatKasir.jsx'),
  'ekspor-data': () => import('./EksporData.jsx'),
  'ekspor-splp': () => import('./EksporData.jsx'),
  'report-builder': () => import('./ReportBuilder.jsx'),
  'harga-input': () => import('./HargaInput.jsx'),
  'antrian-petugas': () => import('./AntrianPetugas.jsx'),
  'backup-panel': () => import('./BackupPanel.jsx'),
  'peta-batas': () => import('./PetaBatas.jsx'),
  'agenda-kalender': () => import('./AgendaExtras.jsx'),
  'map': () => import('./GisMap.jsx'),
}
var _prefetchTimer = null
var _prefetchTerakhir = {}
function _prefetchKode_(tab) {
  if (!tab) return
  const muat = PRELOAD_KIND[tab.kind]
  if (muat) muat().catch(() => {})
}
function _prefetchData_(menuKey) {
  try {
    if (!api.getToken()) return
    const def = MODULES[menuKey]
    const tab = def && def.tabs && def.tabs[0]
    if (!tab) return
    const t = Date.now()
    if (_prefetchTerakhir[menuKey] && t - _prefetchTerakhir[menuKey] < 120000) return
    _prefetchTerakhir[menuKey] = t
    if (!tab.read || !tab.read.module || KIND_TANPA_READ.includes(tab.kind)) return
    const df = defaultFilter(tab)
    const payload = { ...(tab.fixedFilter || {}), ...df }
    if (!tab.filters) delete payload.search
    delete payload.tahun
    delete payload.bulan
    if (tab.filters && tab.filters.some((f) => f.key === 'tahun') && df.tahun) payload.tahun = df.tahun
    if (tab.filters && tab.filters.some((f) => f.key === 'bulan') && df.bulan) payload.bulan = df.bulan
    api.moduleRead(tab.read.module, payload).catch(() => {})
  } catch (e) {}
}
function _prefetchSekarang_(menuKey) {
  const def = MODULES[menuKey]
  _prefetchKode_(def && def.tabs && def.tabs[0])
  _prefetchData_(menuKey)
}
export function prefetchMenu(menuKey) {
  if (_prefetchTimer) clearTimeout(_prefetchTimer)
  _prefetchTimer = setTimeout(() => _prefetchSekarang_(menuKey), 350)
}

// ---- Prefetch diam-diam saat idle ----
// Kode semua menu dimuat lebih awal (murah, dari CDN). Data hanya untuk menu
// yang paling sering dipakai user ini, satu per satu, berhenti saat tab tidak aktif.
var _prefetchAntre = []
var _prefetchIdleJalan = false
function _idle_(cb) {
  if (typeof requestIdleCallback === 'function') requestIdleCallback(cb, { timeout: 5000 })
  else setTimeout(cb, 1500)
}
function _prefetchIdleJadwal_() {
  if (!_prefetchAntre.length || document.hidden) { _prefetchIdleJalan = false; return }
  _idle_(function () {
    if (document.hidden) { _prefetchIdleJalan = false; return }
    const tugas = _prefetchAntre.shift()
    try { if (tugas) tugas() } catch (e) {}
    _prefetchIdleJadwal_()
  })
}
function _prefetchIdleTambah_(fn) {
  _prefetchAntre.push(fn)
  if (!_prefetchIdleJalan) { _prefetchIdleJalan = true; _prefetchIdleJadwal_() }
}
export function batalPrefetchIdle() { _prefetchAntre = [] }
export function catatMenuDipakai(menuKey) {
  try {
    const pakai = JSON.parse(localStorage.getItem('sikap-menu-usage') || '{}') || {}
    pakai[menuKey] = (pakai[menuKey] || 0) + 1
    localStorage.setItem('sikap-menu-usage', JSON.stringify(pakai))
  } catch (e) {}
}
export function mulaiPrefetchIdle() {
  batalPrefetchIdle()
  // 1) kode semua menu (tab pertama) — murah, dari CDN
  Object.keys(MODULES).forEach((menuKey) => {
    const tab = MODULES[menuKey] && MODULES[menuKey].tabs && MODULES[menuKey].tabs[0]
    if (!tab || !PRELOAD_KIND[tab.kind]) return
    _prefetchIdleTambah_(() => _prefetchKode_(tab))
  })
  // 2) data 5 menu yang paling sering dipakai user ini
  let pakai = {}
  try { pakai = JSON.parse(localStorage.getItem('sikap-menu-usage') || '{}') || {} } catch (e) {}
  Object.keys(pakai).sort((a, b) => (pakai[b] || 0) - (pakai[a] || 0)).slice(0, 5).forEach((menuKey) => {
    _prefetchIdleTambah_(() => _prefetchData_(menuKey))
  })
}

// Komponen berat dimuat sesuai kebutuhan agar halaman awal ringan.
const GisMap = lazy(() => import('./GisMap.jsx'))
const SuratBuilder = lazy(() => import('./SuratBuilder.jsx'))
const RakEditor = lazy(() => import('./RakEditor.jsx'))
const PosKasir = lazy(() => import('./PosKasir.jsx'))
const RiwayatKasir = lazy(() => import('./RiwayatKasir.jsx'))
const EksporData = lazy(() => import('./EksporData.jsx'))
const ReportBuilder = lazy(() => import('./ReportBuilder.jsx'))
const HargaInput = lazy(() => import('./HargaInput.jsx'))
const AntrianPetugas = lazy(() => import('./AntrianPetugas.jsx'))
const BackupPanel = lazy(() => import('./BackupPanel.jsx'))
const PetaBatas = lazy(() => import('./PetaBatas.jsx'))
const ProgramDetail = lazy(() => import('./ProgramDetail.jsx'))
const AncModal = lazy(() => import('./AncModal.jsx'))
const SdidtkModal = lazy(() => import('./SdidtkModal.jsx'))
const KartuNasabah = lazy(() => import('./KartuNasabah.jsx'))
const BukuTabungan = lazy(() => import('./BukuTabungan.jsx'))
const FotoAgenda = lazy(() => import('./FotoAgenda.jsx'))
const SKGenerator = lazy(() => import('./SKGenerator.jsx'))
const PusatPublik = lazy(() => import('./PusatPublik.jsx'))
const RekonsiliasiPanel = lazy(() => import('./RekonsiliasiPanel.jsx'))
const FormModal = lazy(() => import('./FormModal.jsx'))
const DetailModal = lazy(() => import('./DetailModal.jsx'))
const OtpAction = lazy(() => import('./OtpAction.jsx'))
const SpjForm = lazy(() => import('./SpjForm.jsx'))
const AbsensiPanel = lazy(() => import('./AbsensiPanel.jsx'))
const ScanKtp = lazy(() => import('./ScanKtp.jsx'))
const RabItems = lazy(() => import('./RabItems.jsx'))
const GrafikTumbuh = lazy(() => import('./GrafikTumbuh.jsx'))
const IntegrasiPanel = lazy(() => import('./IntegrasiPanel.jsx'))
const QrModal = lazy(() => import('./QrModal.jsx'))
const AnggotaKK = lazy(() => import('./AnggotaKK.jsx'))
const AgendaKalender = lazy(() => import('./AgendaExtras.jsx').then((m) => ({ default: m.AgendaKalender })))
const AgendaDokumentasi = lazy(() => import('./AgendaExtras.jsx').then((m) => ({ default: m.AgendaDokumentasi })))

// ------------------------------------------------------------
// Filter awal: tahun/bulan otomatis terisi periode berjalan bila tab memilikinya.
function defaultFilter(t) {
  const now = new Date()
  const punya = (k) => !!(t?.filters || []).some((f) => f.key === k)
  const out = {
    page: 1,
    limit: 25,
    ...(punya('tahun') ? { tahun: now.getFullYear() } : {}),
    ...(punya('bulan') ? { bulan: now.getMonth() + 1 } : {}),
  }
  ;(t?.filters || []).forEach((f) => {
    if (f.default !== undefined && out[f.key] === undefined) out[f.key] = f.default
  })
  return out
}

// Normalisasi bentuk respons backend (array / {data} / {table})
// ------------------------------------------------------------
function normalize(result) {
  if (Array.isArray(result)) {
    return { rows: result, total: result.length, page: 1, totalPages: 1, meta: null }
  }
  if (result && typeof result === 'object') {
    if (Array.isArray(result.table?.data)) {
      const t = result.table
      return { rows: t.data, total: Number(t.total ?? t.data.length), page: Number(t.page ?? 1), totalPages: Number(t.totalPages ?? 1), meta: result }
    }
    if (Array.isArray(result.data)) {
      return { rows: result.data, total: Number(result.total ?? result.data.length), page: Number(result.page ?? 1), totalPages: Number(result.totalPages ?? 1), meta: result }
    }
    if (Array.isArray(result.items)) {
      return { rows: result.items, total: Number(result.total ?? result.items.length), page: Number(result.page ?? 1), totalPages: Number(result.totalPages ?? 1), meta: result }
    }
    if (Array.isArray(result.list)) {
      return { rows: result.list, total: result.list.length, page: 1, totalPages: 1, meta: result }
    }
    return { rows: [], total: 0, page: 1, totalPages: 1, meta: result }
  }
  return { rows: [], total: 0, page: 1, totalPages: 1, meta: null }
}

function fmt(key, value) {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  const k = String(key || '')
  if (/TANGGAL|WAKTU|TGL|DATE/i.test(k) && typeof value === 'string') {
    return value.replace('T', ' ').slice(0, 19)
  }
  if (/JUMLAH|NOMINAL|SALDO|HARGA|PAGU|NILAI|BIAYA|ANGGARAN|PENDAPATAN|BELANJA|OMZET|\bKAS\b/i.test(k) && value !== '' && !isNaN(Number(value))) {
    return 'Rp ' + Number(value).toLocaleString('id-ID')
  }
  return String(value)
}

const AKRONIM = { kpi: 'KPI', rt: 'RT', rw: 'RW', nik: 'NIK', kk: 'KK', spm: 'SPM', umkm: 'UMKM', pos: 'POS', ai: 'AI', id: 'ID', bku: 'BKU', rab: 'RAB', spp: 'SPP', spj: 'SPJ', gps: 'GPS', pdf: 'PDF', url: 'URL', hp: 'HP', wa: 'WA', tv: 'TV', sdgs: 'SDGs', apbkam: 'APBKam', bumdes: 'BUMDes' }

const prettify = (key) =>
  String(key || '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(' ')
    .map((w) => AKRONIM[w.toLowerCase()] || (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ')

// Bangun satu seksi modal detail dari hasil module.read.
function buildDetailSection(label, result, mode) {
  const n = normalize(result)
  if (mode === 'kv' && n.rows.length) {
    const rows = Object.entries(n.rows[0])
      .filter(([, v]) => v !== null && v !== undefined && v !== '' && typeof v !== 'object')
      .slice(0, 24)
      .map(([k, v]) => [k, fmt(k, v)])
    if (rows.length) return { label, rows }
  }
  if (n.rows.length) {
    const cols = Object.keys(n.rows[0]).slice(0, 7)
    return { label, table: { cols, rows: n.rows.slice(0, 50) } }
  }
  if (n.meta && typeof n.meta === 'object') {
    const src = n.meta.data && typeof n.meta.data === 'object' && !Array.isArray(n.meta.data) ? n.meta.data : n.meta
    const rows = Object.entries(src)
      .filter(([k, v]) => !['success', 'message', 'error', 'raw'].includes(k) && v !== null && v !== undefined && v !== '' && typeof v !== 'object')
      .slice(0, 24)
      .map(([k, v]) => [k, fmt(k, v)])
    if (rows.length) return { label, rows }
  }
  return { label }
}

// ------------------------------------------------------------
// Render meta hasil (statistik / objek ringkasan)
// ------------------------------------------------------------
function MetaStats({ meta, depth = 0 }) {
  if (!meta || typeof meta !== 'object') return null
  const entries = Object.entries(meta).filter(
    ([k, v]) =>
      !['success', 'error', 'message', 'rows', 'items'].includes(k) &&
      v !== null && v !== undefined && typeof v !== 'function' &&
      (typeof v !== 'object' || Array.isArray(v) === false),
  )
  const scalar = entries.filter(([, v]) => typeof v !== 'object')
  const nested = entries.filter(([, v]) => typeof v === 'object' && !Array.isArray(v))
  const arrays = Object.entries(meta).filter(([, v]) => Array.isArray(v) && v.length)
  return (
    <>
      {scalar.length > 0 && (
        <div className="meta-grid">
          {scalar.slice(0, 8).map(([k, v]) => (
            <div className="meta-item" key={k}>
              <span className="meta-label">{prettify(k)}</span>
              <strong>{fmt(k, v)}</strong>
            </div>
          ))}
        </div>
      )}
      {nested.slice(0, 6).map(([k, v]) => (
        <div className="card" key={k} style={{ marginBottom: 'var(--s-md)' }}>
          <h3 style={{ textTransform: 'capitalize' }}>{prettify(k)}</h3>
          <MetaStats meta={v} depth={depth + 1} />
        </div>
      ))}
      {arrays.slice(0, 8).map(([k, v]) => (
        <div className="card" key={k} style={{ marginBottom: 'var(--s-md)' }}>
          <h3 style={{ textTransform: 'capitalize' }}>{prettify(k)}</h3>
          {v[0] && typeof v[0] === 'object' ? (
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>{Object.keys(v[0]).slice(0, 6).map((c) => <th key={c}>{prettify(c)}</th>)}</tr>
                </thead>
                <tbody>
                  {v.slice(0, 50).map((row, i) => (
                    <tr key={i}>{Object.keys(v[0]).slice(0, 6).map((c) => <td key={c}>{fmt(c, row[c])}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">{v.join(' · ')}</p>
          )}
        </div>
      ))}
    </>
  )
}

// ------------------------------------------------------------
// Halaman Pengaturan (getAllSettingsFresh) - read-only
// ------------------------------------------------------------
function SettingsView({ result, onReload }) {
  const [q, setQ] = useState('')
  const [edits, setEdits] = useState({})
  const [saving, setSaving] = useState(false)
  const [pesan, setPesan] = useState(null)
  const rows = useMemo(() => {
    if (Array.isArray(result)) return result
    if (result && typeof result === 'object') {
      return Object.entries(result).map(([KEY, VALUE]) => ({ KEY, VALUE, KETERANGAN: '' }))
    }
    return []
  }, [result])
  const filtered = rows.filter((r) => {
    const s = `${r.KEY || r.key || ''} ${r.KETERANGAN || ''}`.toLowerCase()
    return s.includes(q.toLowerCase())
  })
  const groups = useMemo(() => {
    const g = {}
    filtered.forEach((r) => {
      const key = String(r.KEY || r.key || '')
      const prefix = key.split('_')[0] || 'LAIN'
      ;(g[prefix] = g[prefix] || []).push(r)
    })
    return g
  }, [filtered])

  async function simpan() {
    const jumlah = Object.keys(edits).length
    if (!jumlah) return
    if (!(await confirmDialog({ title: 'Simpan Pengaturan', message: `Simpan ${jumlah} perubahan setelan?`, detail: 'Perubahan langsung berlaku untuk semua pengguna.', type: 'warning', confirmText: 'Ya, Simpan' }))) return
    setSaving(true)
    setPesan(null)
    try {
      const res = await api.moduleWrite('simpanSetting', { settings: edits })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan setelan')
      setEdits({})
      setPesan({ type: 'ok', text: r.message || 'Setelan tersimpan.' })
      if (onReload) onReload()
    } catch (e) {
      setPesan({ type: 'err', text: e.message || String(e) })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group grow">
          <label className="filter-label">Cari setelan</label>
          <input className="filter-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nama key atau keterangan…" />
        </div>
        <span className="badge-soft">{filtered.length} dari {rows.length} setelan</span>
      </div>
      <p className="muted" style={{ fontSize: '0.8rem', marginBottom: 12 }}>
        Nilai sensitif ditampilkan sebagai <code>[DI-SCRIPT-PROPERTIES]</code>, tidak bisa diedit dari browser.
        Perubahan disimpan ke sheet SETTING setelah konfirmasi.
      </p>

      {pesan && (
        <div className={`alert-box ${pesan.type === 'ok' ? 'info' : 'err'}`}>
          <i className={`fas ${pesan.type === 'ok' ? 'fa-circle-check' : 'fa-triangle-exclamation'}`}></i> {pesan.text}
        </div>
      )}

      {Object.entries(groups).map(([prefix, list]) => (
        <div className="card" key={prefix} style={{ marginBottom: 12 }}>
          <h3>{prefix}</h3>
          {list.map((r, i) => {
            const key = String(r.KEY || r.key || '')
            const val = String(r.VALUE ?? r.value ?? '')
            const rahasia = val === '[DI-SCRIPT-PROPERTIES]'
            const current = edits[key] !== undefined ? edits[key] : val
            const berubah = edits[key] !== undefined && edits[key] !== val
            return (
              <div className="setting-row" key={i}>
                <div className="setting-label">
                  <strong>{key}</strong>
                  {r.KETERANGAN && <span className="muted">{r.KETERANGAN}</span>}
                </div>
                <input
                  className="setting-input"
                  value={current}
                  readOnly={rahasia}
                  disabled={saving}
                  onChange={(e) => setEdits((x) => ({ ...x, [key]: e.target.value }))}
                  style={berubah ? { borderColor: 'var(--warning)' } : undefined}
                  title={rahasia ? 'Nilai rahasia hanya ada di Script Properties' : ''}
                />
              </div>
            )
          })}
        </div>
      ))}
      {!filtered.length && <div className="empty-state"><i className="fas fa-gear"></i><span className="state-title">Tidak ada setelan yang cocok.</span></div>}

      {Object.keys(edits).length > 0 && (
        <div className="settings-savebar">
          <span><i className="fas fa-pen"></i> {Object.keys(edits).length} setelan diubah</span>
          <button className="btn btn-ghost" type="button" onClick={() => setEdits({})} disabled={saving}>Batalkan</button>
          <button className="btn btn-primary" type="button" onClick={simpan} disabled={saving}>
            {saving ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Semua</>}
          </button>
        </div>
      )}
    </div>
  )
}

// --- Helper merge PDF & unduh ZIP dari base64 ---
function base64KeBytes(b64) {
  const bin = atob(b64)
  const arr = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
  return arr
}
function muatPdfLib() {
  if (window.PDFLib) return Promise.resolve(window.PDFLib)
  if (window._pdfLibPromise) return window._pdfLibPromise
  window._pdfLibPromise = new Promise((resolve, reject) => {
    const sc = document.createElement('script')
    sc.src = 'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js'
    sc.onload = () => resolve(window.PDFLib)
    sc.onerror = () => {
      window._pdfLibPromise = null
      reject(new Error('Gagal memuat library PDF (butuh koneksi).'))
    }
    document.head.appendChild(sc)
  })
  return window._pdfLibPromise
}
function unduhBlob(nama, bytes, mime) {
  const blob = new Blob([bytes], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nama
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 120000)
}

// Buka PDF hasil aksi tulis: utamakan base64 (file privat), fallback URL.
function bukaPdfHasil(r) {
  if (!r) return
  if (r.base64) {
    const bin = atob(r.base64)
    const arr = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
    const url = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }))
    window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 120000)
  } else if (r.url) {
    window.open(r.url, '_blank')
  }
}

// ------------------------------------------------------------
// Komponen utama
// ------------------------------------------------------------
// Tab yang pada backend dibatasi untuk peran tertentu (READ_MAP roles / aksi SEKDES),
// disembunyikan dari KAUR_KEU agar tidak menampilkan tombol yang pasti FORBIDDEN.
const KAUR_KEU_TAB_DENY = new Set(['benchmark-input', 'cetak-ringkas', 'deteksi-hama'])

export default function ModulePage({ moduleKey, onNavigate, onTabChange, initialTab, detailNik, onDetailNikDone, initialSearch, onInitialSearchDone, onBukaProfil360, userRole = '' }) {
  const def = MODULES[moduleKey] || { tabs: [] }
  const tabs = useMemo(() => {
    const daftar = def.tabs || []
    return userRole === 'KAUR_KEU' ? daftar.filter((t) => !KAUR_KEU_TAB_DENY.has(t.id)) : daftar
  }, [def, userRole])
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || '')
  const [filter, setFilter] = useState(() => defaultFilter(tabs[0]))
  const [searchText, setSearchText] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  // Muat ulang = lewati cache (selalu ambil data terbaru dari server).
  const muatUlang = () => { api.clearReadCache(); setReloadKey((k) => k + 1) }
  // Modal counter diisi seluruh nomor terakhir tahun berjalan supaya bisa langsung diubah.
  const bukaCounter = () => openForm({
    ...AKSI_COUNTER_SURAT.tambah,
    prefill: async () => {
      const tahun = String(new Date().getFullYear())
      const res = await api.moduleRead('suratCounter', { tahun: Number(tahun) })
      const list = res?.result?.list || []
      return { tahun, data: list.map((x) => ({ kode: x.kode, counter: x.counter })) }
    },
  }, null)
  const [notice, setNotice] = useState(null)
  const [busyId, setBusyId] = useState('')
  const [formState, setFormState] = useState(null)
  const [statsData, setStatsData] = useState(null)
  const [detailState, setDetailState] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [panelData, setPanelData] = useState({})
  const [panelStalled, setPanelStalled] = useState(false)
  const [loadElapsed, setLoadElapsed] = useState(0)
  const [mainSelesai, setMainSelesai] = useState(false)
  const [aiOpen, setAiOpen] = useState(false)
  const [dipilih, setDipilih] = useState({})
  const [bulkBusy, setBulkBusy] = useState(false)
  const [sort, setSort] = useState({ key: '', dir: 'asc' })
  const [spjRow, setSpjRow] = useState(null)
  const [rabRow, setRabRow] = useState(null)
  const [suratEditRow, setSuratEditRow] = useState(null)
  const [qrState, setQrState] = useState(null)
  const [pratinjau, setPratinjau] = useState(null)
  const [scanSk, setScanSk] = useState(null)
  const [drafLaporanRow, setDrafLaporanRow] = useState(null)
  const [scanSuratOpen, setScanSuratOpen] = useState(false)
  const [chartRow, setChartRow] = useState(null)
  const [bukuRow, setBukuRow] = useState(null)
  const [fotoRow, setFotoRow] = useState(null)
  const [anggotaRow, setAnggotaRow] = useState(null)
  const [ktpRow, setKtpRow] = useState(null)
  const [skOpen, setSkOpen] = useState(false)
  const [scanHukumOpen, setScanHukumOpen] = useState(false)
  const [scanUndanganOpen, setScanUndanganOpen] = useState(false)
  const [triggerPinjamOpen, setTriggerPinjamOpen] = useState(false)
  const [bersihOpen, setBersihOpen] = useState(false)
  const [ancRow, setAncRow] = useState(null)
  const [sdidtkRow, setSdidtkRow] = useState(null)
  const [kartuRow, setKartuRow] = useState(null)
  const [programRow, setProgramRow] = useState(null)
  const [otpState, setOtpState] = useState(null)
  const reqId = useRef(0)

  const grupDef = TAB_GROUPS[moduleKey]
  const grupList = useMemo(() => {
    if (!grupDef) return []
    const dikenal = new Set(grupDef.flatMap(([, ids]) => ids))
    const sisa = tabs.filter((t) => !dikenal.has(t.id)).map((t) => t.id)
    const list = grupDef.map(([label, ids]) => ({ id: label, label, ids: ids.filter((id) => tabs.some((t) => t.id === id)) }))
    if (sisa.length) list.push({ id: '__lain', label: 'Lainnya', ids: sisa })
    return list.filter((g) => g.ids.length)
  }, [grupDef, tabs])
  const grupAktif = grupList.find((g) => g.ids.includes(activeTab)) || grupList[0]
  const tabTampil = grupAktif ? tabs.filter((t) => grupAktif.ids.includes(t.id)) : tabs
  const currentTab = tabTampil.find((t) => t.id === activeTab) || tabTampil[0] || tabs[0]

  useEffect(() => {
    onTabChange?.(currentTab?.id || '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTab?.id])

  useEffect(() => {
    const pilihan = tabs.find((t) => t.id === initialTab) || tabs[0]
    const awal = defaultFilter(pilihan)
    setActiveTab(pilihan?.id || '')
    setFilter(initialSearch ? { ...awal, search: initialSearch } : awal)
    setSearchText(initialSearch || '')
    if (initialSearch) onInitialSearchDone?.()
    setData(null)
    setError('')
    setFormState(null)
    setDetailState(null)
    setNotice(null)
    setSort({ key: '', dir: 'asc' })
    setDipilih({})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleKey])

  useEffect(() => {
    const t = setTimeout(() => {
      setFilter((f) => (f.search === searchText ? f : { ...f, search: searchText, page: 1 }))
    }, 350)
    return () => clearTimeout(t)
  }, [searchText])

  useEffect(() => {
    if (!currentTab) return
    if (!currentTab.read || !currentTab.read.module || KIND_TANPA_READ.includes(currentTab.kind)) {
      // Batalkan hasil request tab sebelumnya yang masih berjalan agar tabel lamanya tidak muncul di panel khusus.
      reqId.current++
      setData(null)
      setError('')
      setLoading(false)
      setMainSelesai(true)
      return
    }
    const id = ++reqId.current
    setLoading(true)
    setMainSelesai(false)
    setError('')
    setLoadElapsed(0)
    const t0 = Date.now()
    const timer = setInterval(() => setLoadElapsed(Math.floor((Date.now() - t0) / 1000)), 1000)
    const payload = { ...(currentTab.fixedFilter || {}), ...filter }
    if (!currentTab.filters) {
      delete payload.search
    }
    delete payload.tahun
    delete payload.bulan
    if (currentTab.filters?.some((f) => f.key === 'tahun') && filter.tahun) payload.tahun = filter.tahun
    if (currentTab.filters?.some((f) => f.key === 'bulan') && filter.bulan) payload.bulan = filter.bulan

    api
      .moduleRead(currentTab.read.module, payload, {
        // SWR: data cache tampil dulu; kalau sudah agak lama, tabel diperbarui diam-diam.
        onRefresh: (fresh) => {
          if (id !== reqId.current) return
          setData(fresh?.result ?? null)
        },
      })
      .then((res) => {
        if (id !== reqId.current) return
        setData(res?.result ?? null)
      })
      .catch((e) => {
        if (id !== reqId.current) return
        setError(e.message || String(e))
      })
      .finally(() => {
        clearInterval(timer)
        if (id === reqId.current) {
          setLoading(false)
          setMainSelesai(true)
        }
      })
    return () => clearInterval(timer)
  }, [moduleKey, activeTab, filter, reloadKey]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const panels = currentTab?.aiPanels || []
    if (!panels.length) {
      setPanelData({})
      return
    }
    // Data utama didahulukan: jangan rebut antrean server GAS dengan 4 kalkulasi AI
    // yang bisa memakan waktu puluhan detik saat halaman baru dibuka.
    if (!mainSelesai) {
      setPanelData({})
      setPanelStalled(false)
      return
    }
    let cancelled = false
    const timer = setTimeout(() => { if (!cancelled) setPanelStalled(true) }, 20000)
    setPanelData({})
    setPanelStalled(false)
    // Tiap panel tampil segera setelah selesai, tidak menunggu panel AI lain yang lebih lambat.
    panels.forEach((pnl) => {
      api
        .moduleRead(pnl.module, pnl.pakaiFilter ? { ...(pnl.filter || {}), ...filter } : (pnl.filter || {}), { batch: false })
        .then((res) => {
          if (!cancelled) setPanelData((prev) => ({ ...prev, [pnl.module]: res?.result }))
        })
        .catch((e) => {
          if (!cancelled) setPanelData((prev) => ({ ...prev, [pnl.module]: { success: false, message: e?.message || 'Gagal memuat analisis AI.' } }))
        })
    })
    return () => { cancelled = true; clearTimeout(timer) }
  }, [moduleKey, activeTab, reloadKey, mainSelesai]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const cfg = currentTab?.stats
    if (!cfg) {
      setStatsData(null)
      return
    }
    let cancelled = false
    const payload = cfg.filterKey ? { [cfg.filterKey]: filter[cfg.filterKey] } : {}
    api
      .moduleRead(cfg.module, payload)
      .then((res) => {
        if (!cancelled) setStatsData(res?.result || null)
      })
      .catch(() => {
        if (!cancelled) setStatsData(null)
      })
    return () => {
      cancelled = true
    }
  }, [moduleKey, activeTab, filter, reloadKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const normalized = useMemo(() => normalize(data), [data])

  // "Buka Profil Biasa" dari modal Profil 360: setelah tabel Data Penduduk termuat,
  // buka detail baris dengan NIK yang diminta (mirip _bukaProfilBiasaUI di GAS).
  const detailNikDiproses = useRef('')
  useEffect(() => {
    const target = String(detailNik || '').replace(/^'/, '').trim()
    if (!target || moduleKey !== 'penduduk' || loading || detailNikDiproses.current === target) return
    const aksi = (currentTab?.actions || []).find((a) => a.kind === 'detail' && (a.reads || []).some((rd) => rd.module === 'profilWarga'))
    const baris = normalized.rows.find((r) => String(r.NIK || '').replace(/^'/, '').trim() === target)
    if (!aksi || !baris) return
    detailNikDiproses.current = target
    runAction(aksi, baris)
    onDetailNikDone?.()
  }, [detailNik, moduleKey, loading, currentTab, normalized.rows, onDetailNikDone])

  const rowsTampil = useMemo(() => {
    if (!sort.key) return normalized.rows
    const arr = normalized.rows.slice()
    arr.sort((a, b) => {
      const va = a[sort.key]
      const vb = b[sort.key]
      const na = Number(va)
      const nb = Number(vb)
      const numerik = va !== '' && vb !== '' && !isNaN(na) && !isNaN(nb)
      const cmp = numerik ? na - nb : String(va ?? '').localeCompare(String(vb ?? ''), 'id', { numeric: true })
      return sort.dir === 'asc' ? cmp : -cmp
    })
    return arr
  }, [normalized.rows, sort])

  const columns = useMemo(() => {
    if (currentTab?.columns && Array.isArray(currentTab.columns)) {
      return currentTab.actions ? [...currentTab.columns, ['__aksi', 'Aksi']] : currentTab.columns
    }
    if (normalized.rows.length) {
      const auto = Object.keys(normalized.rows[0]).slice(0, 6).map((k) => [k, prettify(k)])
      return currentTab?.actions ? [...auto, ['__aksi', 'Aksi']] : auto
    }
    return []
  }, [currentTab, normalized])

  async function openForm(action, row, extra = null) {
    let fields = action.fields || []
    if (action.prepare) {
      try {
        const extra = await action.prepare()
        fields = fields.map((f) => (extra[f.key] ? { ...f, options: extra[f.key] } : f))
      } catch (_e) {
        /* tetap buka form dengan opsi default */
      }
    }
    const initial = {}
    fields.forEach((f) => {
      let raw = action.fromRow ? action.fromRow(row, f) : row?.[String(f.key).toUpperCase()] ?? row?.[f.key]
      if (f.type !== 'rows' && raw instanceof Object) raw = ''
      if (raw != null && f.type === 'date') raw = String(raw).slice(0, 10)
      if (raw != null) initial[f.key] = f.type === 'rows' && Array.isArray(raw) ? raw : String(raw)
    })
    if (action.prefill) {
      const kunci = (row && row.ID) || 'new'
      setFormState({ action: { ...action, fields }, row, initial: { ...initial }, busy: false, error: '', loading: true })
      action.prefill()
        .then((v) => setFormState((f) => (f && f.action.module === action.module && ((f.row && f.row.ID) || 'new') === kunci ? { ...f, initial: { ...f.initial, ...v }, loading: false } : f)))
        .catch(() => setFormState((f) => (f && f.action.module === action.module ? { ...f, loading: false } : f)))
      return
    }
    if (extra && typeof extra === 'object') Object.assign(initial, extra)
    setFormState({ action: { ...action, fields }, row, initial, busy: false, error: '' })
  }

  async function submitForm(values) {
    if (!formState) return
    const { action, row } = formState
    setFormState((f) => ({ ...f, busy: true, error: '' }))
    if (action.kind === 'preview-html') {
      try {
        const res = await api.moduleRead(action.module, action.filter ? action.filter(values, row) : values)
        const r = res.result || {}
        const html = typeof r === 'string' ? r : r.html || r.data || ''
        setPratinjau({ judul: action.judul || action.label, html })
        setFormState(null)
      } catch (e) {
        setFormState((f) => ({ ...f, busy: false, error: e.message || String(e) }))
      }
      return
    }
    try {
      const payload = action.payload ? action.payload(values, row) : values
      const res = await api.moduleWrite(action.module, payload)
      const r = res?.result || {}
      if (r.success === false) {
        setFormState((f) => ({ ...f, busy: false, error: r.message || 'Gagal menyimpan' }))
        return
      }
      if (action.openPdf) bukaPdfHasil(r)
      let catatanEkstra = ''
      if (action.after) {
        try {
          await action.after(values, r, row)
        } catch (eAfter) {
          catatanEkstra = ' (catatan: ' + (eAfter.message || eAfter) + ')'
        }
      }
      if (action.kind === 'share-link' && r.url) {
        try { await navigator.clipboard.writeText(r.url) } catch (_e) { /* clipboard opsional */ }
        setNotice({ type: 'ok', text: `${action.label}: ${r.url} (disalin ke clipboard)` })
      } else {
        setNotice({ type: 'ok', text: `${action.label || 'Simpan'}: ${r.message || 'berhasil.'}${catatanEkstra}` })
      }
      setFormState(null)
      muatUlang()
    } catch (e) {
      setFormState((f) => ({ ...f, busy: false, error: e.message || String(e) }))
    }
  }

  async function runAction(a, row) {
    if (a.kind === 'form') {
      openForm(a, row)
      return
    }
    if (a.kind === 'spj') {
      setSpjRow(row)
      return
    }
    if (a.kind === 'rab-items') {
      setRabRow(row)
      return
    }
    if (a.kind === 'surat-edit') {
      setSuratEditRow(row)
      return
    }
    if (a.kind === 'draf-laporan-ai') {
      setDrafLaporanRow(row)
      return
    }
    if (a.kind === 'scan-sk') {
      setScanSk({ judul: a.label, modul: a.module, peta: a.peta, create: currentTab?.create })
      return
    }
    if (a.kind === 'preview-html') {
      setBusyId(id)
      setNotice(null)
      try {
        const res = await api.moduleRead(a.module, a.filter ? a.filter(row) : {})
        const r = res.result || {}
        const html = typeof r === 'string' ? r : r.html || r.data || ''
        setPratinjau({ judul: a.judul || a.label, html })
      } catch (e) {
        setNotice({ type: 'err', text: 'Pratinjau gagal: ' + (e.message || e) })
      } finally {
        setBusyId('')
      }
      return
    }
    if (a.kind === 'qr') {
      setQrState({ title: a.title || a.label, url: a.url(row) })
      return
    }
    if (a.kind === 'doc-private') {
      setBusyId(id)
      setNotice(null)
      try {
        const res = await api.moduleRead('dokumenPenduduk', { fileId: a.fileId(row) })
        const r = res.result || {}
        if (r.success === false) throw new Error(r.message || 'Dokumen tidak dapat dibuka')
        if (!r.base64) throw new Error('Dokumen kosong')
        const bin = atob(r.base64)
        const arr = new Uint8Array(bin.length)
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i)
        const url = URL.createObjectURL(new Blob([arr], { type: r.mime || 'application/pdf' }))
        window.open(url, '_blank')
        setTimeout(() => URL.revokeObjectURL(url), 120000)
      } catch (e) {
        setNotice({ type: 'err', text: 'Buka dokumen gagal: ' + (e.message || e) })
      } finally {
        setBusyId('')
      }
      return
    }
    if (a.kind === 'open') {
      const url = a.url(row)
      if (url) window.open(url, '_blank', 'noopener')
      return
    }
    if (a.kind === 'chart') {
      setChartRow(row)
      return
    }
    if (a.kind === 'scan-surat') {
      setScanSuratOpen(true)
      return
    }
    if (a.kind === 'buku-tabungan') {
      setBukuRow(row)
      return
    }
    if (a.kind === 'foto-agenda') {
      setFotoRow(row)
      return
    }
    if (a.kind === 'anggota-kk') {
      setAnggotaRow(row)
      return
    }
    if (a.kind === 'scan-ktp') {
      setKtpRow(row)
      return
    }
    if (a.kind === 'sk-generator') {
      setSkOpen(true)
      return
    }
    if (a.kind === 'scan-hukum') {
      setScanHukumOpen(true)
      return
    }
    if (a.kind === 'scan-undangan') {
      setScanUndanganOpen(true)
      return
    }
    if (a.kind === 'trigger-pinjam') {
      setTriggerPinjamOpen(true)
      return
    }
    if (a.kind === 'pembersihan-draft') {
      setBersihOpen(true)
      return
    }
    if (a.kind === 'anc') {
      setAncRow(row)
      return
    }
    if (a.kind === 'sdidtk') {
      setSdidtkRow(row)
      return
    }
    if (a.kind === 'kartu-nasabah') {
      setKartuRow(row)
      return
    }
    if (a.kind === 'program') {
      setProgramRow(row)
      return
    }
    if (a.kind === 'pdf') {
      const cmsg = typeof a.confirm === 'function' ? a.confirm(row) : a.confirm
      if (cmsg && !(await confirmDialog({ title: a.label, message: cmsg, type: 'warning' }))) return
      setBusyId(id)
      setNotice(null)
      try {
        const res = await api.moduleWrite(a.module, a.payload ? a.payload(row, filter) : { id: row.ID })
        const r = res.result || {}
        if (r.success === false) throw new Error(r.message || 'Gagal membuat PDF')
        bukaPdfHasil(r)
        setNotice({ type: 'ok', text: `${a.label}: ${r.message || 'PDF dibuat.'}` })
      } catch (e) {
        setNotice({ type: 'err', text: `${a.label} gagal: ${e.message || e}` })
      } finally {
        setBusyId('')
      }
      return
    }
    if (a.kind === 'unduh') {
      setBusyId(id)
      setNotice(null)
      try {
        const res = await api.moduleWrite(a.module, { id: row.ID })
        const r = res.result || {}
        if (r.success === false) throw new Error(r.message || 'Gagal mengunduh')
        if (!r.data) throw new Error(r.message || 'Server tidak mengirim file')
        unduhBlob(r.fileName || a.namaFile || 'unduhan.zip', base64KeBytes(r.data), a.mime || 'application/zip')
        setNotice({ type: 'ok', text: `${a.label}: file diunduh.` })
      } catch (e) {
        setNotice({ type: 'err', text: `${a.label} gagal: ${e.message || e}` })
      } finally {
        setBusyId('')
      }
      return
    }
    if (a.kind === 'otp') {
      const cmsg = typeof a.confirm === 'function' ? a.confirm(row) : a.confirm
      if (cmsg && !(await confirmDialog({ title: a.label, message: cmsg, type: 'warning' }))) return
      setOtpState({ action: a, row })
      return
    }
    if (a.kind === 'profil360') {
      const nik = String(row.NIK || '').replace(/^'/, '').trim()
      if (nik) onBukaProfil360?.(nik)
      return
    }
    if (a.kind === 'detail') {
      setDetailState({ action: a, loading: true, error: '', sections: [] })
      try {
        const reads = a.reads || []
        const results = await Promise.allSettled(
          reads.map((rd) => api.moduleRead(rd.module, rd.filter ? rd.filter(row) : {})),
        )
        const sections = results.map((r, i) => {
          const rd = reads[i]
          if (r.status !== 'fulfilled') {
            return { label: rd.label, error: r.reason?.message || String(r.reason) }
          }
          return buildDetailSection(rd.label, r.value?.result, rd.mode)
        })
        setDetailState({ action: a, loading: false, error: '', sections })
      } catch (e) {
        setDetailState({ action: a, loading: false, error: e.message || String(e), sections: [] })
      }
      return
    }
    const id = row.ID || row.id || ''
    const confirmMsg = typeof a.confirm === 'function' ? a.confirm(row) : a.confirm
    if (confirmMsg && !(await confirmDialog({ title: a.label, message: confirmMsg, type: a.kind === 'delete' ? 'danger' : 'warning', confirmText: a.kind === 'delete' ? 'Ya, Hapus' : 'Ya, Lanjutkan' }))) return
    let payload = a.payload ? a.payload(row) : {}
    if (a.ask) {
      const v = await promptDialog({ title: a.label, message: a.ask, multiline: true })
      if (v == null || !v.trim()) return
      payload = { ...payload, catatan: v.trim() }
    }
    setBusyId(id)
    setNotice(null)
    try {
      const res = await api.moduleWrite(a.module, payload)
      const r = res?.result || {}
      if (r.success === false) {
        setNotice({ type: 'err', text: `${a.label} gagal: ${r.message || 'tidak diketahui'}` })
      } else {
        setNotice({ type: 'ok', text: `${a.label}: ${r.message || 'berhasil.'}` })
        muatUlang()
      }
    } catch (e) {
      setNotice({ type: 'err', text: `${a.label} gagal: ${e.message || e}` })
    } finally {
      setBusyId('')
    }
  }

  const bisaEkspor =
    currentTab?.read?.module &&
    !['settings', 'static', 'map', 'surat-builder', 'rak-editor', 'pos', 'pos-riwayat'].includes(currentTab?.kind)

  const idBaris = (row) => String(row.ID ?? row.id ?? '')
  const jumlahDipilih = Object.keys(dipilih).filter((k) => dipilih[k]).length
  function togglePilih(id) {
    setDipilih((d) => ({ ...d, [id]: !d[id] }))
  }
  function togglePilihSemua() {
    const semua = rowsTampil.map(idBaris).filter(Boolean)
    const semuaTerpilih = semua.length > 0 && semua.every((id) => dipilih[id])
    const next = {}
    if (!semuaTerpilih) semua.forEach((id) => { next[id] = true })
    setDipilih(next)
  }

  async function mergeSurat() {
    const ids = Object.keys(dipilih).filter((k) => dipilih[k])
    if (!ids.length) return
    if (ids.length > 10) { setNotice({ type: 'err', text: 'Maksimal 10 surat untuk merge PDF.' }); return }
    setBulkBusy(true)
    setNotice(null)
    try {
      const res = await api.moduleWrite('mergeSuratPdf', { ids })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengambil PDF')
      const list = Array.isArray(r.data) ? r.data : []
      if (!list.length) throw new Error('Tidak ada PDF yang bisa digabung')
      const PDFLib = await muatPdfLib()
      const merged = await PDFLib.PDFDocument.create()
      for (const item of list) {
        const doc = await PDFLib.PDFDocument.load(base64KeBytes(item.base64))
        const pages = await merged.copyPages(doc, doc.getPageIndices())
        pages.forEach((pg) => merged.addPage(pg))
      }
      const bytes = await merged.save()
      unduhBlob(`Merge_Surat_${new Date().toISOString().slice(0, 10)}.pdf`, bytes, 'application/pdf')
      setNotice({ type: 'ok', text: `${list.length} surat digabung menjadi satu PDF.` })
    } catch (e) {
      setNotice({ type: 'err', text: 'Merge gagal: ' + (e.message || e) })
    } finally {
      setBulkBusy(false)
    }
  }

  async function unduhZip() {
    const ids = Object.keys(dipilih).filter((k) => dipilih[k])
    if (!ids.length) return
    if (ids.length > 20) { setNotice({ type: 'err', text: 'Maksimal 20 surat untuk ZIP.' }); return }
    setBulkBusy(true)
    setNotice(null)
    try {
      const res = await api.moduleWrite('zipSuratArsip', { ids })
      const r = res.result || {}
      if (r.success === false || !r.data) throw new Error(r.message || 'Gagal membuat ZIP')
      unduhBlob(r.fileName || 'Arsip_Surat.zip', base64KeBytes(r.data), 'application/zip')
      setNotice({ type: 'ok', text: `ZIP berisi ${r.totalFiles || ids.length} surat diunduh${r.missing ? ` (${r.missing} gagal diambil)` : ''}.` })
    } catch (e) {
      setNotice({ type: 'err', text: 'ZIP gagal: ' + (e.message || e) })
    } finally {
      setBulkBusy(false)
    }
  }

  // Ekspor CSV instan dari baris yang sedang tampil (sudah terfilter & terurut).
  // Tidak memanggil backend, sehingga langsung jadi walau server lambat.
  function eksporCsv() {
    const cols = columns.filter(([k]) => k !== '__aksi')
    if (!rowsTampil.length || !cols.length) {
      setNotice({ type: 'err', text: 'Tidak ada baris untuk diekspor pada tampilan ini.' })
      return
    }
    const sel = (v) => {
      let s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)
      // Lindungi dari CSV/Formula injection saat dibuka di Excel/Sheets.
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
      return /[",\r\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    const baris = [
      cols.map(([, label]) => sel(label)).join(','),
      ...rowsTampil.map((r) => cols.map(([k]) => sel(r[k])).join(',')),
    ].join('\r\n')
    // BOM agar Excel membaca UTF-8 (tanda baca & aksara Indonesia) dengan benar.
    unduhBlob(
      `${moduleKey}_${currentTab?.id || 'data'}_${new Date().toISOString().slice(0, 10)}.csv`,
      new TextEncoder().encode('\uFEFF' + baris),
      'text/csv;charset=utf-8',
    )
    setNotice({ type: 'ok', text: `CSV diekspor (${rowsTampil.length} baris sesuai filter & urutan saat ini).` })
  }

  async function eksporExcel() {
    if (!currentTab?.read?.module) return
    setExporting(true)
    setNotice(null)
    try {
      const payload = { ...(currentTab.fixedFilter || {}), ...filter, page: 1, limit: 5000 }
      if (!currentTab.filters) delete payload.search
      if (!currentTab.filters?.some((f) => f.key === 'tahun')) delete payload.tahun
      if (!currentTab.filters?.some((f) => f.key === 'bulan')) delete payload.bulan

      const res = await api.moduleRead(currentTab.read.module, payload)
      const n = normalize(res?.result)
      const rows = n.rows.length ? n.rows : normalized.rows
      if (!rows.length) throw new Error('Tidak ada data untuk diekspor pada filter ini.')

      const XLSX = await muatXLSX()
      const cols = (columns.length ? columns : Object.keys(rows[0]).map((k) => [k, k])).filter(([k]) => k !== '__aksi')
      const aoa = [cols.map(([, label]) => label), ...rows.map((r) => cols.map(([k]) => r[k] ?? ''))]
      const ws = XLSX.utils.aoa_to_sheet(aoa)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Data')
      XLSX.writeFile(wb, `${moduleKey}_${new Date().toISOString().slice(0, 10)}.xlsx`)
      setNotice({ type: 'ok', text: `Excel diekspor (${rows.length} baris).` })
    } catch (e) {
      setNotice({ type: 'err', text: 'Ekspor gagal: ' + (e.message || e) })
    } finally {
      setExporting(false)
    }
  }

  if (!tabs.length) {
    return <div className="card"><div className="empty-state"><i className="fas fa-plug"></i><span className="state-title">Modul ini belum tersambung ke API.</span></div></div>
  }

  const menuMeta = MENU_CONFIG.find((m) => m.key === moduleKey)
  const awalFilter = defaultFilter(currentTab)
  const filterAktif = !!searchText.trim() || Object.keys(awalFilter).some((k) => String(filter[k] ?? '') !== String(awalFilter[k] ?? ''))
  const resetFilter = () => {
    setSearchText('')
    setFilter(awalFilter)
    setSort({ key: '', dir: 'asc' })
  }

  return (
    <section className="animate-fade">
      <div className="page-header">
        <div style={{ minWidth: 0 }}>
          <div className="breadcrumb">
            <button type="button" className="bc-link" onClick={() => onNavigate && onNavigate('dashboard')}>
              <i className="fas fa-home"></i> Dashboard
            </button>
            {menuMeta && (
              <>
                <i className="fas fa-chevron-right bc-sep"></i>
                <span>{menuMeta.label}</span>
              </>
            )}
            {currentTab && (!menuMeta || currentTab.label !== menuMeta.label) && (
              <>
                <i className="fas fa-chevron-right bc-sep"></i>
                <span className="bc-current">{currentTab.label}</span>
              </>
            )}
          </div>
          <div className="page-title">{menuMeta?.label || currentTab?.label || ''}</div>
          <div className="page-desc">{currentTab?.note || MODULE_DESC[moduleKey] || 'Data langsung dari backend Apps Script.'}</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {filterAktif && (
            <button className="btn btn-ghost" type="button" onClick={resetFilter} title="Kembalikan pencarian & filter ke nilai awal">
              <i className="fas fa-filter-circle-xmark"></i> Reset filter
            </button>
          )}
          {currentTab?.aiQuery && (
            <button className="btn btn-ghost" type="button" onClick={() => setAiOpen(true)}>
              <i className="fas fa-robot"></i> AI Advisor
            </button>
          )}
          {bisaEkspor && rowsTampil.length > 0 && (
            <button className="btn btn-ghost" type="button" onClick={eksporCsv} title="Unduh baris yang sedang tampil sebagai CSV">
              <i className="fas fa-file-csv"></i> CSV
            </button>
          )}
          {bisaEkspor && (
            <button className="btn btn-ghost" type="button" onClick={eksporExcel} disabled={exporting || loading} title="Unduh seluruh data sesuai filter sebagai Excel">
              <i className={`fas ${exporting ? 'fa-spinner fa-spin' : 'fa-file-excel'}`}></i> Excel
            </button>
          )}
          <button className="btn btn-ghost" type="button" onClick={() => muatUlang()} disabled={loading || KIND_TANPA_READ.includes(currentTab?.kind)}>
            <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i> Muat ulang
          </button>
        </div>
      </div>

      {grupList.length > 1 && (
        <div className="tab-grup">
          {grupList.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`tab-grup-item ${grupAktif?.id === g.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(g.ids[0])
                setFilter(defaultFilter(tabs.find((x) => x.id === g.ids[0])))
                setSearchText('')
                setData(null)
                setError('')
                setFormState(null)
                setDetailState(null)
                setNotice(null)
                setSort({ key: '', dir: 'asc' })
                setDipilih({})
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
      )}

      {tabTampil.length > 1 && (
        <div className="sub-tabs-sticky">
          <div className="sub-tabs">
            {tabTampil.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`sub-tab ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(t.id)
                  setFilter(defaultFilter(t))
                  setSearchText('')
                  setData(null)
                  setError('')
                  setFormState(null)
                  setDetailState(null)
                  setNotice(null)
                  setSort({ key: '', dir: 'asc' })
                  setDipilih({})
                }}
              >
                <i className={t.icon}></i> {t.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <Suspense fallback={<div className="skeleton skeleton-card"></div>}>
      {currentTab?.create && (
        <div style={{ marginBottom: 'var(--s-md)' }}>
          <button className="btn btn-primary" type="button" onClick={() => openForm(currentTab.create, null)}>
            <i className="fas fa-plus"></i> {currentTab.create.label || 'Tambah'}
          </button>
        </div>
      )}

      {currentTab?.kind === 'static' && (
        <div style={{ display: 'grid', gap: 'var(--s-md)' }}>
          {(currentTab.content || []).map(([title, text]) => (
            <div className="card" key={title}>
              <h3>{title}</h3>
              {String(text).split('\n\n').map((par, i) => (
                <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 8 }} key={i}>{par}</p>
              ))}
            </div>
          ))}
        </div>
      )}

      {currentTab?.kind === 'map' && (
        <GisMap read={currentTab.read} simple={!!currentTab.simple} pdf={!!currentTab.pdf} />
      )}

      {currentTab?.kind === 'surat-builder' && <SuratBuilder onUndangan={() => openForm(AKSI_UNDANGAN_MASSAL, null)} onCounter={bukaCounter} onKeArsip={() => { setActiveTab('arsip-surat'); setData(null); setError('') }} />}

      {currentTab?.kind === 'rak-editor' && <RakEditor />}

      {currentTab?.kind === 'pos' && <PosKasir />}

      {currentTab?.kind === 'pos-riwayat' && <RiwayatKasir />}

      {currentTab?.kind === 'absensi-harian' && <AbsensiPanel />}

      {currentTab?.kind === 'pusat-publik' && <PusatPublik />}

      {currentTab?.kind === 'rekonsiliasi' && <RekonsiliasiPanel />}

      {currentTab?.kind === 'keuangan-alur' && <KeuanganAlurPanel role={userRole} />}

      {currentTab?.kind === 'report-builder' && <ReportBuilder />}

      {currentTab?.kind === 'agenda-kalender' && (
        <AgendaKalender
          onTambah={(preset) => openForm(AKSI_AGENDA.tambah, null, preset)}
          onEdit={(row) => openForm(AKSI_AGENDA.edit, row)}
          onPengumuman={(row) =>
            openForm(AKSI_PENGUMUMAN.tambah, null, {
              judul: 'Pengumuman: ' + (row.JUDUL_KEGIATAN || ''),
              isi: `Diberitahukan kepada seluruh warga bahwa akan dilaksanakan kegiatan "${row.JUDUL_KEGIATAN || ''}".\n\nHari/Tanggal: ${String(row.TANGGAL_MULAI || '').slice(0, 10)}\nTempat: ${row.TEMPAT || '-'}\n\nDemikian pengumuman ini disampaikan, atas perhatiannya diucapkan terima kasih.`,
              tanggal_mulai: new Date().toISOString().slice(0, 10),
              tanggal_selesai: String(row.TANGGAL_SELESAI || row.TANGGAL_MULAI || '').slice(0, 10),
              prioritas: 'Biasa',
              status: 'Aktif',
            })
          }
        />
      )}

      {currentTab?.kind === 'agenda-dokumentasi' && <AgendaDokumentasi />}

      {currentTab?.kind === 'harga-input' && <HargaInput />}

      {currentTab?.kind === 'antrian-petugas' && <AntrianPetugas />}

      {currentTab?.kind === 'ekspor-data' && <EksporData mode="ekspor" />}

      {currentTab?.kind === 'ekspor-splp' && <EksporData mode="splp" />}

      {currentTab?.kind === 'backup-panel' && <BackupPanel />}

      {currentTab?.kind === 'ai-query' && <AiQuery context={currentTab?.aiContext || (moduleKey === 'ekonomi' ? 'ekonomi' : 'penduduk')} />}

      {currentTab?.kind === 'integrasi-panel' && <IntegrasiPanel />}

      {currentTab?.kind === 'peta-batas' && <PetaBatas />}

      {currentTab?.kind === 'pengingat-agenda' && <PengingatAgenda />}

      {currentTab?.kind === 'status-sistem' && <StatusSistem />}

      {currentTab?.kind === 'impor-penduduk' && <ImportPenduduk />}

      {currentTab?.kind === 'nominatif' && <NominatifPanel />}

      {currentTab?.kind === 'bansos-laporan' && <BansosLaporan />}

      {currentTab?.kind === 'pembangunan-laporan' && <PembangunanLaporan />}

      {currentTab?.kind === 'kapasitas-form' && <KapasitasForm />}

      {currentTab?.kind === 'bumdes-laporan' && <BumdesLaporan />}

      {currentTab?.kind === 'pemeliharaan-panel' && <PemeliharaanPanel />}

      {currentTab?.kind === 'laporan-otomatis-panel' && <LaporanOtomatisPanel />}

      {currentTab?.kind === 'deteksi-hama' && <DeteksiHama />}

      {currentTab?.kind === 'video-tv' && <VideoTV />}

      {!['static', 'map', 'surat-builder', 'rak-editor', 'pos', 'pos-riwayat', 'absensi-harian', 'pusat-publik', 'rekonsiliasi', 'report-builder', 'agenda-kalender', 'agenda-dokumentasi', 'harga-input', 'antrian-petugas', 'ekspor-data', 'ekspor-splp', 'backup-panel', 'ai-query', 'integrasi-panel', 'peta-batas', 'pengingat-agenda', 'status-sistem', 'impor-penduduk', 'nominatif', 'bansos-laporan', 'pembangunan-laporan', 'kapasitas-form', 'bumdes-laporan', 'pemeliharaan-panel', 'laporan-otomatis-panel', 'deteksi-hama', 'video-tv'].includes(currentTab?.kind) && (
        <>
          {statsData && <MetaStats meta={statsData} />}

          {!loading && (currentTab?.aiPanels || []).map((pnl) => {
            const v = panelData[pnl.module]
            return (
              <div className="card" key={pnl.module} style={{ marginBottom: 'var(--s-md)', borderLeft: '4px solid var(--accent)' }}>
                <h3><i className="fas fa-robot" style={{ color: 'var(--accent)' }}></i> {pnl.label}</h3>
                {v === undefined ? (
                  <p className="muted">
                    <i className={`fas ${panelStalled ? 'fa-hourglass-half' : 'fa-spinner fa-spin'}`}></i>{' '}
                    {panelStalled ? 'Analisis AI masih diproses server (bisa lebih dari 20 detik). Halaman lain tetap dapat digunakan.' : 'Memuat analisis AI…'}
                  </p>
                ) : typeof v === 'string' ? (
                  <p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{v}</p>
                ) : (
                  (() => {
                    const n = normalize(v)
                    if (n.meta && n.meta.success === false) return <p className="err" style={{ margin: 0 }}>{String(n.meta.message || 'Gagal memuat analisis AI.')}</p>
                    if (n.meta) return <MetaStats meta={n.meta} />
                    return <p className="muted" style={{ margin: 0 }}>Tidak ada analisis.</p>
                  })()
                )}
              </div>
            )
          })}

          {currentTab?.filters && (
            <div className="filter-bar">
              {currentTab.filters.map((f) => (
                <div className={`filter-group ${f.type === 'text' && f.key === 'search' ? 'grow' : ''}`} key={f.key}>
                  <label className="filter-label" htmlFor={`filter-${f.key}`}>{f.label}</label>
                  {f.type === 'select' ? (
                    <select
                      id={`filter-${f.key}`}
                      className="filter-select"
                      value={filter[f.key] ?? ''}
                      onChange={(e) => setFilter((prev) => ({ ...prev, [f.key]: e.target.value, page: 1 }))}
                    >
                      {(f.options || []).map((o) => (
                        <option key={o} value={o}>{o === '' ? 'Semua' : o}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id={`filter-${f.key}`}
                      className="filter-input"
                      type={f.type === 'number' ? 'number' : 'text'}
                      placeholder={f.placeholder || ''}
                      value={f.key === 'search' ? searchText : (filter[f.key] ?? '')}
                      onChange={(e) =>
                        f.key === 'search'
                          ? setSearchText(e.target.value)
                          : setFilter((prev) => ({ ...prev, [f.key]: e.target.value, page: 1 }))
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="alert-box err" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <i className="fas fa-triangle-exclamation"></i>
              <span style={{ flex: 1 }}>{error}</span>
              <button className="btn btn-ghost" type="button" style={{ padding: '2px 10px', minHeight: 28, fontSize: '0.75rem' }} onClick={() => muatUlang()}>
                <i className="fas fa-sync-alt"></i> Coba lagi
              </button>
            </div>
          )}
          {notice && (
            <div className={`alert-box ${notice.type === 'ok' ? 'info' : 'err'}`}>
              <i className={`fas ${notice.type === 'ok' ? 'fa-circle-check' : 'fa-triangle-exclamation'}`}></i> {notice.text}
            </div>
          )}

          {loading && (
            <>
              {loadElapsed >= 8 && (
                <div className="alert-box info" role="status" style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <i className="fas fa-hourglass-half"></i>
                  <span>Server masih memproses data ({loadElapsed} dtk). Halaman lain tetap dapat digunakan.</span>
                  <button type="button" className="btn btn-ghost" onClick={() => muatUlang()}>
                    <i className="fas fa-rotate-right"></i> Muat ulang
                  </button>
                </div>
              )}
              <div className="skeleton skeleton-card"></div>
              <div className="skeleton skeleton-card"></div>
            </>
          )}

          {!loading && !error && (
            <>
              {currentTab?.kind === 'settings' ? (
                <SettingsView result={data} onReload={() => muatUlang()} />
              ) : (
                <>
                  {normalized.meta && normalized.rows.length === 0 && <MetaStats meta={normalized.meta} />}

                  {(normalized.rows.length > 0 || currentTab?.kind === 'table') && (
                    <>
                      {currentTab?.selectable && jumlahDipilih > 0 && (
                        <div className="alert-box info" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <strong>{jumlahDipilih} surat dipilih</strong>
                          <button className="btn btn-primary" type="button" onClick={mergeSurat} disabled={bulkBusy}>
                            {bulkBusy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-file-pdf"></i> Merge PDF</>}
                          </button>
                          <button className="btn btn-ghost" type="button" onClick={unduhZip} disabled={bulkBusy}>
                            <i className="fas fa-file-archive"></i> Download ZIP
                          </button>
                          <button className="btn btn-ghost" type="button" onClick={() => setDipilih({})}>Batal Pilih</button>
                        </div>
                      )}
                      <div className="table-wrapper">
                        <table className="data-table">
                          <thead>
                            <tr>
                              {currentTab?.selectable && (
                                <th style={{ width: 36 }}>
                                  <input
                                    type="checkbox"
                                    title="Pilih semua di halaman ini"
                                    checked={rowsTampil.length > 0 && rowsTampil.every((r) => dipilih[idBaris(r)])}
                                    onChange={togglePilihSemua}
                                  />
                                </th>
                              )}
                              {columns.map(([key, label]) => {
                                const bisaUrut = key !== '__aksi'
                                const arah = sort.key === key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'
                                const toggleSort = () => bisaUrut && setSort((x) => ({ key, dir: x.key === key && x.dir === 'asc' ? 'desc' : 'asc' }))
                                return (
                                  <th
                                    key={key}
                                    scope="col"
                                    className={key === '__aksi' ? 'aksi-sticky' : ''}
                                    aria-sort={bisaUrut ? arah : undefined}
                                    tabIndex={bisaUrut ? 0 : undefined}
                                    role={bisaUrut ? 'button' : undefined}
                                    onClick={toggleSort}
                                    onKeyDown={(e) => {
                                      if (bisaUrut && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleSort() }
                                    }}
                                    style={{ cursor: bisaUrut ? 'pointer' : 'default', userSelect: 'none' }}
                                    title={bisaUrut ? 'Klik atau tekan Enter untuk mengurutkan' : ''}
                                  >
                                    {label}
                                    {bisaUrut && (
                                      <i className={`fas fa-sort${sort.key === key ? (sort.dir === 'asc' ? '-up' : '-down') : ''}`} style={{ marginLeft: 6, opacity: sort.key === key ? 0.9 : 0.3 }}></i>
                                    )}
                                  </th>
                                )
                              })}
                            </tr>
                          </thead>
                          <tbody>
                            {normalized.rows.length === 0 && (
                              <tr><td colSpan={Math.max(1, columns.length)} className="empty">Tidak ada data pada filter ini.</td></tr>
                            )}
                            {rowsTampil.map((row, i) => (
                              <tr key={i}>
                                {currentTab?.selectable && (
                                  <td>
                                    <input type="checkbox" checked={!!dipilih[idBaris(row)]} onChange={() => togglePilih(idBaris(row))} />
                                  </td>
                                )}
                                {columns.map(([key]) =>
                                  key === '__aksi' ? (
                                    <td key={key} className="row-actions aksi-sticky">
                                      {(currentTab.actions || [])
                                        .filter((a) => (a.show ? a.show(row) : true))
                                        .map((a) => {
                                          const rowId = row.ID || row.id || ''
                                          const busy = busyId && busyId === rowId
                                          return (
                                            <button
                                              key={a.label}
                                              className="btn btn-ghost btn-icon-only"
                                              type="button"
                                              title={a.label}
                                              aria-label={a.label}
                                              disabled={busy}
                                              onClick={() => runAction(a, row)}
                                            >
                                              <i className={busy ? 'fas fa-spinner fa-spin' : a.icon}></i>
                                            </button>
                                          )
                                        })}
                                    </td>
                                  ) : (
                                    <td key={key} title={row[key] == null ? '' : String(row[key])} style={{ maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                      {fmt(key, row[key])}
                                    </td>
                                  ),
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="pagination">
                        <span className="pagination-info">
                          Menampilkan {normalized.rows.length} dari {normalized.total.toLocaleString('id-ID')} data
                        </span>
                        <div className="pagination-controls">
                          <select
                            value={filter.limit || 25}
                            onChange={(e) => setFilter((f) => ({ ...f, limit: Number(e.target.value), page: 1 }))}
                            style={{ width: 'auto', margin: 0, padding: '4px 8px', fontSize: '0.75rem' }}
                            title="Baris per halaman"
                          >
                            {[25, 50, 100].map((n) => <option key={n} value={n}>{n}/hal</option>)}
                          </select>
                          <button
                            className="btn btn-ghost"
                            type="button"
                            disabled={Number(filter.page) <= 1}
                            onClick={() => setFilter((f) => ({ ...f, page: Math.max(1, Number(f.page) - 1) }))}
                          >
                            <i className="fas fa-chevron-left"></i> Sebelumnya
                          </button>
                          <span className="pagination-info" style={{ alignSelf: 'center', padding: '0 8px' }}>
                            Halaman {normalized.page || filter.page} / {normalized.totalPages || 1}
                          </span>
                          <button
                            className="btn btn-ghost"
                            type="button"
                            disabled={Number(filter.page) >= Number(normalized.totalPages || 1)}
                            onClick={() => setFilter((f) => ({ ...f, page: Number(f.page) + 1 }))}
                          >
                            Berikutnya <i className="fas fa-chevron-right"></i>
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {normalized.rows.length === 0 && !normalized.meta && !KIND_TANPA_READ.includes(currentTab?.kind) && (
                    <div className="empty-state">
                      <i className="fas fa-inbox"></i>
                      <span className="state-title">Tidak ada data.</span>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}

      </Suspense>

      <Suspense fallback={null}>
      {otpState && (
        <OtpAction
          title={otpState.action.label}
          aksi={otpState.action.aksi}
          contextId={otpState.action.contextId ? otpState.action.contextId(otpState.row, filter) : ''}
          onVerified={async (otpToken) => {
            const payload = otpState.action.finalPayload
              ? otpState.action.finalPayload(otpState.row, otpToken, filter)
              : { otpToken }
            const res = await api.moduleWrite(otpState.action.finalModule, payload)
            const r = res.result || {}
            if (r.success === false) throw new Error(r.message || 'Aksi gagal')
            setNotice({ type: 'ok', text: r.message || 'Berhasil.' })
            muatUlang()
          }}
          onClose={() => setOtpState(null)}
        />
      )}

      {formState && (
        <FormModal
          key={`${formState.action.module}-${formState.row?.ID || 'new'}`}
          title={formState.action.title || formState.action.label}
          fields={formState.action.fields || []}
          initial={formState.initial}
          loading={formState.loading}
          busy={formState.busy}
          error={formState.error}
          submitLabel={formState.action.submitLabel || 'Simpan'}
          onSubmit={submitForm}
          onClose={() => setFormState(null)}
        />
      )}

      {rabRow && <RabItems row={rabRow} onClose={() => setRabRow(null)} />}

      {qrState && <QrModal title={qrState.title} url={qrState.url} onClose={() => setQrState(null)} />}

      {pratinjau && <PreviewHtml judul={pratinjau.judul} html={pratinjau.html} onClose={() => setPratinjau(null)} />}

      {drafLaporanRow && (
        <DrafLaporanAI
          row={drafLaporanRow}
          onClose={() => setDrafLaporanRow(null)}
          onIsiForm={(nilai) => openForm(AKSI_LAPORAN_PERJADIN.isi, drafLaporanRow, nilai)}
        />
      )}

      {scanSk && scanSk.create && (
        <ScanSK
          judul={scanSk.judul}
          modul={scanSk.modul}
          peta={scanSk.peta}
          create={scanSk.create}
          onClose={() => setScanSk(null)}
          onIsiForm={(nilai) => openForm(scanSk.create, null, nilai)}
        />
      )}

      {scanSuratOpen && currentTab?.create && (
        <ScanSurat
          onClose={() => setScanSuratOpen(false)}
          onIsiForm={(nilai) => openForm(currentTab.create, null, nilai)}
        />
      )}

      {chartRow && <GrafikTumbuh row={chartRow} onClose={() => setChartRow(null)} />}

      {bukuRow && <BukuTabungan row={bukuRow} onClose={() => setBukuRow(null)} />}

      {fotoRow && <FotoAgenda row={fotoRow} onClose={() => setFotoRow(null)} />}

      {anggotaRow && <AnggotaKK row={anggotaRow} onClose={() => setAnggotaRow(null)} />}

      {ktpRow && <ScanKtp row={ktpRow} onClose={() => setKtpRow(null)} />}

      {ancRow && <AncModal row={ancRow} onClose={() => setAncRow(null)} />}

      {sdidtkRow && <SdidtkModal row={sdidtkRow} onClose={() => setSdidtkRow(null)} />}

      {kartuRow && <KartuNasabah row={kartuRow} onClose={() => setKartuRow(null)} />}

      {bersihOpen && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setBersihOpen(false)}>
          <div className="modal-dialog" style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3>Pembersihan Draft Otomatis</h3>
              <button type="button" className="modal-close" onClick={() => setBersihOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <PembersihanDraft />
            </div>
          </div>
        </div>
      )}

      {triggerPinjamOpen && <TriggerPinjam onClose={() => setTriggerPinjamOpen(false)} />}

      {scanUndanganOpen && (
        <ScanUndangan
          onClose={() => setScanUndanganOpen(false)}
          onIsiForm={(nilai) => openForm(MODULES.perjadin.tabs.find((t) => t.id === 'spt').create, null, nilai)}
        />
      )}

      {scanHukumOpen && (
        <ScanHukum
          onClose={() => setScanHukumOpen(false)}
          onIsiForm={(nilai) => openForm(MODULES.administrasi.tabs.find((t) => t.id === 'hukum').create, null, nilai)}
        />
      )}

      {skOpen && (
        <SKGenerator
          onClose={() => setSkOpen(false)}
          onIsiForm={(nilai) => openForm(MODULES.administrasi.tabs.find((t) => t.id === 'hukum').create, null, nilai)}
        />
      )}

      {suratEditRow && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setSuratEditRow(null)}>
          <div className="modal-dialog" style={{ maxWidth: 1000, width: '96%' }}>
            <div className="modal-header">
              <h3>Edit Draft Surat</h3>
              <button type="button" className="modal-close" onClick={() => setSuratEditRow(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <SuratBuilder
                editRow={suratEditRow}
                onDone={(msg) => {
                  setSuratEditRow(null)
                  setNotice({ type: 'ok', text: msg || 'Draft diperbarui.' })
                  muatUlang()
                }}
              />
            </div>
          </div>
        </div>
      )}

      {aiOpen && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setAiOpen(false)}>
          <div className="modal-dialog" style={{ maxWidth: 780 }}>
            <div className="modal-header">
              <h3><i className="fas fa-robot"></i> AI Advisor</h3>
              <button type="button" className="modal-close" onClick={() => setAiOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <AiQuery context={currentTab?.aiQuery || 'penduduk'} />
            </div>
          </div>
        </div>
      )}

      {detailState && (
        <DetailModal
          title={detailState.action.title || detailState.action.label}
          loading={detailState.loading}
          error={detailState.error}
          sections={detailState.sections}
          onClose={() => setDetailState(null)}
        />
      )}

      {programRow && (
        <ProgramDetail
          program={programRow}
          onClose={() => setProgramRow(null)}
          onChanged={() => muatUlang()}
        />
      )}

      {spjRow && (
        <SpjForm
          row={spjRow}
          onClose={() => setSpjRow(null)}
          onSaved={() => {
            setSpjRow(null)
            setNotice({ type: 'ok', text: 'SPJ tersimpan.' })
            muatUlang()
          }}
        />
      )}
      </Suspense>
    </section>
  )
}
