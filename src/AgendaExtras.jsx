import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const WARNA_KAT = {
  'Rapat/Musyawarah': '#6366f1',
  'Posyandu/Kesehatan': '#ec4899',
  'Gotong Royong': '#f59e0b',
  'Keagamaan/Adat': '#10b981',
  'Pelatihan': '#0ea5e9',
  'Perjalanan Dinas': '#8b5cf6',
}
const warnaKat = (k) => WARNA_KAT[k] || '#64748b'
const _lumTeks = (hex) => {
  const c = String(hex).replace('#', '')
  const v = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)))
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]
}
// Pilih teks putih atau gelap sesuai kontras terbaik di atas warna kategori.
const teksDiAtas = (hex) => {
  const L = _lumTeks(hex)
  return (L + 0.05) / 0.05 > 1.05 / (L + 0.05) ? '#0b1220' : '#ffffff'
}
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const tglPendek = (v) => {
  const s = String(v || '').slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || '-'
  const [y, m, d] = s.split('-')
  return `${Number(d)} ${BULAN[Number(m) - 1].slice(0, 3)} ${y}`
}

export function AgendaKalender({ onTambah, onEdit, onPengumuman }) {
  const now = new Date()
  const [thn, setThn] = useState(now.getFullYear())
  const [bln, setBln] = useState(now.getMonth() + 1)
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tampilSpt, setTampilSpt] = useState(true)
  const [hari, setHari] = useState(null)
  const [detail, setDetail] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .moduleRead('agendaBulan', { tahun: thn, bulan: bln })
      .then((r) => {
        if (cancelled) return
        const list = r?.result?.data
        setData(Array.isArray(list) ? list : [])
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [thn, bln])

  const hariIni = ymd(new Date())
  const perHari = useMemo(() => {
    const map = {}
    data.forEach((x) => {
      if (String(x.SUMBER || '') === 'SPT' && !tampilSpt) return
      const mulai = String(x.TANGGAL_MULAI || '').slice(0, 10)
      if (!mulai) return
      let selesai = String(x.TANGGAL_SELESAI || mulai).slice(0, 10)
      if (selesai < mulai) selesai = mulai
      // tandai tiap hari dalam rentang (maks 31 iterasi)
      const d = new Date(mulai + 'T00:00:00')
      const akhir = new Date(selesai + 'T00:00:00')
      let guard = 0
      while (d <= akhir && guard < 62) {
        const k = ymd(d)
        ;(map[k] = map[k] || []).push(x)
        d.setDate(d.getDate() + 1)
        guard++
      }
    })
    return map
  }, [data, tampilSpt])

  const jumlahHari = new Date(thn, bln, 0).getDate()
  const offset = (new Date(thn, bln - 1, 1).getDay() + 6) % 7

  function geser(delta) {
    let b = bln + delta
    let t = thn
    if (b < 1) { b = 12; t -= 1 }
    if (b > 12) { b = 1; t += 1 }
    setBln(b)
    setThn(t)
  }

  const listHari = hari ? perHari[hari] || [] : []

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-actions" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" type="button" aria-label="Bulan sebelumnya" title="Bulan sebelumnya" onClick={() => geser(-1)}><i className="fas fa-chevron-left"></i></button>
          <strong style={{ minWidth: 150, textAlign: 'center' }}>{BULAN[bln - 1]} {thn}</strong>
          <button className="btn btn-ghost" type="button" aria-label="Bulan berikutnya" title="Bulan berikutnya" onClick={() => geser(1)}><i className="fas fa-chevron-right"></i></button>
          <button className="btn btn-ghost" type="button" onClick={() => { const n = new Date(); setThn(n.getFullYear()); setBln(n.getMonth() + 1) }}>Hari Ini</button>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => onTambah && onTambah()}>
          <i className="fas fa-plus"></i> Tambah Kegiatan
        </button>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', margin: 0 }}>
          <input type="checkbox" checked={tampilSpt} onChange={(e) => setTampilSpt(e.target.checked)} /> Tampilkan Perjalanan Dinas
        </label>
      </div>

      {error && <div className="alert-box err">{error}</div>}
      {loading && <div className="skeleton skeleton-card" style={{ height: 320 }}></div>}

      {!loading && (
        <div className="card" style={{ padding: 10 }}>
          <div className="kal-grid">
            {HARI.map((h) => <div className="kal-dow" key={h}>{h}</div>)}
            {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} className="kal-cell kosong"></div>)}
            {Array.from({ length: jumlahHari }).map((_, i) => {
              const d = i + 1
              const k = `${thn}-${String(bln).padStart(2, '0')}-${String(d).padStart(2, '0')}`
              const list = perHari[k] || []
              return (
                <div className={`kal-cell ${k === hariIni ? 'hari-ini' : ''}`} key={k} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => setHari(k)}>
                  <div className="kal-num">{d}</div>
                  {list.slice(0, 3).map((x, j) => (
                    <div
                      className="kal-chip"
                      key={j}
                      style={{ background: warnaKat(x.KATEGORI), color: teksDiAtas(warnaKat(x.KATEGORI)) }}
                      title={x.JUDUL_KEGIATAN}
                      role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={(e) => { e.stopPropagation(); setDetail(x) }}
                    >
                      {x.JUDUL_KEGIATAN}
                    </div>
                  ))}
                  {list.length > 3 && <div className="kal-more">+{list.length - 3} lagi</div>}
                </div>
              )
            })}
          </div>

          {(() => {
            const today = ymd(new Date())
            const akhir = ymd(new Date(Date.now() + 7 * 86400000))
            const depan = data
              .filter((x) => {
                if (String(x.STATUS || '') === 'Dibatalkan') return false
                const m = String(x.TANGGAL_MULAI || '').slice(0, 10)
                const sl = String(x.TANGGAL_SELESAI || m).slice(0, 10)
                return sl >= today && m <= akhir
              })
              .sort((a, b) => String(a.TANGGAL_MULAI).localeCompare(String(b.TANGGAL_MULAI)))
              .slice(0, 6)
            if (!depan.length) return null
            return (
              <div style={{ marginTop: 12 }}>
                <div className="section-title" style={{ margin: '8px 0' }}><i className="fas fa-clock"></i> Agenda 7 Hari ke Depan</div>
                {depan.map((x, i) => (
                  <div className="activity" key={i} style={{ cursor: 'pointer', borderLeft: `4px solid ${warnaKat(x.KATEGORI)}`, paddingLeft: 10 }} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => setDetail(x)}>
                    <div className="muted" style={{ fontSize: '0.72rem' }}>{tglPendek(x.TANGGAL_MULAI)}</div>
                    <strong>{x.JUDUL_KEGIATAN}</strong>
                    <div className="muted" style={{ fontSize: '0.75rem' }}>{[x.KATEGORI, x.TEMPAT].filter(Boolean).join(' · ') || '-'}</div>
                  </div>
                ))}
              </div>
            )
          })()}

          <div className="kal-legend">
            {Object.entries(WARNA_KAT).map(([k, w]) => (
              <span key={k}><i style={{ background: w }}></i>{k}</span>
            ))}
            <span><i style={{ background: '#64748b' }}></i>Lainnya</span>
          </div>
        </div>
      )}

      {hari && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setHari(null)}>
          <div className="modal-dialog" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h3>{tglPendek(hari)}</h3>
              <button type="button" className="modal-close" onClick={() => setHari(null)}>&times;</button>
            </div>
            <div className="modal-body">
              {!listHari.length && <p className="muted">Tidak ada kegiatan pada tanggal ini.</p>}
              {listHari.map((x, i) => (
                <div className="activity" key={i} style={{ cursor: 'pointer' }} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => setDetail(x)}>
                  <div style={{ borderLeft: `4px solid ${warnaKat(x.KATEGORI)}`, paddingLeft: 10 }}>
                    <strong>{x.JUDUL_KEGIATAN}</strong>
                    <div className="muted" style={{ fontSize: '0.78rem' }}>{[x.KATEGORI, x.TEMPAT, x.STATUS].filter(Boolean).join(' · ')}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setHari(null)}>Tutup</button>
              <button className="btn btn-primary" type="button" onClick={() => { const t = hari; setHari(null); onTambah && onTambah({ tanggal_mulai: t, tanggal_selesai: t }) }}>
                <i className="fas fa-plus"></i> Tambah di Tanggal Ini
              </button>
            </div>
          </div>
        </div>
      )}

      {detail && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDetail(null)}>
          <div className="modal-dialog" style={{ maxWidth: 600 }}>
            <div className="modal-header">
              <h3>{detail.JUDUL_KEGIATAN}</h3>
              <button type="button" className="modal-close" onClick={() => setDetail(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="kv"><span>Kategori</span><strong><span className="badge-soft" style={{ background: warnaKat(detail.KATEGORI), color: teksDiAtas(warnaKat(detail.KATEGORI)) }}>{detail.KATEGORI || 'Lainnya'}</span></strong></div>
              <div className="kv"><span>Tanggal</span><strong>{tglPendek(detail.TANGGAL_MULAI)}{detail.TANGGAL_SELESAI && detail.TANGGAL_SELESAI !== detail.TANGGAL_MULAI ? ` s.d. ${tglPendek(detail.TANGGAL_SELESAI)}` : ''}</strong></div>
              <div className="kv"><span>Tempat</span><strong>{detail.TEMPAT || '-'}</strong></div>
              <div className="kv"><span>Penanggung Jawab</span><strong>{detail.PENANGGUNG_JAWAB || '-'}</strong></div>
              <div className="kv"><span>Peserta</span><strong>{detail.PESERTA || '-'}</strong></div>
              <div className="kv"><span>Status</span><strong>{detail.STATUS || '-'}</strong></div>
              <div className="kv"><span>Dicatat oleh</span><strong>{detail.DIBUAT_OLEH || '-'}</strong></div>
              {detail.DESKRIPSI && (
                <div style={{ marginTop: 10 }}>
                  <div className="stat-label">Deskripsi</div>
                  <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.88rem' }}>{detail.DESKRIPSI}</p>
                </div>
              )}
              {detail.LINK_DOKUMENTASI && /^https?:\/\//i.test(detail.LINK_DOKUMENTASI) && (
                <a className="btn btn-ghost" href={detail.LINK_DOKUMENTASI} target="_blank" rel="noreferrer" style={{ marginTop: 8 }}>
                  <i className="fas fa-external-link-alt"></i> Buka Dokumentasi
                </a>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setDetail(null)}>Tutup</button>
              {String(detail.SUMBER || '') !== 'SPT' && (
                <>
                  <button className="btn btn-ghost" type="button" onClick={() => { const d = detail; setDetail(null); onPengumuman && onPengumuman(d) }}>
                    <i className="fas fa-bullhorn"></i> Buat Pengumuman
                  </button>
                  <button className="btn btn-primary" type="button" onClick={() => { const d = detail; setDetail(null); onEdit && onEdit(d) }}>
                    <i className="fas fa-edit"></i> Edit
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const fotoUrl = (id, w) => `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${w || 400}`

export function AgendaDokumentasi() {
  const now = new Date()
  const [bulan, setBulan] = useState('all')
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [foto, setFoto] = useState(null)
  const [halaman, setHalaman] = useState(1)
  const [metaHal, setMetaHal] = useState({ total: 0, totalPages: 1 })

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .moduleRead('agendaDok', { bulan, tahun, page: halaman, limit: 24 })
      .then((r) => {
        if (cancelled) return
        const res = r?.result || {}
        setData(Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [])
        setMetaHal({ total: Number(res.total || 0), totalPages: Number(res.totalPages || 1) })
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [bulan, tahun, halaman])

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Bulan</label>
          <select className="filter-select" value={bulan} onChange={(e) => { setBulan(e.target.value); setHalaman(1) }}>
            <option value="all">Semua</option>
            {BULAN.map((b, i) => <option key={b} value={i + 1}>{b}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Tahun</label>
          <select className="filter-select" value={tahun} onChange={(e) => { setTahun(e.target.value); setHalaman(1) }}>
            {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 3 + i).map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="alert-box err">{error}</div>}
      {loading && <div className="skeleton skeleton-card"></div>}

      {!loading && !data.length && (
        <div className="empty-state"><i className="fas fa-images"></i><span className="state-title">Belum ada dokumentasi pada periode ini.</span></div>
      )}

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {data.map((d, i) => {
          const fotoList = Array.isArray(d.FOTO) ? d.FOTO : []
          return (
            <div className="card" key={d.ID || i} style={{ margin: 0 }}>
              {fotoList.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 10 }}>
                  {fotoList.slice(0, 4).map((fid, j) => (
                    <img
                      key={j}
                      src={fotoUrl(fid, 300)}
                      alt="Dokumentasi"
                      loading="lazy"
                      style={{ width: '100%', height: 80, objectFit: 'cover', borderRadius: 6, cursor: 'pointer', background: 'var(--bg-hover)' }}
                      onClick={() => setFoto(fotoUrl(fid, 1400))}
                    />
                  ))}
                </div>
              )}
              <div style={{ fontWeight: 700, fontSize: '0.9rem', lineHeight: 1.3 }}>{d.JUDUL_KEGIATAN}</div>
              <div className="muted" style={{ fontSize: '0.76rem', margin: '2px 0 8px' }}>{tglPendek(d.TANGGAL_MULAI)}</div>
              {d.DESKRIPSI && <div className="muted" style={{ fontSize: '0.8rem', marginBottom: 8 }}>{String(d.DESKRIPSI).slice(0, 140)}</div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge-soft">{d.STATUS || '-'}</span>
                {d.LINK_DOKUMENTASI && (
                  <a className="btn btn-ghost btn-icon-only" href={d.LINK_DOKUMENTASI} target="_blank" rel="noreferrer" title="Buka dokumentasi">
                    <i className="fas fa-external-link-alt"></i>
                  </a>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {metaHal.totalPages > 1 && (
        <div className="pagination">
          <span className="pagination-info">{metaHal.total.toLocaleString('id-ID')} kegiatan · halaman {halaman} / {metaHal.totalPages}</span>
          <div className="pagination-controls">
            <button className="btn btn-ghost" type="button" disabled={halaman <= 1} onClick={() => setHalaman((x) => Math.max(1, x - 1))}><i className="fas fa-chevron-left"></i> Sebelumnya</button>
            <button className="btn btn-ghost" type="button" disabled={halaman >= metaHal.totalPages} onClick={() => setHalaman((x) => x + 1)}>Berikutnya <i className="fas fa-chevron-right"></i></button>
          </div>
        </div>
      )}

      {foto && (
        <div className="modal-overlay" style={{ zIndex: 3500 }} onMouseDown={(e) => e.target === e.currentTarget && setFoto(null)}>
          <img src={foto} alt="Foto dokumentasi" style={{ maxWidth: '92vw', maxHeight: '88vh', borderRadius: 8 }} />
          <button type="button" className="btn btn-ghost" style={{ position: 'absolute', top: 18, right: 18, color: '#fff' }} onClick={() => setFoto(null)}>
            <i className="fas fa-times"></i>
          </button>
        </div>
      )}
    </div>
  )
}
