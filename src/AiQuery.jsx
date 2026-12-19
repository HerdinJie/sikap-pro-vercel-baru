import { useEffect, useState } from 'react'
import { api } from './api.js'

const maskNik = (v) => {
  const s = String(v || '')
  return /^\d{16}$/.test(s) ? s.slice(0, 8) + '****' + s.slice(12) : s
}

export default function AiQuery({ context = 'penduduk' }) {
  const [q, setQ] = useState('')
  const [hasil, setHasil] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saran, setSaran] = useState([])

  useEffect(() => {
    if (context !== 'ekonomi') return
    let cancelled = false
    api
      .moduleRead('aiAdvisorSuggestions')
      .then((r) => {
        if (cancelled) return
        const list = r?.result?.questions || r?.result?.data || r?.result || []
        setSaran(Array.isArray(list) ? list.slice(0, 4).map((x) => (typeof x === 'string' ? x : x.pertanyaan || x.question || x.teks || '')).filter(Boolean) : [])
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [context])

  async function kirim() {
    if (q.trim().length < 5) {
      setError('Pertanyaan minimal 5 karakter.')
      return
    }
    setBusy(true)
    setError('')
    setHasil(null)
    try {
      const res = context === 'penduduk'
        ? await api.moduleRead('aiPenduduk', { question: q.trim() })
        : context === 'penduduk-chat'
          ? await api.moduleRead('aiPendudukChat', { pertanyaan: q.trim() })
        : context === 'ekonomi'
          ? await api.moduleRead('aiAdvisor', { question: q.trim(), historyJson: '[]' })
          : context === 'laporan'
            ? await api.moduleRead('laporanAI', { question: q.trim() })
            : await api.publicRead('pemandu', { pertanyaan: q.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal memproses pertanyaan')
      setHasil(r)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  const rows = Array.isArray(hasil?.data) ? hasil.data : []

  return (
    <div className="card">
      <h3><i className="fas fa-wand-magic-sparkles"></i> {context === 'penduduk' ? 'Tanya AI Data Penduduk' : context === 'penduduk-chat' ? 'Asisten AI Kependudukan' : context === 'ekonomi' ? 'AI Economic Advisor' : context === 'laporan' ? 'Tanya AI Laporan' : 'Pemandu Kampung AI'}</h3>
      <p className="muted" style={{ fontSize: '0.82rem' }}>
        {context === 'penduduk'
          ? 'Contoh: "Berapa jumlah nelayan di RT 02?" atau "Siapa saja perempuan yang belum kawin di RT 01?"'
          : context === 'ekonomi'
            ? 'Contoh: "Bagaimana kesehatan kas BUMDes?" atau "Produk apa yang paling laris 30 hari terakhir?"'
            : context === 'laporan'
              ? 'Contoh: "Berapa jumlah stunting 6 bulan terakhir?" atau "Bagaimana serapan anggaran tahun ini?"'
              : 'Tanya seputar data publik kampung: jumlah penduduk, anggaran, UMKM, pembangunan.'}
      </p>
      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {saran.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
          {saran.map((x) => (
            <button key={x} type="button" className="badge-soft" style={{ border: 0, cursor: 'pointer' }} onClick={() => setQ(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="form-field">
        <textarea rows={3} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tulis pertanyaan…" onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), kirim())} />
      </div>
      <button className="btn btn-primary" type="button" onClick={kirim} disabled={busy}>
        {busy ? <><i className="fas fa-spinner fa-spin"></i> Berpikir…</> : <><i className="fas fa-paper-plane"></i> Tanya AI</>}
      </button>

      {hasil && hasil.judul && (
        <div className="card" style={{ marginTop: 14 }}>
          <h3><i className="fas fa-chart-simple"></i> {hasil.judul}</h3>
          <div className="stat-grid">
            {(hasil.detail || []).map((x, i) => (
              <div className="card stat-card" key={i}>
                <span className="stat-label">{x.label}</span>
                <strong style={{ fontSize: '1.15rem' }}>{x.nilai}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasil && !hasil.judul && (
        <div style={{ marginTop: 14 }}>
          {(hasil.narasi || hasil.answer) && (
            <div className="alert-box info" style={{ whiteSpace: 'pre-wrap' }}>
              <i className="fas fa-robot"></i> {hasil.narasi || hasil.answer}
            </div>
          )}
          {hasil.count !== undefined && <div className="muted" style={{ fontSize: '0.8rem', marginBottom: 6 }}>Ditemukan {Number(hasil.count).toLocaleString('id-ID')} data.</div>}
          {rows.length > 0 && (
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead><tr><th>Nama</th><th>NIK</th><th>JK</th><th>RT</th></tr></thead>
                <tbody>
                  {rows.slice(0, 100).map((r, i) => (
                    <tr key={i}><td>{r.NAMA}</td><td>{maskNik(r.NIK)}</td><td>{r.JK}</td><td>{r.RT}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!rows.length && !hasil.narasi && !hasil.answer && (
            <p className="muted">AI tidak mengembalikan rincian. Coba pertanyaan lain.</p>
          )}
        </div>
      )}
    </div>
  )
}
