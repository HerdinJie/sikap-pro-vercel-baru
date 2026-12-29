import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import { toastError, toastInfo, toastSuccess, useModalEsc } from './ui.jsx'

const IDLE_TOTAL_MS = 15 * 60 * 1000
const IDLE_WARNING_MS = 2 * 60 * 1000

// Info banner: inform user bahwa waktu respons dipengaruhi backend GAS (Spreadsheet/Sheets API),
// bukan bug kode. Tunjukkan hanya sekali per sesi dan bersihkan setelah aktivitas.
const LATENCY_BANNER_KEY = 'sikap_latency_banner_shown'
import { MENU_CONFIG, MENU_GROUPS } from './modules.js'
import { BarCard, DoughnutCard, PiramidaChart, TrenChart, TopList } from './ChartsLazy.jsx'
import ModulePage, { prefetchMenu, mulaiPrefetchIdle, batalPrefetchIdle, catatMenuDipakai } from './ModulePage.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import { bantuanUntuk } from './bantuan.js'
import PublikPage from './PublikPage.jsx'
import WargaPage from './WargaPage.jsx'
import DisplayTV from './DisplayTV.jsx'
import DashboardTV from './DashboardTV.jsx'
import KiosK from './KiosK.jsx'
import FormModal from './FormModal.jsx'
import VerifyPage from './VerifyPage.jsx'
import ReportPublikPage from './ReportPublikPage.jsx'
import PantauPage from './PantauPage.jsx'

// Modal Profil 360 Warga (5 tab lintas sektor + peta aset) dimuat malas agar tidak
// menambah ukuran bundle awal; Leaflet hanya ikut chunk ini.
const ProfilWarga360 = lazy(() => import('./ProfilWarga360.jsx'))

// Aksi Cepat per jabatan — diadaptasi dari renderQuickActions() aplikasi asli GAS.
// Format: [label, moduleKey, subTabId, icon]. Sub-tab kosong = tab pertama modul.
const AKSI_CEPAT_ROLE = {
  KADES: [
    ['Laporan Kades', 'laporan', 'eksekutif', 'fas fa-file-invoice'],
    ['Surat Menunggu', 'surat', 'approval', 'fas fa-file-pen'],
    ['Pantau Pengaduan', 'pengaduan', '', 'fas fa-comment-dots'],
    ['Buka Agenda', 'agenda', 'kalender', 'fas fa-calendar-days'],
    ['Buka Laporan', 'laporan', 'pusat', 'fas fa-chart-line'],
  ],
  SEKDES: [
    ['Laporan Kades', 'laporan', 'eksekutif', 'fas fa-file-invoice'],
    ['Buat Surat', 'surat', 'buat-surat', 'fas fa-file-pen'],
    ['Arsip Surat', 'surat', 'arsip-surat', 'fas fa-folder-open'],
    ['Data Penduduk', 'penduduk', 'data-penduduk', 'fas fa-user-plus'],
    ['Catat Kas', 'keuangan', 'bku', 'fas fa-coins'],
    ['Catat Pengaduan', 'pengaduan', '', 'fas fa-comment-dots'],
    ['Tambah Kegiatan', 'agenda', 'kegiatan', 'fas fa-calendar-plus'],
    ['Perjalanan Dinas', 'perjadin', 'spt', 'fas fa-route'],
    ['Buka Laporan', 'laporan', 'pusat', 'fas fa-chart-line'],
  ],
  ADMIN: [
    ['Buat Surat', 'surat', 'buat-surat', 'fas fa-file-pen'],
    ['Arsip Surat', 'surat', 'arsip-surat', 'fas fa-folder-open'],
    ['Data Penduduk', 'penduduk', 'data-penduduk', 'fas fa-user-plus'],
    ['Catat Kas', 'keuangan', 'bku', 'fas fa-coins'],
    ['Catat Pengaduan', 'pengaduan', '', 'fas fa-comment-dots'],
    ['Tambah Kegiatan', 'agenda', 'kegiatan', 'fas fa-calendar-plus'],
    ['Buka Laporan', 'laporan', 'pusat', 'fas fa-chart-line'],
  ],
  BENDAHARA: [
    ['Catat Kas', 'keuangan', 'bku', 'fas fa-coins'],
    ['Buka RAB', 'keuangan', 'rab', 'fas fa-clipboard-list'],
    ['SPP & SPJ', 'keuangan', 'spp', 'fas fa-file-signature'],
    ['Laporan Keuangan', 'keuangan', 'laporan', 'fas fa-chart-line'],
  ],
  KAUR_KEU: [
    ['Catat Kas', 'keuangan', 'bku', 'fas fa-coins'],
    ['Buka RAB', 'keuangan', 'rab', 'fas fa-clipboard-list'],
    ['SPP & SPJ', 'keuangan', 'spp', 'fas fa-file-signature'],
    ['Laporan Keuangan', 'keuangan', 'laporan', 'fas fa-chart-line'],
  ],
  OPERATOR: [
    ['Buat Surat', 'surat', 'buat-surat', 'fas fa-file-pen'],
    ['Arsip Surat', 'surat', 'arsip-surat', 'fas fa-folder-open'],
    ['Data Penduduk', 'penduduk', 'data-penduduk', 'fas fa-user-plus'],
    ['Catat Pengaduan', 'pengaduan', '', 'fas fa-comment-dots'],
    ['Tambah Kegiatan', 'agenda', 'kegiatan', 'fas fa-calendar-plus'],
  ],
  USER: [
    ['Buat Surat', 'surat', 'buat-surat', 'fas fa-file-pen'],
    ['Data Penduduk', 'penduduk', 'data-penduduk', 'fas fa-user-plus'],
    ['Catat Pengaduan', 'pengaduan', '', 'fas fa-comment-dots'],
  ],
  WARGA: [
    ['Buat Pengaduan', 'pengaduan', '', 'fas fa-comment-dots'],
    ['Lihat Pengumuman', 'agenda', 'pengumuman', 'fas fa-bullhorn'],
  ],
}

