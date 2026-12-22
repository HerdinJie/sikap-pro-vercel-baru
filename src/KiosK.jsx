import { useEffect, useRef, useState } from 'react'
import { api } from './api.js'

const KATEGORI = {
  A: 'Kependudukan',
  B: 'Ekonomi & Usaha',
  C: 'Domisili Khusus',
  D: 'Izin & Pengantar',
  E: 'Lainnya',
}

const parseFields = (json) => {
  try {
    const a = JSON.parse(json || '[]')
    return Array.isArray(a) ? a : []
  } catch (_e) {
    return []
  }
}

const asArray = (r) => (Array.isArray(r) ? r : Array.isArray(r?.data) ? r.data : [])

export default function KiosK({ onMasuk }) {
  const [info, setInfo] = useState(null)
  const [mode, setMode] = useState('loading') // 'antrian' | 'surat'
  const [event, setEvent] = useState(null)
  const [layar, setLayar] = useState('awal')
  const [jam, setJam] = useState(() => new Date())

  const [nama, setNama] = useState('')
  const [nik, setNik] = useState('')
  const [saran, setSaran] = useState([])
  const [nomor, setNomor] = useState(null)

  const [warga, setWarga] = useState(null)
  const [templates, setTemplates] = useState([])
  const [kategori, setKategori] = useState('')
  const [detail, setDetail] = useState(null)
  const [fields, setFields] = useState([])
  const [form, setForm] = useState({})
  const [hasil, setHasil] = useState(null)

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const idleRef = useRef(Date.now())
  const debounceRef = useRef(null)

  function resetAwal() {
    setLayar('awal')
    setNama('')
    setNik('')
    setSaran([])
    setNomor(null)
    setWarga(null)
    setTemplates([])
    setKategori('')
    setDetail(null)
    setFields([])
    setForm({})
    setHasil(null)
    setError('')
  }

  useEffect(() => {
    let cancelled = false
    Promise.allSettled([api.publicRead('info'), api.publicRead('kioskEventAktif')]).then(([ri, re]) => {
      if (cancelled) return
      if (ri.status === 'fulfilled') setInfo(ri.value?.result || null)
      if (re.status === 'fulfilled') {
        const ev = re.value?.result || {}
        const aktif = ev.aktif === true || ev.aktif === 'true'
        setEvent(ev.event || ev.data || null)
        setMode(aktif ? 'antrian' : 'surat')
      } else {
        setMode('surat')
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const t = setInterval(() => setJam(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  // Reset otomatis setelah 90 detik tanpa sentuhan.
  useEffect(() => {
    const tandai = () => {
      idleRef.current = Date.now()
    }
    const evs = ['click', 'keydown', 'touchstart', 'mousemove']
    evs.forEach((x) => document.addEventListener(x, tandai, { passive: true }))
    const t = setInterval(() => {
      if (Date.now() - idleRef.current > 90000) {
        idleRef.current = Date.now()
        resetAwal()
      }
    }, 5000)
    return () => {
      evs.forEach((x) => document.removeEventListener(x, tandai))
      clearInterval(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function onCariWarga(value) {
    setNama(value)
    clearTimeout(debounceRef.current)
    if (value.trim().length < 3) {
      setSaran([])
      return
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const res = await api.publicRead('kioskWargaKeyword', { keyword: value.trim() })
        const r = res.result || {}
        setSaran(asArray(r).slice(0, 6))
      } catch (_e) {
        setSaran([])
      }
    }, 400)
  }

  function pilihSaran(w) {
    setNama(w.NAMA || w.nama || '')
    setNik(String(w.NIK || w.nik || ''))
    setSaran([])
  }

  async function ambilNomor() {
    if (!nama.trim()) {
      setError('Nama wajib diisi.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await api.publicWrite('ambilNomor', { nama: nama.trim(), nik: nik.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengambil nomor.')
      setNomor(r)
      setLayar('sukses')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function cariNik() {
    if (nik.trim().length !== 16) {
      setError('NIK harus 16 digit.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await api.publicRead('kioskWarga', { nik: nik.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Warga tidak ditemukan.')
      const w = r.data || r.warga || r
      if (!w || !(w.NAMA || w.nama)) throw new Error('Warga tidak ditemukan.')
      setWarga(w)
      const t = await api.publicRead('kioskTemplateList')
      setTemplates(asArray(t.result))
      setLayar('template')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function pilihTemplate(t) {
    setBusy(true)
    setError('')
    try {
      const res = await api.publicRead('kioskTemplateDetail', { kode: t.kode })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Template tidak tersedia.')
      const tmpl = r.template || r
      setDetail(tmpl)
      const f = parseFields(tmpl.fields_json)
      setFields(f)
      const awal = { nik: String(warga?.NIK || warga?.nik || ''), nama: warga?.NAMA || warga?.nama || '' }
      f.forEach((x) => {
        if (awal[x.key] === undefined) awal[x.key] = ''
      })
      setForm(awal)
      setLayar('form')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function kirimSurat() {
    for (const f of fields) {
      if (f.required && !String(form[f.key] || '').trim()) {
        setError(`${f.label || f.key} wajib diisi.`)
        return
      }
    }
    setBusy(true)
    setError('')
    try {
      const res = await api.publicWrite('suratKiosk', { kode_surat: detail.kode, data: form })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal membuat surat.')
      setHasil(r)
      setLayar('hasil')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  const listTemplate = templates.filter((t) => !kategori || String(t.kategori) === kategori)

  return (
    <div className="kiosk-page">
      <header className="kiosk-head">
        <div>
          <div className="kiosk-title">Anjungan Layanan Mandiri</div>
          <div className="muted" style={{ fontSize: '0.8rem' }}>
            {info?.nama || 'Kampung'} · {mode === 'antrian' ? 'Antrian' : 'Layanan Surat'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="kiosk-clock">{jam.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
          <button className="btn btn-ghost" type="button" onClick={onMasuk} style={{ fontSize: '0.72rem' }}>
            <i className="fas fa-user-shield"></i> Petugas
          </button>
        </div>
      </header>

      <main className="kiosk-main">
        {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}

        {mode === 'loading' && <div className="skeleton skeleton-card"></div>}

        {mode === 'antrian' && layar === 'awal' && (
          <div className="kiosk-card">
            <div className="kiosk-hero-icon"><i className="fas fa-ticket"></i></div>
            <h1>Selamat Datang</h1>
            <p className="muted">{event?.NAMA_EVENT || event?.nama_event || 'Layanan Antrian Kampung'}</p>
            <button className="btn btn-primary kiosk-big-btn" type="button" onClick={() => setLayar('form')}>
              <i className="fas fa-hand-pointer"></i> Ambil Nomor Antrian
            </button>
          </div>
        )}

        {mode === 'antrian' && layar === 'form' && (
          <div className="kiosk-card">
            <h1>Ambil Nomor</h1>
            <div className="form-field">
              <label>Nama</label>
              <input value={nama} onChange={(e) => onCariWarga(e.target.value)} placeholder="Ketik nama (min. 3 huruf)…" autoComplete="off" />
              {saran.length > 0 && (
                <div className="ac-list" style={{ position: 'static', marginTop: 6 }}>
                  {saran.map((w, i) => (
                    <div className="ac-item" key={i} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => pilihSaran(w)}>
                      <div className="ac-name">{w.NAMA || w.nama}</div>
                      <div className="ac-detail">NIK: {w.NIK || w.nik || '-'} · {w.ALAMAT || w.alamat || '-'}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="form-field">
              <label>NIK (opsional)</label>
              <input value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, '').slice(0, 16))} inputMode="numeric" />
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button className="btn btn-ghost" type="button" onClick={resetAwal}>Batal</button>
              <button className="btn btn-primary" type="button" onClick={ambilNomor} disabled={busy}>
                {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-check"></i> Ambil Nomor</>}
              </button>
            </div>
          </div>
        )}

        {mode === 'antrian' && layar === 'sukses' && (
          <div className="kiosk-card kiosk-center">
            <div className="muted">Nomor Antrian Anda</div>
            <div className="kiosk-nomor">{nomor?.nomor || nomor?.NOMOR || '-'}</div>
            <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{nama}</div>
            <p className="muted">Silakan tunggu hingga nomor dipanggil.</p>
            <button className="btn btn-primary kiosk-big-btn" type="button" onClick={resetAwal}>Selesai</button>
          </div>
        )}

        {mode === 'surat' && layar === 'awal' && (
          <div className="kiosk-card">
            <div className="kiosk-hero-icon"><i className="fas fa-file-lines"></i></div>
            <h1>Layanan Surat Mandiri</h1>
            <p className="muted">Masukkan NIK Anda untuk mulai.</p>
            <div className="form-field" style={{ maxWidth: 420, margin: '0 auto' }}>
              <label>NIK</label>
              <input value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, '').slice(0, 16))} inputMode="numeric" placeholder="16 digit" style={{ textAlign: 'center', fontSize: '1.2rem' }} />
            </div>
            <button className="btn btn-primary kiosk-big-btn" type="button" onClick={cariNik} disabled={busy}>
              {busy ? <><i className="fas fa-spinner fa-spin"></i> Mencari…</> : <><i className="fas fa-search"></i> Lanjut</>}
            </button>
          </div>
        )}

        {mode === 'surat' && layar === 'template' && (
          <div className="kiosk-card" style={{ maxWidth: 1000 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: 0 }}>{warga?.NAMA || warga?.nama}</h2>
                <div className="muted" style={{ fontSize: '0.82rem' }}>NIK {warga?.NIK || warga?.nik} · {warga?.ALAMAT || warga?.alamat || ''}</div>
              </div>
              <button className="btn btn-ghost" type="button" onClick={resetAwal}>Ganti Warga</button>
            </div>

            <div className="sub-tabs" style={{ margin: '14px 0' }}>
              <button type="button" className={`sub-tab ${!kategori ? 'active' : ''}`} onClick={() => setKategori('')}>Semua</button>
              {Object.entries(KATEGORI).map(([k, v]) => (
                <button key={k} type="button" className={`sub-tab ${kategori === k ? 'active' : ''}`} onClick={() => setKategori(k)}>{k} · {v}</button>
              ))}
            </div>

            <div className="publik-grid">
              {listTemplate.map((t) => (
                <button className="publik-card" key={t.kode} type="button" onClick={() => pilihTemplate(t)} disabled={busy}>
                  <i className="fas fa-file-alt"></i>
                  <span>{t.nama}<br /><small className="muted">{t.kode}</small></span>
                </button>
              ))}
              {!listTemplate.length && <p className="muted">Tidak ada jenis surat pada kategori ini.</p>}
            </div>
          </div>
        )}

        {mode === 'surat' && layar === 'form' && detail && (
          <div className="kiosk-card" style={{ maxWidth: 900 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
              <h2 style={{ margin: 0 }}>{detail.nama}</h2>
              <button className="btn btn-ghost" type="button" onClick={() => setLayar('template')}>
                <i className="fas fa-arrow-left"></i> Kembali
              </button>
            </div>
            <div className="form-grid" style={{ marginTop: 12 }}>
              {fields.map((f) => (
                <div className={`form-field ${f.type === 'warga-autocomplete' ? 'full' : ''}`} key={f.key}>
                  <label>
                    {f.label || f.key}
                    {f.required && <span style={{ color: 'var(--danger)' }}> *</span>}
                  </label>
                  <input
                    type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                    value={form[f.key] ?? ''}
                    placeholder={f.placeholder || ''}
                    readOnly={f.type === 'warga-autocomplete'}
                    onChange={(e) => setForm((x) => ({ ...x, [f.key]: e.target.value }))}
                  />
                </div>
              ))}
            </div>
            <button className="btn btn-primary kiosk-big-btn" type="button" onClick={kirimSurat} disabled={busy}>
              {busy ? <><i className="fas fa-spinner fa-spin"></i> Membuat surat…</> : <><i className="fas fa-file-pdf"></i> Buat Surat</>}
            </button>
          </div>
        )}

        {mode === 'surat' && layar === 'hasil' && (
          <div className="kiosk-card kiosk-center">
            <div className="kiosk-hero-icon" style={{ background: 'var(--success-bg)', color: 'var(--success)' }}>
              <i className="fas fa-check-circle"></i>
            </div>
            <h1>Surat Selesai</h1>
            <div className="kv" style={{ maxWidth: 420, margin: '0 auto', textAlign: 'left' }}>
              <span>Nomor</span><strong>{hasil?.nomor_surat || '-'}</strong>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
              {hasil?.pdf_url && (
                <a className="btn btn-primary" href={hasil.pdf_url} target="_blank" rel="noreferrer">
                  <i className="fas fa-file-pdf"></i> Buka PDF
                </a>
              )}
              <button className="btn btn-ghost" type="button" onClick={resetAwal}>Selesai</button>
            </div>
          </div>
        )}
      </main>

      <footer className="kiosk-foot muted">
        Sentuh layar untuk memulai · halaman kembali otomatis setelah 90 detik · SIKAP-PRO
      </footer>
    </div>
  )
}
