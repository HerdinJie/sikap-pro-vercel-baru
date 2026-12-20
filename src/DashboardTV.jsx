import { useEffect, useState } from 'react'
import { api } from './api.js'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function DashboardTV() {
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  const [jam, setJam] = useState(() => new Date())
  const [mode, setMode] = useState(0)

  useEffect(() => {
    let cancelled = false
    async function muat() {
      try {
        let hasil = null
        try {
          const v2 = await api.publicRead('tvDashboardV2')
          const d2 = v2 && v2.result
          if (d2 && (d2.antrian || d2.stats || d2.profil)) hasil = d2
        } catch (_e2) { /* V2 belum tersedia */ }
        if (!hasil) {
          const v1 = await api.publicRead('tvDashboard')
          hasil = (v1 && v1.result) || {}
        }
        const res = { result: hasil }
        if (!cancelled) {
          setD(res.result || {})
          setErr('')
        }
      } catch (e) {
        if (!cancelled) setErr(e.message || String(e))
      }
    }
    muat()
    const t = setInterval(muat, 30000)
    return () => {
      cancelled = true
      clearInterval(t)
    }
  }, [])

  useEffect(() => {
    const t = setInterval(() => setJam(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const lama = document.title
    document.title = 'Dashboard TV · SIKAP-PRO'
    return () => { document.title = lama }
  }, [])

  // Bergantian tiap 15 detik: ringkasan penuh <-> fokus nomor antrian.
  useEffect(() => {
    const t = setInterval(() => setMode((m) => (m + 1) % 2), 15000)
    return () => clearInterval(t)
  }, [])

  const profil = d?.profil || {}
  const antrian = d?.antrian || {}
  const current = antrian.current || null
  const next = antrian.next || []
  const kas = d?.kas || {}
  const bangun = d?.pembangunan || {}
  const stats = d?.stats || {}
  const pengumuman = d?.pengumuman || []

  return (
    <div className="cmd-tv">
      <header className="cmd-head">
        <div>
          <div className="cmd-title">SIKAP-PRO</div>
          <div className="cmd-sub">
            {profil.nama_kampung || 'Kampung'} · {profil.kecamatan || ''}
          </div>
        </div>
        <div className="cmd-head-right">
          <span className={`cmd-conn ${err ? 'off' : ''}`}>{err ? 'Terputus' : 'Terhubung'}</span>
          <div>
            <div className="cmd-clock">{jam.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</div>
            <div className="cmd-date">{jam.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
          </div>
        </div>
      </header>

      <main className="cmd-grid">
        <section className="cmd-card cmd-antrian">
          <div className="cmd-card-label"><i className="fas fa-ticket"></i> Antrian</div>
          {current ? (
            <>
              <div className="cmd-antrian-nomor">{current.nomor || current.NOMOR}</div>
              <div className="cmd-antrian-nama">{current.nama || current.NAMA || ''}</div>
              <div className="cmd-antrian-loket">LOKET {current.loket || current.LOKET || '-'}</div>
            </>
          ) : (
            <div className="cmd-idle"><i className="fas fa-check-circle"></i><div>SIAP MELAYANI</div></div>
          )}
          {next.length > 0 && (
            <div className="cmd-next">
              <div className="cmd-card-label">Berikutnya</div>
              {next.slice(0, 5).map((x, i) => (
                <div className="cmd-next-row" key={i}>
                  <strong>{x.nomor || x.NOMOR}</strong>
                  <span>{x.nama || x.NAMA || ''}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="cmd-card">
          <div className="cmd-card-label"><i className="fas fa-file-pen"></i> Surat Hari Ini</div>
          <div className="cmd-big">{Number(d?.surat_hari_ini || 0).toLocaleString('id-ID')}</div>
        </section>

        <section className="cmd-card">
          <div className="cmd-card-label"><i className="fas fa-coins"></i> Saldo Kas APBKam</div>
          <div className="cmd-big" style={{ fontSize: 'clamp(24px, 3vw, 40px)' }}>{fmtRp(kas.saldo)}</div>
          <div className="cmd-two">
            <span style={{ color: 'var(--success)' }}>↓ {fmtRp(kas.masuk)}</span>
            <span style={{ color: 'var(--danger)' }}>↑ {fmtRp(kas.keluar)}</span>
          </div>
        </section>

        <section className="cmd-card">
          <div className="cmd-card-label"><i className="fas fa-hard-hat"></i> Pembangunan</div>
          <div className="cmd-big">{Number(bangun.aktif || 0).toLocaleString('id-ID')}</div>
          <div className="cmd-progress"><div style={{ width: `${Math.min(100, Number(bangun.avg_progress) || 0)}%` }}></div></div>
          <div className="cmd-two"><span>Proyek aktif</span><span>{Number(bangun.avg_progress || 0).toFixed(0)}% rata-rata</span></div>
        </section>

        <section className="cmd-card">
          <div className="cmd-card-label"><i className="fas fa-users"></i> Kependudukan</div>
          <div className="cmd-two" style={{ marginTop: 10 }}>
            <div><div className="cmd-small-label">Penduduk</div><div className="cmd-medium">{Number(stats.penduduk || 0).toLocaleString('id-ID')}</div></div>
            <div><div className="cmd-small-label">Kartu Keluarga</div><div className="cmd-medium">{Number(stats.kk || 0).toLocaleString('id-ID')}</div></div>
          </div>
        </section>
      </main>

      {mode === 1 && (
        <div className="cmd-fokus">
          <div className="cmd-fokus-label"><i className="fas fa-ticket"></i> NOMOR DIPANGGIL</div>
          <div className="cmd-fokus-nomor">{current ? current.nomor || current.NOMOR : '—'}</div>
          <div className="cmd-fokus-nama">{current ? current.nama || current.NAMA || '' : 'Menunggu antrian'}</div>
          {current && <div className="cmd-fokus-loket">LOKET {current.loket || current.LOKET || '-'}</div>}
          <div className="cmd-fokus-next">
            {next.slice(0, 4).map((x, i) => (
              <span key={i}>{x.nomor || x.NOMOR} · {x.nama || x.NAMA || ''}</span>
            ))}
          </div>
        </div>
      )}

      <footer className="cmd-marquee">
        <div className="cmd-marquee-track">
          <span>
            <i className="fas fa-bullhorn"></i>{' '}
            {pengumuman.length
              ? pengumuman.map((p) => p.JUDUL || p.judul || '').join('  •  ')
              : 'Belum ada pengumuman.'}
          </span>
        </div>
      </footer>
    </div>
  )
}
