import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import AiQuery from './AiQuery.jsx'

const TABS = [
  { id: 'apbkam', label: 'Transparansi Anggaran', icon: 'fa-chart-pie', kat: 'Transparansi & Hukum', module: 'apbkam' },
  { id: 'ppid', label: 'PPID Desa', icon: 'fa-info-circle', kat: 'Transparansi & Hukum', module: 'ppid' },
  { id: 'hukum', label: 'Produk Hukum', icon: 'fa-gavel', kat: 'Transparansi & Hukum', module: 'hukum' },
  { id: 'katalog', label: 'Marketplace', icon: 'fa-store', kat: 'Ekonomi Warga', module: 'katalog' },
  { id: 'umkm', label: 'UMKM Kampung', icon: 'fa-briefcase', kat: 'Ekonomi Warga', module: 'umkm' },
  { id: 'harga', label: 'Harga Komoditas', icon: 'fa-tags', kat: 'Ekonomi Warga', module: 'harga' },
  { id: 'lumbung', label: 'Lumbung Pangan', icon: 'fa-wheat-awn', kat: 'Pangan & Lingkungan', module: 'lumbung' },
  { id: 'sampah', label: 'Bank Sampah', icon: 'fa-recycle', kat: 'Pangan & Lingkungan', module: 'sampah' },
  { id: 'pembangunan', label: 'Pembangunan', icon: 'fa-hard-hat', kat: 'Pembangunan & Potensi', module: 'pembangunan' },
  { id: 'program', label: 'Program', icon: 'fa-bullseye', kat: 'Pembangunan & Potensi', module: 'program' },
  { id: 'potensi', label: 'Potensi Kampung', icon: 'fa-seedling', kat: 'Pembangunan & Potensi', module: 'potensi' },
]
const KATEGORI = ['Transparansi & Hukum', 'Ekonomi Warga', 'Pangan & Lingkungan', 'Pembangunan & Potensi']

const fmt = (key, value) => {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak'
  const k = String(key || '')
  if (/rp|nominal|total|anggaran|harga|saldo|pagu|nilai|biaya/i.test(k) && !isNaN(Number(value))) {
    return 'Rp ' + Number(value).toLocaleString('id-ID')
  }
  return String(value)
}

function normalize(result) {
  if (Array.isArray(result)) return { rows: result, meta: null }
  if (result && typeof result === 'object') {
    if (Array.isArray(result.data)) return { rows: result.data, meta: result }
    if (Array.isArray(result.table?.data)) return { rows: result.table.data, meta: result }
    return { rows: [], meta: result }
  }
  return { rows: [], meta: null }
}

