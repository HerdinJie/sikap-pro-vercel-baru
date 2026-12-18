import { useEffect, useRef, useState } from 'react'
import { api } from './api.js'

const ANGKA = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan']
const teksNomor = (s) =>
  String(s || '')
    .split('')
    .map((c) => (/\d/.test(c) ? ANGKA[Number(c)] : c === '-' ? 'strip' : c))
    .join(' ')

export default function DisplayTV() {
  const [d, setD] = useState(null)
  const [err, setErr] = useState('')
  const [jam, setJam] = useState(() => new Date())
  const [mute, setMute] = useState(() => localStorage.getItem('sikap_display_muted') === '1')
  const lastSig = useRef('')

  useEffect(() => {
    let cancelled = false
    async function muat() {
      try {
        const res = await api.publicRead('antrianDisplay')
        if (cancelled) return
        setD(res.result || {})
        setErr('')
      } catch (e) {
        if (!cancelled) setErr(e.message || String(e))
      }
    }
    muat()
    const t = setInterval(muat, 3000)
    return () => {
      cancelled = true
      clearInterval(t)
    }
  }, [])

  useEffect(() => {
    const t = setInterval(() => setJam(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  const current = (d?.sedang_dipanggil || [])[0] || null
  const berikut = d?.berikutnya || []

  useEffect(() => {
    if (!current) return
    const sig = `${current.NOMOR || current.nomor}|${current.WAKTU_PANGGIL || current.waktu_panggil || ''}`
    if (sig === lastSig.current) return
    lastSig.current = sig
    if (mute) return
    try {
      const teks = `Nomor antrian ${teksNomor(current.NOMOR || current.nomor)}, silakan menuju loket ${current.LOKET || current.loket || ''}`
      const u = new SpeechSynthesisUtterance(teks)
      u.lang = 'id-ID'
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(u)
    } catch (_e) {
      /* TTS opsional */
    }
  }, [current, mute])

  function toggleMute() {
    setMute((m) => {
      const n = !m
      localStorage.setItem('sikap_display_muted', n ? '1' : '0')
      return n
    })
  }

  const event = d?.event || {}

  return (
    <div className="display-tv">
      <header className="display-head">
        <div>
          <strong>{event.NAMA_EVENT || event.nama_event || 'Anjungan Antrian'}</strong>
          <span className="muted"> · {d?.total_menunggu ?? 0} menunggu</span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="display-clock">
            {jam.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <button className="btn btn-ghost" type="button" onClick={toggleMute} title={mute ? 'Nyalakan suara' : 'Bisukan'}>
            <i className={`fas ${mute ? 'fa-volume-xmark' : 'fa-volume-high'}`}></i>
          </button>
        </div>
      </header>

      <main className="display-main">
        <section className="display-current">
          {current ? (
            <>
              <div className="display-label">NOMOR DIPANGGIL</div>
              <div className="display-nomor">{current.NOMOR || current.nomor || '-'}</div>
              <div className="display-nama">{current.NAMA || current.nama || ''}</div>
              <div className="display-loket">LOKET {current.LOKET || current.loket || '-'}</div>
            </>
          ) : (
            <>
              <div className="display-label">MENUNGGU PANGGILAN</div>
              <div className="display-nomor" style={{ fontSize: 'clamp(40px, 7vw, 96px)' }}>SIAP MELAYANI</div>
            </>
          )}
        </section>

        <section className="display-next">
          <h3>Berikutnya</h3>
          {!berikut.length && <p className="muted">Belum ada antrian menunggu.</p>}
          {berikut.map((x, i) => (
            <div className="display-next-item" key={i}>
              <strong>{x.NOMOR || x.nomor}</strong>
              <span>{x.NAMA || x.nama || ''}</span>
            </div>
          ))}
        </section>
      </main>

      <footer className="display-foot muted">
        {err ? `Koneksi bermasalah: ${err}` : 'Terhubung'} · SIKAP-PRO
      </footer>
    </div>
  )
}
