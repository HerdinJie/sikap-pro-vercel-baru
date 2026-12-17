import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import { MODULES } from './modules.js'

function formatCell(key, value) {
  if (value == null || value === '') return '—'
  if (value instanceof Object) return JSON.stringify(value)
  if (/TANGGAL|WAKTU|TGL/i.test(key) && typeof value === 'string') {
    return value.replace('T', ' ').slice(0, 19)
  }
  if (/JUMLAH|NOMINAL|SALDO|HARGA/i.test(key) && value !== '' && !isNaN(Number(value))) {
    return 'Rp ' + Number(value).toLocaleString('id-ID')
  }
  return String(value)
}

function LaporanPreview({ result, filter }) {
  if (!result || typeof result !== 'object') return <p className="muted">Data laporan tidak tersedia.</p>
  const groups = [
    ['Mutasi', result.mutasi],
    ['Surat', result.surat],
    ['Bansos', result.bansos],
    ['Agenda', result.agenda],
    ['Pengaduan', result.pengaduan],
  ]
  return (
    <div>
      <p className="muted">
        Periode {filter.bulan || new Date().getMonth() + 1} / {filter.tahun || new Date().getFullYear()}
      </p>
      <div className="stat-grid">
        {groups.map(([title, obj]) => (
          <div className="card stat-card" key={title}>
            <h3>{title}</h3>
            {obj && typeof obj === 'object' ? (
              Object.entries(obj).map(([k, v]) => (
                <div className="kv" key={k}>
                  <span>{k.replace(/_/g, ' ')}</span>
                  <strong>{typeof v === 'number' ? v.toLocaleString('id-ID') : formatCell(k, v)}</strong>
                </div>
              ))
            ) : (
              <p className="muted">—</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ModulePage({ moduleKey }) {
  const cfg = MODULES[moduleKey]
  const [filter, setFilter] = useState({ search: '', page: 1, limit: 25 })
  const [searchText, setSearchText] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    setFilter({ search: '', page: 1, limit: 25 })
    setSearchText('')
    setData(null)
    setError('')
  }, [moduleKey])

  useEffect(() => {
    const t = setTimeout(() => {
      setFilter((f) => (f.search === searchText ? f : { ...f, search: searchText, page: 1 }))
    }, 300)
    return () => clearTimeout(t)
  }, [searchText])

  useEffect(() => {
    const extra = {}
    if (cfg?.filters) {
      cfg.filters.forEach((f) => {
        if (filter[f.key] && filter[f.key] !== 'all') extra[f.key] = filter[f.key]
      })
    }
    const payload = { ...extra, search: filter.search, page: filter.page, limit: filter.limit }
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .moduleRead(moduleKey, payload)
      .then((res) => {
        if (cancelled) return
        const result = res?.result
        const picked = cfg?.pick ? cfg.pick(result) : result
        setData(picked)
      })
      .catch((e) => {
        if (!cancelled) setError(e.message || String(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [moduleKey, filter.search, filter.page, filter.limit, reloadKey, JSON.stringify(filter)])

  const columns = useMemo(() => {
    if (cfg?.columns) return cfg.columns
    const rows = data?.data
    if (!Array.isArray(rows) || !rows.length) return []
    return Object.keys(rows[0]).slice(0, 7).map((k) => [k, k.replace(/_/g, ' ')])
  }, [cfg, data])

  if (!cfg) return <div className="card"><p className="err">Modul tidak dikenali.</p></div>

  if (cfg.special === 'laporan') {
    return (
      <section>
        <div className="page-head">
          <div>
            <h2>{cfg.icon} {cfg.label}</h2>
            <p className="muted">{cfg.desc}</p>
          </div>
          <button className="btn-ghost" type="button" onClick={() => setReloadKey((k) => k + 1)}>↻ Muat ulang</button>
        </div>
        <div className="filterbar">
          <label>
            Tahun
            <input
              type="number"
              value={filter.tahun || new Date().getFullYear()}
              onChange={(e) => setFilter((f) => ({ ...f, tahun: e.target.value, page: 1 }))}
            />
          </label>
          <label>
            Bulan
            <input
              type="number"
              min="1"
              max="12"
              value={filter.bulan || new Date().getMonth() + 1}
              onChange={(e) => setFilter((f) => ({ ...f, bulan: e.target.value, page: 1 }))}
            />
          </label>
        </div>
        {error && <p className="err">{error}</p>}
        {loading ? <p className="muted">Memuat laporan…</p> : <LaporanPreview result={data} filter={filter} />}
      </section>
    )
  }

  const rows = Array.isArray(data?.data) ? data.data : []
  const total = Number(data?.total || rows.length)
  const page = Number(data?.page || filter.page)
  const totalPages = Math.max(1, Number(data?.totalPages || 1))

  return (
    <section>
      <div className="page-head">
        <div>
          <h2>{cfg.icon} {cfg.label}</h2>
          <p className="muted">{cfg.desc}</p>
        </div>
        <button className="btn-ghost" type="button" onClick={() => setReloadKey((k) => k + 1)}>↻ Muat ulang</button>
      </div>

      <div className="filterbar">
        <label className="grow">
          Cari
          <input
            placeholder="Ketik nama, NIK, atau kata kunci…"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </label>
        {(cfg.filters || []).map((f) => (
          <label key={f.key}>
            {f.label}
            <select
              value={filter[f.key] || 'all'}
              onChange={(e) => setFilter((prev) => ({ ...prev, [f.key]: e.target.value, page: 1 }))}
            >
              {f.options.map((o) => <option value={o} key={o}>{o === 'all' ? 'Semua' : o}</option>)}
            </select>
          </label>
        ))}
      </div>

      {error && <div className="card err-box"><p className="err">{error}</p></div>}

      {loading && <p className="muted">Memuat data…</p>}

      {!loading && !error && (
        <>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>{columns.map(([key, label]) => <th key={key}>{label}</th>)}</tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={Math.max(1, columns.length)} className="empty">Tidak ada data.</td></tr>
                )}
                {rows.map((row, i) => (
                  <tr key={i}>
                    {columns.map(([key]) => <td key={key}>{formatCell(key, row[key])}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="pager">
            <button
              className="btn-ghost"
              type="button"
              disabled={page <= 1}
              onClick={() => setFilter((f) => ({ ...f, page: Math.max(1, f.page - 1) }))}
            >
              ← Sebelumnya
            </button>
            <span className="muted">Halaman {page} / {totalPages} · {total.toLocaleString('id-ID')} data</span>
            <button
              className="btn-ghost"
              type="button"
              disabled={page >= totalPages}
              onClick={() => setFilter((f) => ({ ...f, page: f.page + 1 }))}
            >
              Berikutnya →
            </button>
          </div>
        </>
      )}
    </section>
  )
}