function Dashboard({ startup, goTo }) {
  const dashboard = startup?.dashboard?.success ? startup.dashboard : null
  const stats = dashboard?.stats || {}
  const badges = dashboard?.badges || {}
  const alerts = Array.isArray(dashboard?.alerts) ? dashboard.alerts : []
  // Buang pemberitahuan yang isinya sudah tampil di strip "Hari ini di kampung".
  const KATA_STRIP = ['pengaduan', 'imunisasi', 'bansos', 'kegiatan', 'perjalanan dinas', 'surat']
  const alertsUnik = alerts.filter((a) => {
    const t = String(a.teks || a.message || '').toLowerCase()
    return !KATA_STRIP.some((k) => t.includes(k))
  })
  const user = startup?.user || dashboard?.user || {}
  const role = user?.role || 'WARGA'

  const [ringkasan, setRingkasan] = useState(null)
  const [ringkasanErr, setRingkasanErr] = useState('')
  const [ringkasanUnavailable, setRingkasanUnavailable] = useState(false)
  const [ringkasanLoading, setRingkasanLoading] = useState(true)
  const [ringkasanReload, setRingkasanReload] = useState(0)

  useEffect(() => {
    let cancelled = false
    setRingkasanLoading(true)
    setRingkasanErr('')
    api
      .moduleRead('ringkasanHariIni')
      .then((res) => {
        if (cancelled) return
        const r = res?.result
        if (r && r.success === false) setRingkasanErr(r.message || 'Tidak punya akses')
        else setRingkasan(r?.data || {})
      })
      .catch((e) => {
        if (cancelled) return
        const msg = e.message || String(e)
        // Backend lama belum punya Dashboard_Ext.gs → sembunyikan strip tanpa error merah.
        if (/tidak ditemukan|not found/i.test(msg)) setRingkasanUnavailable(true)
        else setRingkasanErr(msg)
      })
      .finally(() => !cancelled && setRingkasanLoading(false))
    return () => {
      cancelled = true
    }
  }, [ringkasanReload])

  const ringkasanItems = [
    ['surat_menunggu', 'fa-file-signature', 'surat menunggu persetujuan', 'surat', 'warn'],
    ['pengaduan_baru', 'fa-comment-dots', 'pengaduan baru', 'pengaduan', 'danger'],
    ['imunisasi_terlambat', 'fa-syringe', 'balita terlambat imunisasi', 'posyandu', 'danger'],
    ['bansos_menunggu', 'fa-hand-holding-heart', 'bansos belum tersalur', 'bansos', 'warn'],
    ['kegiatan_hari_ini', 'fa-calendar-day', 'kegiatan hari ini', 'agenda', 'info'],
    ['spt_hari_ini', 'fa-route', 'perjalanan dinas hari ini', 'perjadin', 'info'],
  ].filter(([key]) => Number(ringkasan?.[key]) > 0)

  const [pengumuman, setPengumuman] = useState([])
  const [agenda7, setAgenda7] = useState([])
  const [sektor, setSektor] = useState(null)
  const [tren, setTren] = useState(null)
  const [analitik, setAnalitik] = useState(null)

  useEffect(() => {
    let cancelled = false
    const now = new Date()
    const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

    api
      .moduleRead('pengumumanAktif')
      .then((r) => {
        if (cancelled) return
        const list = Array.isArray(r?.result) ? r.result : r?.result?.data || []
        const urut = { Mendesak: 0, Penting: 1 }
        setPengumuman(list.slice().sort((a, b) => (urut[a.PRIORITAS] ?? 2) - (urut[b.PRIORITAS] ?? 2)).slice(0, 3))
      })
      .catch(() => {})

    api
      .moduleRead('agendaBulan', { tahun: now.getFullYear(), bulan: now.getMonth() + 1 })
      .then((r) => {
        if (cancelled) return
        const list = Array.isArray(r?.result?.data) ? r.result.data : []
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const limit = new Date(today.getTime() + 7 * 86400000)
        const t0 = ymd(today)
        const t1 = ymd(limit)
        const next = list
          .filter((x) => {
            if (String(x.STATUS || '') === 'Dibatalkan') return false
            const mulai = String(x.TANGGAL_MULAI || '').slice(0, 10)
            const selesai = String(x.TANGGAL_SELESAI || mulai).slice(0, 10)
            return selesai >= t0 && mulai <= t1
          })
          .sort((a, b) => String(a.TANGGAL_MULAI).localeCompare(String(b.TANGGAL_MULAI)))
        setAgenda7(next.slice(0, 6))
      })
      .catch(() => {})

    api
      .moduleRead('dashboardAnalytics', { tahun: new Date().getFullYear(), rt: 'all' })
      .then((r) => !cancelled && setAnalitik(r?.result || null))
      .catch(() => {})

    api
      .moduleRead('trendDashboard')
      .then((r) => !cancelled && setTren(r?.result || null))
      .catch(() => {})

    api
      .moduleRead('sektorKampung')
      .then((r) => {
        if (cancelled) return
        const s = r?.result?.sektor ?? r?.result
        if (s && typeof s === 'object') setSektor(s)
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  const [jam, setJam] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setJam(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const tglWita = jam.toLocaleDateString('id-ID', { timeZone: 'Asia/Makassar', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const jamWita = jam.toLocaleTimeString('id-ID', { timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const jamAngka = Number(jam.toLocaleString('en-GB', { timeZone: 'Asia/Makassar', hour: '2-digit', hour12: false }))
  const sapaan = jamAngka >= 5 && jamAngka < 11 ? 'Selamat pagi' : jamAngka >= 11 && jamAngka < 15 ? 'Selamat siang' : jamAngka >= 15 && jamAngka < 18 ? 'Selamat sore' : 'Selamat malam'
  const subSapaan = jamAngka >= 5 && jamAngka < 15 ? 'Semoga hari ini produktif dan menyenangkan' : jamAngka >= 15 && jamAngka < 18 ? 'Terima kasih atas kerja keras hari ini' : 'Selamat beristirahat, besok pasti lebih baik'

  const trenData = (tren && (tren.data || tren)) || startup?.dashboard?.trend || null

  const cards = [
    ['Total Penduduk', stats.totalPenduduk, 'penduduk'],
    ['Total KK', stats.totalKK, 'kk'],
    ['Laki-laki', stats.laki],
    ['Perempuan', stats.perempuan],
    ['Surat Bulan Ini', dashboard?.surat_bulan_ini, 'surat'],
    ['Pengaduan', badges.pengaduan],
  ]

  return (
    <div className="dashboard animate-fade">
      <div className="dash-hero">
        <div className="dash-hero-left">
          <div className="dash-hero-sapaan">{sapaan}, Kak {String(user.nama || user.username || "").split(" ")[0]}</div>
          <div className="dash-hero-sub">{subSapaan}</div>
        </div>
        <div className="dash-hero-clock">
          <i className="fas fa-clock"></i> {tglWita} · {jamWita} WITA
        </div>
      </div>

      {!ringkasanUnavailable && (
      <div className="dash-strip">
        <div className="dash-strip-title"><i className="fas fa-bolt"></i> Hari ini di kampung</div>
        {ringkasanLoading && <span className="muted dash-strip-note">Memuat ringkasan…</span>}
        {!ringkasanLoading && ringkasanErr && (
          <span className="dash-strip-note err">
            <i className="fas fa-triangle-exclamation"></i> Ringkasan gagal dimuat: {ringkasanErr}
            <button type="button" className="btn btn-ghost dash-strip-retry" onClick={() => setRingkasanReload((k) => k + 1)}>
              <i className="fas fa-sync-alt"></i> Coba lagi
            </button>
          </span>
        )}
        {!ringkasanLoading && !ringkasanErr && ringkasanItems.length === 0 && (
          <span className="muted dash-strip-note">Tidak ada antrean mendesak hari ini.</span>
        )}
        {!ringkasanLoading && !ringkasanErr && ringkasanItems.map(([key, icon, label, target, tone]) => (
          <button type="button" className={`dash-chip ${tone}`} key={key} onClick={() => goTo(target)}>
            <i className={`fas ${icon}`}></i>
            <b>{Number(ringkasan[key]).toLocaleString('id-ID')}</b> {label}
          </button>
        ))}
      </div>
      )}

      {(pengumuman.length > 0 || agenda7.length > 0) && (
        <div className="two-col">
          {pengumuman.length > 0 && (
            <div className="card">
              <h3><i className="fas fa-bullhorn"></i> Pengumuman</h3>
              {pengumuman.map((p, i) => (
                <div className="activity" key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <strong>{p.JUDUL}</strong>
                    <span className="badge-soft">{p.PRIORITAS || 'Biasa'}</span>
                  </div>
                  <div className="muted" style={{ whiteSpace: 'pre-wrap' }}>{String(p.ISI || '').slice(0, 220)}</div>
                </div>
              ))}
            </div>
          )}
          {agenda7.length > 0 && (
            <div className="card">
              <h3><i className="fas fa-calendar-days"></i> Agenda 7 Hari ke Depan</h3>
              {agenda7.map((a, i) => {
                const mulai = String(a.TANGGAL_MULAI || '').slice(0, 10)
                const selesai = String(a.TANGGAL_SELESAI || mulai).slice(0, 10)
                const fmt = (v) => {
                  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return v || '-'
                  const d = new Date(v + 'T00:00:00')
                  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
                }
                const hariIni = new Date().toISOString().slice(0, 10) >= mulai && new Date().toISOString().slice(0, 10) <= selesai
                const rentang = selesai && selesai !== mulai ? `${fmt(mulai)} – ${fmt(selesai)}` : fmt(mulai)
                return (
                  <div className="activity" key={i}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className="muted">{rentang}</span>
                      {hariIni && <span className="badge-soft green">HARI INI</span>}
                    </div>
                    <div><strong>{a.JUDUL_KEGIATAN}</strong></div>
                    <div className="muted">{[a.KATEGORI, a.TEMPAT].filter(Boolean).join(' · ') || '-'}</div>
                  </div>
                )
              })}
              <button type="button" className="btn btn-ghost" style={{ marginTop: 8 }} onClick={() => goTo('agenda')}>
                Buka Agenda <i className="fas fa-arrow-right"></i>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="section-title"><i className="fas fa-bolt"></i> Aksi Cepat</div>
      <div className="quick-grid">
        {(AKSI_CEPAT_ROLE[role] || ['penduduk', 'surat', 'keuangan', 'pengaduan', 'bansos', 'gis', 'aset', 'audit'].map((key) => {
          const m = MENU_CONFIG.find(x => x.key === key)
          return m ? [m.label, key, '', m.icon] : null
        }).filter(Boolean))
          .map(([label, key, tab, icon], i) => {
            const m = MENU_CONFIG.find(x => x.key === key)
            if (!m || !m.roles.includes(role)) return null
            return (
              <button className="quick-tile" key={`${key}-${tab}-${i}`} type="button" onClick={() => goTo(key, tab)}>
                <span className="quick-ico"><i className={icon || m.icon}></i></span>
                <span>{label}</span>
              </button>
            )
          })}
      </div>

      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fas fa-history"></i> Aktivitas Terakhir Kampung</h3>
        {(dashboard?.stats?.aktivitas || []).slice(0, 5).map((a, i) => (
          <div className="activity activity-kompak" key={i}>
            <div className="akt-baris">
              <span className="muted akt-waktu">{String(a.waktu || '').replace('T', ' ').slice(0, 16)}</span>
              <strong>{a.aksi}</strong>
              <span className="muted akt-isi">{[a.modul, a.keterangan].filter(Boolean).join(' · ')}</span>
            </div>
          </div>
        ))}
        {!dashboard?.stats?.aktivitas?.length && <p className="muted">Belum ada catatan aktivitas tercatat.</p>}
      </div>

      <div className="section-title"><i className="fas fa-chart-simple"></i> Ringkasan Data</div>
      <div className="stat-grid">
        {cards.map(([label, value, trKey]) => {
          const t = trKey && trenData ? trenData[trKey] : null
          return (
            <div className="card stat-card" key={label}>
              <span className="stat-label">{label}</span>
              <strong>{value == null ? '—' : Number(value).toLocaleString('id-ID')}</strong>
              {t && (
                <span className={`meta-tren ${t.arah || 'baru'}`}>
                  <i className={`fas ${t.arah === 'naik' ? 'fa-arrow-up' : t.arah === 'turun' ? 'fa-arrow-down' : 'fa-minus'}`}></i>
                  {t.arah === 'baru' ? 'baru' : `${Number(t.delta) > 0 ? '+' : ''}${Number(t.delta) || 0}${t.persen ? ` (${t.persen}%)` : ''} vs bulan lalu`}
                </span>
              )}
            </div>
          )
        })}
      </div>

      <div className="section-title"><i className="fas fa-th-large"></i> Sektor Kampung</div>
      {sektor && (
        <div className="stat-grid" style={{ marginTop: 'var(--s-md)' }}>
          {[
            ['Kesehatan', 'fa-heart-pulse', sektor.kesehatan, [['balita', 'Balita'], ['stunting', 'Stunting'], ['ibu_hamil', 'Ibu Hamil'], ['ibu_risiko', 'Ibu Risiko']]],
            ['Bank Sampah', 'fa-recycle', sektor.banksampah, [['nasabah_aktif', 'Nasabah'], ['stok_kg', 'Stok (kg)'], ['penjemputan_menunggu', 'Penjemputan']]],
            ['Sosial', 'fa-hands-helping', sektor.sosial, [['total', 'Terdata'], ['fakir_miskin', 'Fakir Miskin'], ['disabilitas', 'Disabilitas'], ['lansia', 'Lansia']]],
            ['Infrastruktur', 'fa-hard-hat', sektor.infra, [['pu_total', 'Infra'], ['pu_rusak', 'Rusak'], ['rumah_total', 'Rumah'], ['rtlh', 'RTLH']]],
          ].map(([title, icon, obj, items]) => (
            <div className="card" key={title} style={{ borderLeft: '4px solid var(--accent)' }}>
              <h3 style={{ fontSize: '0.9rem' }}><i className={`fas ${icon}`}></i> {title}</h3>
              {obj ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, fontSize: '0.78rem' }}>
                  {items.map(([k, label]) => (
                    <div key={k}>
                      <div className="muted">{label}</div>
                      <strong>{Number(obj[k] || 0).toLocaleString('id-ID')}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="muted">Data tidak tersedia.</p>
              )}
            </div>
          ))}
        </div>
      )}

      {alertsUnik.length > 0 && (
        <div className="card alert-card">
          <h3><i className="fas fa-bell"></i> Pemberitahuan & Pengumuman</h3>
          {alertsUnik.map((a, i) => <p className="err" key={i}>{a.teks || a.message || JSON.stringify(a)}</p>)}
        </div>
      )}

      <div className="section-title"><i className="fas fa-chart-pie"></i> Visualisasi Data</div>
      <div className="chart-grid">
        <BarCard data={stats.umur} title="Distribusi Penduduk Berdasarkan Umur" />
        <BarCard data={stats.pendidikan} title="Pendidikan Terakhir" limit={8} horizontal />
        <DoughnutCard data={stats.status_kawin} title="Status Perkawinan" limit={6} />
        <DoughnutCard data={stats.kedudukan} title="Kedudukan dalam Keluarga" limit={6} />
      </div>

      {analitik && (
        <>
          <div className="section-title"><i className="fas fa-scale-balanced"></i> Analitik &amp; Tren</div>
          <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
            {[['Penduduk', 'penduduk'], ['Surat Dibuat', 'surat'], ['Bansos Tersalur', 'bansos'], ['Mutasi Warga', 'mutasi']].map(([label, key]) => {
              const k = (analitik.komparasi || {})[key] || {}
              const kini = Number(k.tahun) || 0
              const lalu = Number(k.tahun_lalu) || 0
              const delta = kini - lalu
              return (
                <div className="card stat-card" key={key}>
                  <span className="stat-label">{label}</span>
                  <strong>{kini.toLocaleString('id-ID')}</strong>
                  <span className={`meta-tren ${delta > 0 ? 'naik' : delta < 0 ? 'turun' : ''}`}>
                    <i className={`fas ${delta > 0 ? 'fa-arrow-up' : delta < 0 ? 'fa-arrow-down' : 'fa-minus'}`}></i>
                    {delta > 0 ? '+' : ''}{delta.toLocaleString('id-ID')} vs tahun lalu ({lalu.toLocaleString('id-ID')})
                  </span>
                </div>
              )
            })}
          </div>
          <div className="chart-grid">
            <PiramidaChart piramida={analitik.piramida} />
            <TrenChart tren={analitik.tren_bulanan} tahun={analitik.tahun} />
          </div>
          <div className="two-col">
            <TopList title="5 RT Terbanyak" data={analitik.top?.rt} />
            <TopList title="5 Pekerjaan Terbanyak" data={analitik.top?.pekerjaan} color="#059669" />
          </div>
        </>
      )}

      {dashboard?.keuangan && (
        <p className="muted foot-note">
          Rekapitulasi Keuangan {dashboard.keuangan.tahun}: Saldo akhir Rp {Number(dashboard.keuangan.saldo_akhir || 0).toLocaleString('id-ID')}
          {startup?.from_cache ? ' · Menggunakan cache server teroptimasi' : ''}
        </p>
      )}
    </div>
  )
}

function PanduanInstallModal({ onClose, onTutupSelamanya }) {
  useModalEsc(onClose)
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const android = /Android/.test(navigator.userAgent)
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" role="dialog" aria-modal="true" aria-label="Cara Install SIKAP-PRO" style={{ maxWidth: 480 }}>
        <div className="modal-header">
          <h3>Install SIKAP-PRO</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body" style={{ fontSize: '0.88rem', lineHeight: 1.7 }}>
          {ios ? (
            <>
              <p><strong>iPhone / iPad (Safari):</strong></p>
              <ol style={{ paddingLeft: 20 }}>
                <li>Buka aplikasi ini di <strong>Safari</strong>.</li>
                <li>Tap tombol <strong>Share</strong>.</li>
                <li>Pilih <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong>.</li>
              </ol>
            </>
          ) : android ? (
            <>
              <p><strong>Android (Chrome/Edge/Samsung):</strong></p>
              <ol style={{ paddingLeft: 20 }}>
                <li>Tap menu <strong>⋮</strong> di kanan atas.</li>
                <li>Pilih <strong>Install app</strong> atau <strong>Add to Home screen</strong>.</li>
                <li>Tap <strong>Install</strong> / <strong>Add</strong>.</li>
              </ol>
            </>
          ) : (
            <>
              <p><strong>Desktop (Chrome/Edge):</strong></p>
              <ol style={{ paddingLeft: 20 }}>
                <li>Klik ikon <strong>install</strong> di address bar.</li>
                <li>Atau menu <strong>⋮</strong> → <strong>Install page as app</strong>.</li>
              </ol>
            </>
          )}
          <p className="muted" style={{ fontSize: '0.8rem' }}>Setelah dipasang, ikon SIKAP muncul di layar utama dan bisa dibuka seperti aplikasi biasa.</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={onTutupSelamanya}>Jangan tampilkan lagi</button>
        </div>
      </div>
    </div>
  )
}

function InstallBanner() {
  const [tampil, setTampil] = useState(false)
  const [panduan, setPanduan] = useState(false)

  useEffect(() => {
    const standalone =
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    if (standalone) return
    let dismiss = 0
    try { dismiss = parseInt(localStorage.getItem('sikap-pwa-dismiss') || '0', 10) } catch (_e) {}
    if (Date.now() - dismiss < 14 * 24 * 3600 * 1000) return
    const t = setTimeout(() => setTampil(true), 4000)
    return () => clearTimeout(t)
  }, [])

  function tutup() {
    try { localStorage.setItem('sikap-pwa-dismiss', String(Date.now())) } catch (_e) {}
    setTampil(false)
    setPanduan(false)
  }

  if (!tampil) return null

  return (
    <>
      <div className="install-banner">
        <div className="install-banner-icon"><img src="/icon.svg" alt="SIKAP" /></div>
        <div className="install-banner-content">
          <strong>Install SIKAP-PRO</strong>
          <div className="muted">Akses lebih cepat dari layar utama, tampilan lebih luas.</div>
        </div>
        <div className="install-banner-actions">
          <button className="btn btn-ghost" type="button" onClick={tutup}>Nanti</button>
          <button className="btn btn-primary" type="button" onClick={() => setPanduan(true)}>
            <i className="fas fa-mobile-alt"></i> Cara Install
          </button>
        </div>
      </div>

      {panduan && <PanduanInstallModal onClose={() => setPanduan(false)} onTutupSelamanya={tutup} />}
    </>
  )
}

function BackToTop() {
  const [tampil, setTampil] = useState(false)
  useEffect(() => {
    const onScroll = () => setTampil(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  if (!tampil) return null
  return (
    <button
      type="button"
      className="back-to-top"
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <i className="fas fa-arrow-up" aria-hidden="true"></i>
    </button>
  )
}

function LoginScreen({ appInfo, appInfoErr, onLogin, otp, onVerifyOtp, onBack, onPublik, sessionErr }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [kode, setKode] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [clock, setClock] = useState(() => Date.now())

  useEffect(() => {
    const t = setInterval(() => setClock(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  async function submit(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await onLogin(username.trim(), password)
      setPassword('')
    } catch (e2) {
      setErr(e2.message || String(e2))
    } finally {
      setBusy(false)
    }
  }

  async function submitOtp(e) {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      await onVerifyOtp(kode.trim())
      setKode('')
    } catch (e2) {
      setErr(e2.message || String(e2))
    } finally {
      setBusy(false)
    }
  }

  const jam = new Date(clock).toLocaleString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
  const ik = appInfo?.infoKampung || {}

  return (
    <div className="login-page">
      <div className="auth-grid-bg"></div>
      <div className="auth-container">
        <div className="auth-branding">
          <div className="auth-logo-large">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
              <path d="M 22 60 L 78 60 L 70 74 L 30 74 Z" fill="#FFFFFF" />
              <path d="M 52 26 L 52 58 L 72 58 Z" fill="#FFFFFF" />
              <path d="M 48 28 L 48 58 L 30 58 Z" fill="#C9A227" />
              <path d="M 18 80 Q 30 76 42 80 Q 54 84 66 80 Q 74 77 82 80" stroke="#C9A227" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="auth-title-large">SIKAP - PRO</h1>
          <p className="auth-tagline">
            Sistem Informasi Kependudukan dan<br className="auth-br-desktop" />
            Administrasi Pelayanan — Profesional
          </p>
          <div className="auth-divider"></div>
          <div className="auth-info-kampung" id="authInfoKampung">
            <div className="auth-info-row">
              <i className="fas fa-building-columns"></i>
              <span>{ik.NAMA_DESA || 'Kampung Pegat Batumbuk'}</span>
            </div>
            <div className="auth-info-row">
              <i className="fas fa-map-marker-alt"></i>
              <span>{[ik.NAMA_KECAMATAN, ik.NAMA_KABUPATEN].filter(Boolean).join(' · ') || 'Kalimantan Barat'}</span>
            </div>
            {ik.NAMA_KEPALA_DESA && (
              <div className="auth-info-row">
                <i className="fas fa-user-tie"></i>
                <span>Kepala Kampung: {ik.NAMA_KEPALA_DESA}</span>
              </div>
            )}
          </div>
          <div className="auth-clock" id="authClock">
            <i className="fas fa-clock"></i>
            <span id="authClockText">{jam}</span>
          </div>
        </div>

        <div className="auth-form-card">
          <div className="auth-form-header">
            <div className="auth-form-icon">
              <i className={`fas ${otp ? 'fa-shield-halved' : 'fa-sign-in-alt'}`}></i>
            </div>
            <h2 className="auth-form-title">{otp ? 'Verifikasi 2 Langkah' : 'Selamat Datang Kembali'}</h2>
            <p className="auth-form-subtitle">
              {otp ? 'Kode OTP 6 digit telah dikirim ke Telegram Anda' : 'Masuk untuk melanjutkan ke dashboard'}
            </p>
          </div>

          {sessionErr && (
            <p className="err" style={{ marginBottom: 12, fontSize: '0.85rem' }}>
              <i className="fas fa-clock"></i> {sessionErr}
            </p>
          )}
          {appInfoErr && <p className="err">Gagal memuat info aplikasi: {appInfoErr}</p>}

          {otp ? (
            <form onSubmit={submitOtp}>
              <p className="muted">
                Kode dikirim ke Telegram {otp.masked_contact || 'Anda'}. Berlaku 5 menit.
              </p>
              {otp.attempts_left != null && <p className="muted">Sisa percobaan: {otp.attempts_left}</p>}
              <label htmlFor="otp">Kode OTP (6 digit)</label>
              <input
                id="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="••••••"
                style={{ letterSpacing: '8px', textAlign: 'center', fontSize: '1.3rem', fontWeight: 'bold' }}
                value={kode}
                onChange={(e) => setKode(e.target.value.replace(/\D/g, ''))}
              />
              <button className="btn-primary" disabled={busy || kode.length !== 6} type="submit">
                {busy ? 'Memverifikasi…' : <><i className="fas fa-check-circle"></i> Verifikasi</>}
              </button>
              <button className="btn-ghost" type="button" onClick={onBack}>
                <i className="fas fa-arrow-left"></i> Kembali ke Login
              </button>
            </form>
          ) : (
            <form onSubmit={submit}>
              <div className="auth-field">
                <label htmlFor="u">Username</label>
                <div className="auth-input-wrap">
                  <i className="fas fa-user"></i>
                  <input id="u" autoComplete="username" placeholder="Masukkan username" value={username} onChange={(e) => setUsername(e.target.value)} />
                </div>
              </div>
              <div className="auth-field">
                <label htmlFor="p">Password</label>
                <div className="auth-input-wrap">
                  <i className="fas fa-lock"></i>
                  <input id="p" type={showPass ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan password" value={password} onChange={(e) => setPassword(e.target.value)} />
                  <button type="button" className="auth-toggle-pass" onClick={() => setShowPass(!showPass)} tabIndex={-1}>
                    <i className={`fas ${showPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                  </button>
                </div>
              </div>
              <button className="btn-primary auth-btn" disabled={busy || !username || !password} type="submit">
                {busy ? 'Memproses…' : 'Masuk'}
              </button>
            </form>
          )}

          {err && <p className="err" style={{ marginTop: '12px' }}>{err}</p>}
        <button
          type="button"
          className="auth-help-link"
          onClick={() => toastInfo('Hubungi Sekretaris Kampung atau Admin untuk reset password. Password tidak bisa direset sendiri demi keamanan akun.')}
        >
          <i className="fas fa-question-circle"></i> Lupa password?
        </button>
        {onPublik && (
          <button type="button" className="btn btn-ghost" style={{ width: '100%', marginTop: 10 }} onClick={onPublik}>
            <i className="fas fa-globe"></i> Jelajahi halaman publik
          </button>
        )}

          <div className="auth-copyright">
            <div className="auth-version-badge">
              <i className="fas fa-shield-alt"></i> SIKAP-PRO v{appInfo?.versi || '3.35.0'}
            </div>
            <div className="auth-copyright-text">© 2026 {ik.NAMA_DESA || 'Kampung'}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const PINTASAN_BANTUAN = [
  'Ctrl / ⌘ + K — fokus pencarian nama atau NIK di seluruh kampung',
  '↑ / ↓ lalu Enter — pilih hasil pencarian; klik nama warga membuka Profil 360 (keluarga, aset, bansos, desil, peta)',
  '? — buka bantuan kontekstual halaman ini',
  'Esc — tutup dialog, dropdown, atau daftar pencarian',
  'Klik / Enter pada judul kolom tabel — urutkan data; tombol CSV — unduh baris yang sedang tampil',
]

function IdleWarningModal({ sisa, onLanjutkan, onKeluar }) {
  useModalEsc(onLanjutkan)
  const menit = Math.floor(sisa / 60)
  const detik = sisa % 60
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onLanjutkan()}>
      <div className="modal-dialog" role="alertdialog" aria-modal="true" aria-labelledby="idleWarnJudul" aria-describedby="idleWarnPesan" style={{ maxWidth: 460 }}>
        <div className="modal-header" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="help-modal-icon" style={{ background: 'rgba(201,162,39,0.16)', color: 'var(--accent)' }}>
            <i className="fas fa-hourglass-half"></i>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 id="idleWarnJudul" style={{ margin: 0 }}>Sesi akan berakhir</h3>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Tidak ada aktivitas selama 13 menit</div>
          </div>
          <button type="button" className="modal-close" onClick={onLanjutkan} aria-label="Lanjutkan sesi">&times;</button>
        </div>
        <div className="modal-body" id="idleWarnPesan" style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
          Demi keamanan data warga, Anda akan keluar otomatis dalam{' '}
          <strong style={{ color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>
            {menit}:{String(detik).padStart(2, '0')}
          </strong>{' '}
          (menit:detik). Klik <strong>Lanjutkan sesi</strong> untuk tetap bekerja.
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onKeluar}>
            <i className="fas fa-right-from-bracket"></i> Keluar sekarang
          </button>
          <button type="button" className="btn btn-primary" onClick={onLanjutkan} autoFocus>
            <i className="fas fa-clock-rotate-left"></i> Lanjutkan sesi
          </button>
        </div>
      </div>
    </div>
  )
}

function BantuanModal({ data, onClose, onPanduan }) {
  useModalEsc(onClose)
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" role="dialog" aria-modal="true" aria-label={data.judul} style={{ maxWidth: 620 }}>
        <div className="modal-header" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="help-modal-icon"><i className={data.icon}></i></div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ margin: 0 }}>{data.judul}</h3>
            <div className="muted" style={{ fontSize: '0.78rem' }}>Panduan Singkat</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body help-body">
          {(data.bagian || []).map(([judul, items], i) => (
            <div className="help-bagian" key={i}>
              <div className="help-bagian-judul">{judul}</div>
              <ul>{items.map((t, j) => <li key={j}>{t}</li>)}</ul>
            </div>
          ))}
          <div className="help-bagian">
            <div className="help-bagian-judul"><i className="fas fa-keyboard" style={{ marginRight: 6 }}></i> Pintasan & Tip</div>
            <ul>{PINTASAN_BANTUAN.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onPanduan}>
            <i className="fas fa-book-open"></i> Panduan Lengkap
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [booting, setBooting] = useState(true)
  const [appInfo, setAppInfo] = useState(null)
  const [appInfoErr, setAppInfoErr] = useState('')
  const [startup, setStartup] = useState(null)
  const [sessionErr, setSessionErr] = useState('')
  const [otp, setOtp] = useState(null)
  const [active, setActive] = useState('dashboard')
  const [initialTab, setInitialTab] = useState('')
  const [subTabAktif, setSubTabAktif] = useState('')
  const [bantuanOpen, setBantuanOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarMini, setSidebarMini] = useState(() => localStorage.getItem('sidak-sidebar') === 'mini')
  const [themeDark, setThemeDark] = useState(() => {
    const saved = localStorage.getItem('sidak-theme')
    if (saved) return saved === 'dark'
    return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
  })
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('sidak-fontsize') || 'normal')
  const [contrastHigh, setContrastHigh] = useState(() => localStorage.getItem('sidak-contrast') === 'high')
  const [displayPanelOpen, setDisplayPanelOpen] = useState(false)
  const [latencyBanner, setLatencyBanner] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const [gantiPwdOpen, setGantiPwdOpen] = useState(false)
  const [hash, setHash] = useState(() => (typeof window !== 'undefined' ? window.location.hash : ''))
  const [idleSisa, setIdleSisa] = useState(0)
  const idleLanjutRef = useRef(null)
  const [liveBadges, setLiveBadges] = useState(null)
  const [appColor, setAppColor] = useState(() => localStorage.getItem('sidak-app-color') || 'blue')
  const [searchQ, setSearchQ] = useState('')
  const [searchRes, setSearchRes] = useState(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchBusy, setSearchBusy] = useState(false)
  const [searchActive, setSearchActive] = useState(-1)
  const [syncBusy, setSyncBusy] = useState(false)
  const [profil360Nik, setProfil360Nik] = useState('')
  const [detailNikMenunggu, setDetailNikMenunggu] = useState('')
  const [arsipCariMenunggu, setArsipCariMenunggu] = useState('')
  const searchRef = useRef(null)
  const user = startup?.user || startup?.dashboard?.user || null
  const role = user?.role || 'WARGA'

  // Deep-link Profil 360: ?nik=... membuka modal langsung (berguna untuk berbagi/tautan internal).
  useEffect(() => {
    if (!user) return
    const baca = () => {
      try {
        const nik = String(new URLSearchParams(window.location.search).get('nik') || '').replace(/[^0-9A-Za-z]/g, '').trim()
        if (nik) setProfil360Nik(nik)
      } catch (_e) {}
    }
    baca()
    window.addEventListener('popstate', baca)
    return () => window.removeEventListener('popstate', baca)
  }, [user])

  useEffect(() => {
    // Jangan hapus ?nik= sebelum login selesai, karena deep-link dibaca setelah sesi siap.
    if (!user) return
    try {
      const url = new URL(window.location.href)
      const cur = url.searchParams.get('nik') || ''
      if (profil360Nik) {
        if (cur !== profil360Nik) { url.searchParams.set('nik', profil360Nik); window.history.replaceState({}, '', url.pathname + url.search + url.hash) }
      } else if (cur) {
        url.searchParams.delete('nik')
        const q = url.searchParams.toString()
        window.history.replaceState({}, '', url.pathname + (q ? '?' + q : '') + url.hash)
      }
    } catch (_e) {}
  }, [profil360Nik, user])

  const goTo = (key, tabId = '') => { setInitialTab(tabId); setActive(key) }
  const startupBadges = startup?.dashboard?.badges || {}
  const qCari = searchQ.trim().toLowerCase()
  const menuCocok = qCari.length >= 2
    ? MENU_CONFIG.filter((m) => m.roles.includes(role) && (m.label.toLowerCase().includes(qCari) || m.key.includes(qCari))).slice(0, 5)
    : []
  // Daftar hasil rata untuk navigasi keyboard (↑/↓/Enter) sekaligus tampilan bergrup.
  // Klik warga membuka Profil 360 (paritas selectSearchPenduduk di GAS), bukan sekadar menu Kependudukan.
  const TARGET_CARI = { penduduk: 'penduduk', surat: 'surat', arsipSurat: 'surat', aset: 'aset', umkm: 'ekonomi' }
  const LABEL_CARI = { penduduk: 'Warga', surat: 'Surat', arsipSurat: 'Arsip Surat', aset: 'Aset', umkm: 'UMKM' }
  // Saran instan dari cache memori: tampil seketika saat mengetik, sebelum cariGlobal selesai.
  const saranLokal = (() => {
    if (qCari.length < 2 || !user) return []
    const sudah = new Set(
      (Array.isArray(searchRes?.penduduk) ? searchRes.penduduk : []).map((it) => String(it.NIK || it.nik || '').replace(/^'/, '').trim()),
    )
    const out = []
    const tambah = (nama, nik, alamat, id) => {
      const bersih = String(nik || '').replace(/^'/, '').trim()
      if (!bersih || sudah.has(bersih) || out.some((x) => x.nik === bersih)) return
      sudah.add(bersih)
      out.push({
        id, group: 'Saran Instan', name: nama || '-',
        detail: bersih || alamat || '', nik: bersih, action: 'profil360',
        icon: 'fas fa-bolt', target: 'penduduk',
      })
    }
    const cg = (api.peekCache('cariGlobal', { keyword: searchQ.trim() }) || api.peekCacheAny('cariGlobal'))?.result
    if (cg && typeof cg === 'object' && Array.isArray(cg.penduduk)) {
      cg.penduduk.slice(0, 5).forEach((it, i) => tambah(it.nama || it.NAMA || it['Nama Lengkap/Panggilan'], it.nik || it.NIK, it.alamat || it.ALAMAT, 'instan-cg-' + i))
    }
    const baris = api.peekCacheAny('penduduk')?.result?.table?.data
    if (Array.isArray(baris)) {
      baris.filter((r) => {
        const nama = String(r['Nama Lengkap/Panggilan'] || r.NAMA || r.nama || '').toLowerCase()
        const nik = String(r.NIK || r.nik || '').replace(/^'/, '').trim().toLowerCase()
        return nama.includes(qCari) || nik.includes(qCari)
      }).slice(0, 5).forEach((r, i) => tambah(r['Nama Lengkap/Panggilan'] || r.NAMA || r.nama, r.NIK || r.nik, r['Alamat Lengkap'] || r.ALAMAT, 'instan-pd-' + i))
    }
    return out
  })()
  const searchItems = [
    ...saranLokal,
    ...menuCocok.map((m) => ({
      id: 'menu-' + m.key, group: 'Navigasi Menu', name: m.label, icon: m.icon, target: m.key,
    })),
    ...(searchRes && typeof searchRes === 'object'
      ? Object.entries(searchRes).flatMap(([group, list]) =>
          Array.isArray(list) ? list.slice(0, 5).map((it, i) => ({
            id: `${group}-${i}`,
            group: LABEL_CARI[group] || group.replace(/([a-z])([A-Z])/g, '$1 $2'),
            name: it.nama || it.NAMA || it['Nama Lengkap/Panggilan'] || it.nama_usaha || it.NOMOR_SURAT || it.subjek || it.judul || '-',
            detail: it.nik || it.NIK || it.alamat || it.ALAMAT || it.detail || it.status || '',
            nik: group === 'penduduk' ? String(it.NIK || it.nik || '').replace(/^'/, '').trim() : '',
            action: group === 'penduduk' ? 'profil360' : '',
            icon: group === 'penduduk' ? 'fas fa-user' : undefined,
            target: TARGET_CARI[group] || 'dashboard',
          })) : [],
        )
      : []),
  ]
  const pilihCari = (it) => {
    setSearchOpen(false)
    setSearchQ('')
    setSearchActive(-1)
    if (it.action === 'profil360' && it.nik) {
      setProfil360Nik(it.nik)
      return
    }
    setActive(it.target)
  }
  const onCariKey = (e) => {
    if (e.key === 'Escape') { setSearchOpen(false); setSearchActive(-1); return }
    if (!searchItems.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSearchOpen(true)
      setSearchActive((i) => (i + 1) % searchItems.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSearchOpen(true)
      setSearchActive((i) => (i <= 0 ? searchItems.length - 1 : i - 1))
    } else if (e.key === 'Enter' && searchOpen && searchActive >= 0 && searchItems[searchActive]) {
      e.preventDefault()
      pilihCari(searchItems[searchActive])
    }
  }

  useEffect(() => {
    if (themeDark) {
      document.documentElement.setAttribute('data-theme', 'dark')
      localStorage.setItem('sidak-theme', 'dark')
    } else {
      document.documentElement.removeAttribute('data-theme')
      localStorage.setItem('sidak-theme', 'light')
    }
  }, [themeDark])

  useEffect(() => {
    if (fontSize !== 'normal') {
      document.documentElement.setAttribute('data-fontsize', fontSize)
      localStorage.setItem('sidak-fontsize', fontSize)
    } else {
      document.documentElement.removeAttribute('data-fontsize')
      localStorage.setItem('sidak-fontsize', 'normal')
    }
  }, [fontSize])

  useEffect(() => {
    if (contrastHigh) {
      document.documentElement.setAttribute('data-contrast', 'high')
      localStorage.setItem('sidak-contrast', 'high')
    } else {
      document.documentElement.removeAttribute('data-contrast')
      localStorage.setItem('sidak-contrast', 'normal')
    }
  }, [contrastHigh])

  // Ikuti tema warna yang disimpan server, kecuali pengguna sudah memilih manual.
  useEffect(() => {
    if (localStorage.getItem('sidak-app-color-pick')) return
    const warna = String(startup?.settings?.APP_THEME_COLOR || '').toLowerCase()
    if (['blue', 'green', 'red', 'purple'].includes(warna)) setAppColor(warna)
  }, [startup])

  useEffect(() => {
    if (sidebarMini) localStorage.setItem('sidak-sidebar', 'mini')
    else localStorage.setItem('sidak-sidebar', 'wide')
  }, [sidebarMini])

  useEffect(() => {
    const html = document.documentElement
    if (appColor && appColor !== 'blue') html.setAttribute('data-app-color', appColor)
    else html.removeAttribute('data-app-color')
    localStorage.setItem('sidak-app-color', appColor)
  }, [appColor])

  useEffect(() => {
    function onKey(e) {
      const mod = e.metaKey || e.ctrlKey
      if (mod && !e.shiftKey && !e.altKey && String(e.key).toLowerCase() === 'k') {
        e.preventDefault()
        if (searchRef.current) {
          searchRef.current.focus()
          setSearchOpen(true)
        }
      }
      if (e.key === 'Escape') setSearchOpen(false)
      // "?" membuka bantuan kontekstual halaman bila tidak sedang mengetik di field/modal.
      if (e.key === '?' && !mod && !e.altKey && !e.shiftKey && !document.querySelector('.modal-overlay')) {
        const tag = String(document.activeElement?.tagName || '').toLowerCase()
        if (!['input', 'textarea', 'select'].includes(tag) && !document.activeElement?.isContentEditable) {
          e.preventDefault()
          setBantuanOpen(true)
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Tutup dropdown akun saat klik di luar atau tekan Esc.
  useEffect(() => {
    if (!userDropdownOpen) return undefined
    const onDown = (e) => {
      if (!e.target.closest('.topbar-user')) setUserDropdownOpen(false)
    }
    const onEsc = (e) => { if (e.key === 'Escape') setUserDropdownOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onEsc)
    }
  }, [userDropdownOpen])

  // Polling badge notifikasi tiap 60 detik (sama seperti GAS).
  useEffect(() => {
    if (!user) return
    let cancelled = false
    async function muat() {
      try {
        const res = await api.moduleRead('countBadges')
        if (cancelled) return
        const r = res.result || {}
        setLiveBadges(r.badges || r)
      } catch (_e) {
        /* diamkan; badge lama tetap tampil */
      }
    }
    // Badge awal sudah tersedia dari startup; cukup perbarui berkala.
    const t = setInterval(muat, 60000)
    return () => {
      cancelled = true
      clearInterval(t)
    }
  }, [user])

  // Setelah aplikasi siap, muat diam-diam kode menu & data menu yang sering dipakai.
  useEffect(() => {
    if (user) mulaiPrefetchIdle()
    else batalPrefetchIdle()
  }, [user])

  // Tampilkan banner informasi latensi backend sekali per sesi (disingkat di localStorage).
  useEffect(() => {
    if (user) {
      const sudahTampil = localStorage.getItem(LATENCY_BANNER_KEY) === '1'
      if (!sudahTampil) {
        setLatencyBanner(true)
        localStorage.setItem(LATENCY_BANNER_KEY, '1')
      }
    }
  }, [user])

  // Auto-logout idle 15 menit, dengan peringatan 2 menit + tombol "Lanjutkan sesi".
  useEffect(() => {
    if (!user) { setIdleSisa(0); idleLanjutRef.current = null; return undefined }
    let terakhir = Date.now()
    let deadline = 0
    let peringatan = false
    const tandai = () => { if (!peringatan) terakhir = Date.now() }
    const evs = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll']
    evs.forEach((x) => document.addEventListener(x, tandai, { passive: true }))
    idleLanjutRef.current = () => {
      peringatan = false
      deadline = 0
      terakhir = Date.now()
      setIdleSisa(0)
    }
    const timer = setInterval(() => {
      if (!peringatan) {
        deadline = terakhir + IDLE_TOTAL_MS
        if (deadline - Date.now() <= IDLE_WARNING_MS) {
          peringatan = true
        } else {
          setIdleSisa(0)
          return
        }
      }
      const sisa = Math.ceil((deadline - Date.now()) / 1000)
      if (sisa <= 0) {
        api.clearToken()
        setStartup(null)
        setActive('dashboard')
        setIdleSisa(0)
        idleLanjutRef.current = null
        setSessionErr('Sesi berakhir karena tidak ada aktivitas selama 15 menit. Silakan masuk kembali.')
        return
      }
      setIdleSisa(sisa)
    }, 1000)
    return () => {
      evs.forEach((x) => document.removeEventListener(x, tandai))
      clearInterval(timer)
      idleLanjutRef.current = null
    }
  }, [user])

  // Pencarian global (topbar) → backend searchAllModules, debounce 350ms.
  useEffect(() => {
    const kw = searchQ.trim()
    if (kw.length < 2 || !user) {
      setSearchRes(null)
      return
    }
    let cancelled = false
    setSearchBusy(true)
    const t = setTimeout(() => {
      api
        .moduleRead('cariGlobal', { keyword: kw })
        .then((res) => { if (!cancelled) setSearchRes(res?.result || null) })
        .catch(() => { if (!cancelled) setSearchRes(null) })
        .finally(() => { if (!cancelled) setSearchBusy(false) })
    }, 350)
    return () => { cancelled = true; clearTimeout(t) }
  }, [searchQ, user])

  async function muatStartup() {
    const data = await api.startup()
    setStartup(data)
    return data
  }

  useEffect(() => {
    let cancelled = false
    async function boot() {
      try {
        const info = await api.publicAppInfo()
        if (!cancelled) setAppInfo(info)
      } catch (e) {
        if (!cancelled) setAppInfoErr(e.message || String(e))
      }
      if (api.getToken()) {
        try {
          const data = await api.startup()
          if (!cancelled) setStartup(data)
        } catch (e) {
          api.clearToken()
          if (!cancelled) {
            setSessionErr(
              e.code === 'AUTH_EXPIRED' || e.code === 'AUTH_INVALID'
                ? 'Sesi berakhir, silakan login kembali.'
                : (e.message || 'Sesi tidak valid.'),
            )
          }
        }
      }
      if (!cancelled) setBooting(false)
    }
    boot()
    return () => { cancelled = true }
  }, [])

  async function handleLogin(username, password) {
    const data = await api.login(username, password)
    if (data.need_2fa) {
      setOtp({
        session_temp: data.session_temp || '',
        masked_contact: data.masked_contact || '',
        attempts_left: data.attempts_left,
      })
      return
    }
    if (!data.token) throw new Error('Respons login tidak memuat token.')
    api.setToken(data.token)
    setSessionErr('')
    await muatStartup()
  }

  async function handleVerifyOtp(kode) {
    if (!otp?.session_temp) throw new Error('Sesi OTP tidak ditemukan. Silakan login ulang.')
    const data = await api.verifyOtp(otp.session_temp, kode)
    if (!data.token) throw new Error('Respons verifikasi tidak memuat token.')
    api.setToken(data.token)
    setOtp(null)
    await muatStartup()
  }

  async function handleLogout() {
    try { await api.logout() } catch (_ignore) {}
    api.clearToken()
    setStartup(null)
    setActive('dashboard')
    setSessionErr('')
    setUserDropdownOpen(false)
  }

  const currentMenu = MENU_CONFIG.find((m) => m.key === active) || MENU_CONFIG[0]
  const currentLabel = currentMenu?.label || 'Dashboard'

  useEffect(() => {
    document.title = `${currentLabel} · SIKAP-PRO`
  }, [currentLabel])

    const ke = (path) => hash.indexOf(path) === 0
    const balik = () => { window.location.hash = '' }
    if (ke('#/report')) return <ReportPublikPage onMasuk={balik} />
    if (ke('#/pantau')) return <PantauPage onMasuk={balik} />
    if (ke('#/verify-aset-warga')) return <VerifyPage mode="warga" onMasuk={balik} />
    if (ke('#/verify-aset-desa')) return <VerifyPage mode="desa" onMasuk={balik} />
    if (ke('#/verify')) return <VerifyPage mode="surat" onMasuk={balik} />
    if (hash.indexOf('#/kiosk') === 0) {
      return <KiosK onMasuk={() => { window.location.hash = '' }} />
    }
    if (hash.indexOf('#/display') === 0) {
      return <DisplayTV />
    }
    if (hash.indexOf('#/tv') === 0) {
      return <DashboardTV />
    }
    if (hash.indexOf('#/warga') === 0) {
      return <WargaPage onMasuk={() => { window.location.hash = '' }} />
    }
    if (hash.indexOf('#/publik') === 0) {
      return <PublikPage onMasuk={() => { window.location.hash = '' }} />
    }

  if (booting) {
    return <div className="login-page"><div className="session-spinner"></div></div>
  }

  if (!user) {
    return (
      <LoginScreen
        appInfo={appInfo}
        appInfoErr={appInfoErr}
        onLogin={handleLogin}
        otp={otp}
        onVerifyOtp={handleVerifyOtp}
        onBack={() => setOtp(null)}
        onPublik={() => { window.location.hash = '#/publik' }}
        sessionErr={sessionErr}
      />
    )
  }

  return (
    <div className={`app-shell ${sidebarMini ? 'sidebar-mini' : ''}`}>
      <a className="skip-link" href="#contentArea">Lewati ke konten utama</a>
      {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarMini ? 'mini' : ''}`} id="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{width:'100%',height:'100%'}}>
              <path d="M 22 60 L 78 60 L 70 74 L 30 74 Z" fill="#FFFFFF"/>
              <path d="M 52 26 L 52 58 L 72 58 Z" fill="#FFFFFF"/>
              <path d="M 48 28 L 48 58 L 30 58 Z" fill="#C9A227"/>
              <path d="M 18 80 Q 30 76 42 80 Q 54 84 66 80 Q 74 77 82 80" stroke="#C9A227" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            </svg>
          </div>
          <div className="sidebar-brand-text">
            <div className="sidebar-title">SIKAP-PRO</div>
            <div className="sidebar-subtitle" id="sidebarSubtitle">{startup?.settings?.NAMA_DESA || 'Pegat Batumbuk'}</div>
          </div>
          <button type="button" className="sidebar-toggle" id="sidebarToggle" onClick={() => setSidebarMini(!sidebarMini)} title="Perkecil / Perbesar Sidebar">
            <i className={`fas ${sidebarMini ? 'fa-chevron-right' : 'fa-chevron-left'}`} id="sidebarToggleIcon"></i>
          </button>
        </div>

        <ul className="sidebar-menu" id="sidebarMenu">
          {MENU_GROUPS.map((group) => {
            const groupItems = MENU_CONFIG.filter((m) => m.group === group && m.roles.includes(role))
            if (!groupItems.length) return null
            return [
              group !== 'Utama' && (
                <li className="sidebar-section-label" key={`label-${group}`}>{group}</li>
              ),
              ...groupItems.map((m) => (
                <li
                  className={`menu-item ${active === m.key ? 'active' : ''}`}
                  key={m.key}
                  data-page={m.key}
                  title={m.label}
                >
                  <button
                    type="button"
                    className="menu-link"
                    aria-current={active === m.key ? 'page' : undefined}
                    onMouseEnter={() => prefetchMenu(m.key)}
                    onFocus={() => prefetchMenu(m.key)}
                    onClick={() => { catatMenuDipakai(m.key); batalPrefetchIdle(); setActive(m.key); setSidebarOpen(false) }}
                  >
                    <i className={m.icon} aria-hidden="true"></i>
                    <span>{m.label}</span>
                    {Number((liveBadges || startupBadges)[m.key]) > 0 && (
                      <span className="menu-badge">{Number((liveBadges || startupBadges)[m.key]) > 99 ? '99+' : (liveBadges || startupBadges)[m.key]}</span>
                    )}
                  </button>
                </li>
              )),
            ]
          })}
        </ul>

        <div className="sidebar-footer">
          <div id="displayPanelCollapse" className={`display-panel-collapse ${displayPanelOpen ? 'expanded' : ''}`}>
            <button type="button" className="theme-btn" onClick={() => setThemeDark(!themeDark)} id="themeBtn">
              <i className={`fas ${themeDark ? 'fa-sun' : 'fa-moon'}`} id="themeIcon"></i>
              <span id="themeLabel">{themeDark ? 'Mode Terang' : 'Mode Gelap'}</span>
            </button>
            <button type="button" className="theme-btn" onClick={() => setFontSize(fontSize === 'normal' ? 'large' : fontSize === 'large' ? 'xlarge' : 'normal')} id="fontSizeBtn">
              <i className="fas fa-font" id="fontSizeIcon"></i>
              <span id="fontSizeLabel">Font: {fontSize}</span>
            </button>
            <button type="button" className="theme-btn" onClick={() => setContrastHigh(!contrastHigh)} id="contrastBtn">
              <i className="fas fa-circle-half-stroke" id="contrastIcon"></i>
              <span id="contrastLabel">Kontras: {contrastHigh ? 'Tinggi' : 'Normal'}</span>
            </button>
            <div className="theme-swatches" title="Tema warna aplikasi">
              {[['blue', 'Biru & Emas'], ['green', 'Hijau'], ['red', 'Merah Marun'], ['purple', 'Ungu']].map(([c, label]) => (
                <button
                  key={c}
                  type="button"
                  className={`theme-swatch ${c} ${appColor === c ? 'active' : ''}`}
                  title={label}
                  aria-label={label}
                  onClick={() => { localStorage.setItem('sidak-app-color-pick', c); setAppColor(c) }}
                />
              ))}
            </div>
          </div>
          <button type="button" className="theme-btn display-panel-toggle" onClick={() => setDisplayPanelOpen(!displayPanelOpen)} id="displayPanelBtn">
            <i className="fas fa-palette" id="displayPanelIcon"></i>
            <span id="displayPanelLabel">Tampilan</span>
            <span className="display-panel-dot" id="displayPanelDot" style={{ display: (themeDark || fontSize !== 'normal' || contrastHigh) ? 'inline-block' : 'none' }}></span>
          </button>
        </div>
      </aside>

      <div className="main-wrapper">
        <header className="topbar">
          <button className="hamburger-btn" id="hamburgerBtn" onClick={() => setSidebarOpen(!sidebarOpen)} aria-label="Menu">
            <i className="fas fa-bars"></i>
          </button>

          <div className="search-container">
            <i className="fas fa-search search-icon"></i>
            <input
              ref={searchRef}
              type="text"
              id="globalSearch"
              aria-label="Cari nama atau NIK di seluruh kampung"
              className="search-input"
              placeholder="Cari nama / NIK… (Ctrl+K)"
              autoComplete="off"
              value={searchQ}
              onChange={(e) => { setSearchQ(e.target.value); setSearchOpen(true); setSearchActive(-1) }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
              onKeyDown={onCariKey}
              role="combobox"
              aria-expanded={searchOpen}
              aria-controls="searchResults"
              aria-autocomplete="list"
            />
            <div className={`search-results ${searchOpen && (searchItems.length || searchBusy || searchRes) ? 'show' : ''}`} id="searchResults" role="listbox">
              {searchBusy && !searchRes && !saranLokal.length && (
                <div className="search-item"><div className="search-item-name muted"><i className="fas fa-spinner fa-spin"></i> Mencari di seluruh data…</div></div>
              )}
              {searchItems.map((it, idx) => (
                <div key={it.id}>
                  {(idx === 0 || searchItems[idx - 1].group !== it.group) && <div className="search-group">{it.group}</div>}
                  <div
                    className={`search-item ${searchActive === idx ? 'active' : ''}`}
                    role="option"
                    aria-selected={searchActive === idx}
                    onMouseDown={() => pilihCari(it)}
                  >
                    <div className="search-item-name">
                      {it.icon && <i className={it.icon} style={{ marginRight: 8, color: 'var(--primary)' }}></i>}
                      {it.name}
                    </div>
                    {it.detail && <div className="search-item-detail">{it.detail}</div>}
                  </div>
                </div>
              ))}
              {searchBusy && !searchRes && saranLokal.length > 0 && (
                <div className="search-loading-hint"><i className="fas fa-spinner fa-spin"></i> Mencari di seluruh data…</div>
              )}
              {searchRes && !searchItems.length && !searchBusy && (
                <div className="search-item"><div className="search-item-name">Tidak ada hasil.</div></div>
              )}
            </div>
          </div>

          <div className="topbar-right">
            <button type="button" className="topbar-icon-btn" id="refreshBtn" aria-label="Muat ulang data" onClick={() => { api.clearReadCache(); window.location.reload() }} title="Muat ulang data">
              <i className="fas fa-sync-alt" aria-hidden="true"></i>
            </button>

            <button type="button" className="topbar-icon-btn" id="syncBtn" aria-label="Sinkronkan data" disabled={syncBusy} onClick={async () => {
              setSyncBusy(true)
              try { const r = await api.moduleWrite('sinkronData', {}); toastSuccess(r?.result?.message || 'Data disinkronkan dari spreadsheet.') }
              catch (e) { toastError(e.message || String(e)) }
              finally { setSyncBusy(false) }
            }} title="Sinkronkan data">
              <i className={`fas ${syncBusy ? 'fa-spinner fa-spin' : 'fa-cloud-download-alt'}`} aria-hidden="true"></i>
            </button>

            <button type="button" className="topbar-icon-btn" id="printBtn" aria-label="Cetak halaman" onClick={() => window.print()} title="Cetak halaman">
              <i className="fas fa-print" aria-hidden="true"></i>
            </button>

            <button type="button" className="topbar-icon-btn" id="helpBtn" aria-label="Bantuan halaman ini" onClick={() => setBantuanOpen(true)} title="Bantuan untuk halaman ini">
              <i className="fas fa-question" aria-hidden="true"></i>
            </button>

            <div className="topbar-user" role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => setUserDropdownOpen(!userDropdownOpen)}>
              <div className="user-avatar">{(user.nama || user.username || 'A').slice(0, 1).toUpperCase()}</div>
              <div className="user-info">
                <div className="user-name">{user.nama || user.username}</div>
                <div className="user-role">{user.role_label || user.role}</div>
              </div>
              <i className="fas fa-chevron-down" style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '4px' }}></i>

              <div className={`user-dropdown ${userDropdownOpen ? 'show' : ''}`} id="userDropdown" onClick={(e) => e.stopPropagation()}>
                <div className="user-dropdown-header">Akun Saya</div>
                <button className="user-dropdown-item" onClick={() => { setGantiPwdOpen(true); setUserDropdownOpen(false) }}>
                  <i className="fas fa-key"></i>Ganti Password
                </button>
                <div className="user-dropdown-divider"></div>
                <button className="user-dropdown-item danger" onClick={handleLogout}>
                  <i className="fas fa-sign-out-alt"></i>Keluar
                </button>
              </div>
            </div>
          </div>
        </header>

        {sessionErr && <div className="session-err" style={{ padding: '12px 24px', background: 'var(--danger-bg)', color: 'var(--danger)', margin: '14px 22px 0', borderRadius: '8px' }}>{sessionErr}</div>}

        {gantiPwdOpen && (
          <FormModal
            title="Ganti Password"
            submitLabel="Simpan Password"
            fields={[
              { key: 'oldP', label: 'Password Lama', type: 'password', required: true },
              { key: 'newP', label: 'Password Baru (min 6)', type: 'password', required: true },
              { key: 'konfirmasi', label: 'Konfirmasi Password Baru', type: 'password', required: true },
            ]}
            onSubmit={async (v) => {
              if (String(v.newP || '').length < 6) { toastInfo('Password baru minimal 6 karakter.', 'Perhatian'); return }
              if (v.newP !== v.konfirmasi) { toastInfo('Konfirmasi password tidak cocok.', 'Perhatian'); return }
              try {
                const res = await api.moduleWrite('gantiPassword', { oldP: v.oldP, newP: v.newP })
                const r = res.result || {}
                if (r.success === false) throw new Error(r.message || 'Gagal mengganti password')
                toastSuccess(r.message || 'Password berhasil diganti.')
                setGantiPwdOpen(false)
              } catch (e) {
                toastError(e.message || String(e))
              }
            }}
            onClose={() => setGantiPwdOpen(false)}
          />
        )}

        <main id="contentArea" className="content-area"><ErrorBoundary key={active}>
          {active === 'dashboard' ? (
            <Dashboard startup={startup} goTo={goTo} />
          ) : (
            <ModulePage
              key={active}
              moduleKey={active}
              initialTab={initialTab}
              onNavigate={goTo}
              onTabChange={setSubTabAktif}
              detailNik={detailNikMenunggu}
              onDetailNikDone={() => setDetailNikMenunggu('')}
              initialSearch={arsipCariMenunggu}
              onInitialSearchDone={() => setArsipCariMenunggu('')}
              onBukaProfil360={(nik) => setProfil360Nik(nik)}
              userRole={user?.role || ''}
            />
          )}
        </ErrorBoundary></main>
      </div>
      {profil360Nik && (
        <Suspense fallback={<div className="modal-overlay"><div className="modal-dialog"><div className="modal-body"><div className="skeleton skeleton-card" style={{ height: 320 }} /></div></div></div>}>
          <ProfilWarga360
            nik={profil360Nik}
            onClose={() => setProfil360Nik('')}
            onNavigateMenu={(key, tab, q) => { setArsipCariMenunggu(q || ''); goTo(key, tab) }}
            onBukaBiasa={(nik) => {
              setProfil360Nik('')
              setDetailNikMenunggu(nik)
              goTo('penduduk', 'data-penduduk')
            }}
          />
        </Suspense>
      )}
      {bantuanOpen && (
        <BantuanModal
          data={bantuanUntuk(active, subTabAktif)}
          onClose={() => setBantuanOpen(false)}
          onPanduan={() => { setBantuanOpen(false); setActive('panduan') }}
        />
      )}
      {idleSisa > 0 && (
        <IdleWarningModal
          sisa={idleSisa}
          onLanjutkan={() => { idleLanjutRef.current?.(); toastSuccess('Sesi diperpanjang.') }}
          onKeluar={handleLogout}
        />
      )}
      {latencyBanner && (
        <div className="latency-banner" aria-live="polite" aria-label="Informasi kinerja">
          <div className="latency-banner-content">
            <i className="fas fa-hourglass-half" style={{ color: 'var(--accent)', marginRight: 8 }}></i>
            <span style={{ flex: 1 }}>Sedang memuat data dari server. Waktu respons dipengaruhi oleh latensi Google Apps Script (eksekusi per-request, I/O Sheets). Silakan tunggu hingga selesai atau <a href="#contentArea" onClick={(e) => { e.preventDefault(); setLatencyBanner(false) }}>tutup info ini</a>.</span>
            <button type="button" className="btn btn-ghost btn-sm" style={{ marginLeft: 8 }} onClick={() => setLatencyBanner(false)}>&times;</button>
          </div>
        </div>
      )}
      <InstallBanner />
      <BackToTop />
    </div>
  )
}