function Tabel({ rows }) {
  const cols = Object.keys(rows[0] || {}).slice(0, 6)
  return (
    <div className="table-wrapper" style={{ margin: 0 }}>
      <table className="data-table">
        <thead><tr>{cols.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr></thead>
        <tbody>
          {rows.slice(0, 100).map((r, i) => (
            <tr key={i}>{cols.map((c) => <td key={c}>{fmt(c, r[c])}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MetaIsi({ meta, depth = 0 }) {
  if (!meta || typeof meta !== 'object') return null
  const scalars = Object.entries(meta).filter(
    ([k, v]) => !['success', 'message', 'error', 'tahun', 'metadata'].includes(k) && v !== null && v !== undefined && typeof v !== 'object',
  )
  const arrays = Object.entries(meta).filter(([, v]) => Array.isArray(v) && v.length)
  const objects = Object.entries(meta).filter(([k, v]) => k !== 'data' && v && typeof v === 'object' && !Array.isArray(v))
  return (
    <>
      {scalars.length > 0 && (
        <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
          {scalars.slice(0, 12).map(([k, v]) => (
            <div className="card stat-card" key={k}>
              <span className="stat-label">{k.replace(/_/g, ' ')}</span>
              <strong style={{ fontSize: '1.15rem' }}>{fmt(k, v)}</strong>
            </div>
          ))}
        </div>
      )}
      {objects.slice(0, 6).map(([k, v]) => (
        <div className="card" key={k} style={{ marginBottom: 'var(--s-md)' }}>
          <h3 style={{ textTransform: 'capitalize' }}>{k.replace(/_/g, ' ')}</h3>
          <MetaIsi meta={v} depth={depth + 1} />
        </div>
      ))}
      {arrays.slice(0, 6).map(([k, v]) => (
        <div key={k} style={{ marginBottom: 'var(--s-md)' }}>
          <h3 style={{ textTransform: 'capitalize', fontSize: '0.95rem' }}>{k.replace(/_/g, ' ')}</h3>
          <Tabel rows={v} />
        </div>
      ))}
    </>
  )
}

function Hasil({ result }) {
  const n = useMemo(() => normalize(result), [result])
  if (n.rows.length) return <Tabel rows={n.rows} />
  if (n.meta) return <MetaIsi meta={n.meta} />
  return <div className="empty-state"><i className="fas fa-inbox"></i><span className="state-title">Belum ada data publik.</span></div>
}

export default function PublikPage({ onMasuk }) {
  const [info, setInfo] = useState(null)
  const [disabled, setDisabled] = useState([])
  const [tab, setTab] = useState('')
  const [tahun, setTahun] = useState(new Date().getFullYear())
  const [cache, setCache] = useState({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api.publicRead('info').then((r) => !cancelled && setInfo(r?.result || null)).catch(() => {})
    api
      .publicRead('setting', { key: 'PUBLIK_TABS_DISABLED' })
      .then((r) => {
        if (cancelled) return
        const raw = r?.result
        const val = typeof raw === 'string' ? raw : raw?.data || raw?.value || ''
        setDisabled(String(val || '').split(',').map((x) => x.trim().toLowerCase()).filter(Boolean))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  const tabs = useMemo(() => TABS.filter((t) => !disabled.includes(t.id)), [disabled])

  async function buka(t) {
    setTab(t.id)
    setError('')
    const key = t.id + '|' + (t.id === 'apbkam' ? tahun : '')
    if (cache[key]) return
    setLoading(true)
    try {
      const filter = t.id === 'apbkam' ? { tahun } : {}
      const res = await api.publicRead(t.module, filter)
      setCache((c) => ({ ...c, [key]: res?.result ?? null }))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  function gantiTahun(y) {
    setTahun(y)
    const key = 'apbkam|' + y
    if (cache[key]) return
    setLoading(true)
    api
      .publicRead('apbkam', { tahun: y })
      .then((res) => setCache((c) => ({ ...c, [key]: res?.result ?? null })))
      .catch((e) => setError(e.message || String(e)))
      .finally(() => setLoading(false))
  }

  const [narasi, setNarasi] = useState({})
  useEffect(() => {
    if (tab !== 'apbkam') return
    const key = 'apbkam|' + tahun
    const data = cache[key]
    if (!data || narasi[key]) return
    let cancelled = false
    api.publicRead('villageNarrative', { dataApbkam: data })
      .then((r) => {
        if (cancelled) return
        const v = r.result
        const teks = typeof v === 'string' ? v : v?.narasi || v?.data || ''
        if (teks) setNarasi((n) => ({ ...n, [key]: teks }))
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [tab, tahun, cache, narasi])

  const aktif = TABS.find((t) => t.id === tab)
  const dataAktif = aktif ? cache[aktif.id + '|' + (aktif.id === 'apbkam' ? tahun : '')] : null

  return (
    <div className="publik-page">
      <header className="publik-header">
        <div className="publik-brand">
          <div className="brand-mark" style={{ width: 42, height: 42, flexBasis: 42 }}>
            <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
              <path d="M 22 60 L 78 60 L 70 74 L 30 74 Z" fill="#FFFFFF" />
              <path d="M 52 26 L 52 58 L 72 58 Z" fill="#FFFFFF" />
              <path d="M 48 28 L 48 58 L 30 58 Z" fill="#C9A227" />
              <path d="M 18 80 Q 30 76 42 80 Q 54 84 66 80 Q 74 77 82 80" stroke="#C9A227" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <strong>SIKAP-PRO</strong>
            <div className="muted" style={{ fontSize: '0.75rem' }}>
              {info?.nama || 'Kampung'}{info?.kecamatan ? ` · Kec. ${info.kecamatan}` : ''}
            </div>
          </div>
        </div>
        <button className="btn btn-ghost" type="button" onClick={onMasuk}>
          <i className="fas fa-sign-in-alt"></i> Masuk
        </button>
      </header>

      <main className="publik-main">
        {!tab && (
          <>
            <section className="publik-hero">
              <h1>Jelajahi Kampung</h1>
              <p>Data dan layanan publik {info?.nama || 'kampung'} — transparansi anggaran, hukum, ekonomi, pangan, dan pembangunan.</p>
            </section>

            <div style={{ marginBottom: 'var(--s-lg)' }}>
              <AiQuery context="pemandu" />
            </div>

            {KATEGORI.map((kat) => {
              const items = tabs.filter((t) => t.kat === kat)
              if (!items.length) return null
              return (
                <section key={kat} style={{ marginBottom: 'var(--s-lg)' }}>
                  <h3 className="publik-kat">{kat}</h3>
                  <div className="publik-grid">
                    {items.map((t) => (
                      <button className="publik-card" key={t.id} type="button" onClick={() => buka(t)}>
                        <i className={`fas ${t.icon}`}></i>
                        <span>{t.label}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )
            })}
          </>
        )}

        {aktif && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 'var(--s-md)' }}>
              <button className="btn btn-ghost" type="button" onClick={() => setTab('')}>
                <i className="fas fa-arrow-left"></i> Kembali
              </button>
              <h2 style={{ margin: 0 }}><i className={`fas ${aktif.icon}`}></i> {aktif.label}</h2>
              {aktif.id === 'apbkam' && (
                <select value={tahun} onChange={(e) => gantiTahun(e.target.value)} style={{ width: 'auto', marginLeft: 'auto' }}>
                  {Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - 3 + i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              )}
            </div>

            {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
            {aktif.id === 'apbkam' && narasi['apbkam|' + tahun] && (
              <div className="card" style={{ marginBottom: 'var(--s-md)', borderLeft: '4px solid var(--accent)' }}>
                <h3><i className="fas fa-robot"></i> Ringkasan AI</h3>
                <p style={{ whiteSpace: 'pre-wrap', margin: 0, lineHeight: 1.7 }}>{narasi['apbkam|' + tahun]}</p>
              </div>
            )}
            {loading ? <div className="skeleton skeleton-card"></div> : <Hasil result={dataAktif} />}
          </>
        )}
      </main>

      <footer className="publik-footer muted">
        {info?.nama || 'Kampung'} · {[info?.kecamatan, info?.kabupaten].filter(Boolean).join(' · ')} · SIKAP-PRO
      </footer>
    </div>
  )
}
