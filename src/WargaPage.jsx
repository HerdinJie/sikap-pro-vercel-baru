import { useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import FormModal from './FormModal.jsx'
import { confirmDialog, toastError, toastSuccess, useModalEsc } from './ui.jsx'

const SESSION_KEY = 'sikap_warga_session_v1'
const IDLE_MS = 30 * 60 * 1000
const IDLE_WARNING_MS = 2 * 60 * 1000

const MENU = [
  { id: 'profil', label: 'Profil Saya', icon: 'fa-id-card' },
  { id: 'keluarga', label: 'Data Keluarga', icon: 'fa-house' },
  { id: 'surat', label: 'Riwayat Surat', icon: 'fa-file-lines' },
  { id: 'bansos', label: 'Bantuan Sosial', icon: 'fa-hand-holding-heart' },
  { id: 'pengaduan', label: 'Pengaduan', icon: 'fa-comment-dots' },
  { id: 'pengumuman', label: 'Pengumuman', icon: 'fa-bullhorn' },
  { id: 'agenda', label: 'Agenda', icon: 'fa-calendar-days' },
  { id: 'kontak', label: 'Kontak Kampung', icon: 'fa-address-book' },
  { id: 'antri', label: 'Antri Surat', icon: 'fa-ticket' },
]

const MODULE_OF = {
  profil: 'profile',
  keluarga: 'keluarga',
  surat: 'surat',
  bansos: 'bansos',
  pengaduan: 'pengaduan',
  pengumuman: 'pengumuman',
  agenda: 'agenda',
  kontak: 'kontak',
  antri: 'antrianSaya',
}

function normalize(result) {
  if (Array.isArray(result)) return { rows: result, meta: null }
  if (result && typeof result === 'object') {
    if (Array.isArray(result.data)) return { rows: result.data, meta: result }
    return { rows: [], meta: result }
  }
  return { rows: [], meta: null }
}

const fmt = (v) => (v === null || v === undefined || v === '' ? '—' : String(v))

function Tabel({ rows }) {
  const cols = Object.keys(rows[0] || {}).slice(0, 5)
  return (
    <div className="table-wrapper" style={{ margin: 0 }}>
      <table className="data-table">
        <thead><tr>{cols.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr></thead>
        <tbody>
          {rows.slice(0, 100).map((r, i) => (
            <tr key={i}>{cols.map((c) => <td key={c}>{fmt(r[c])}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Hasil({ result }) {
  const n = normalize(result)
  if (n.rows.length) return <Tabel rows={n.rows} />
  if (n.meta) {
    const rows = Object.entries(n.meta).filter(
      ([k, v]) => !['success', 'message', 'error'].includes(k) && v !== null && v !== undefined && typeof v !== 'object',
    )
    if (rows.length) {
      return (
        <div className="card">
          {rows.map(([k, v]) => (
            <div className="kv" key={k}><span>{k.replace(/_/g, ' ')}</span><strong>{fmt(v)}</strong></div>
          ))}
        </div>
      )
    }
  }
  return <div className="empty-state"><i className="fas fa-inbox"></i><span className="state-title">Belum ada data.</span></div>
}

function IdleWargaWarning({ sisa, onLanjutkan, onKeluar }) {
  useModalEsc(onLanjutkan)
  const menit = Math.floor(sisa / 60)
  const detik = sisa % 60
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onLanjutkan()}>
      <div className="modal-dialog" role="alertdialog" aria-modal="true" aria-labelledby="idleWargaJudul" aria-describedby="idleWargaPesan" style={{ maxWidth: 440 }}>
        <div className="modal-header" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="help-modal-icon" style={{ background: 'rgba(201,162,39,0.16)', color: 'var(--accent)' }}>
            <i className="fas fa-hourglass-half"></i>
          </div>
          <h3 id="idleWargaJudul" style={{ margin: 0, flex: 1 }}>Sesi akan berakhir</h3>
          <button type="button" className="modal-close" onClick={onLanjutkan} aria-label="Lanjutkan sesi">&times;</button>
        </div>
        <div className="modal-body" id="idleWargaPesan" style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
          Demi keamanan data Anda, sesi portal warga akan berakhir otomatis dalam{' '}
          <strong style={{ color: 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>
            {menit}:{String(detik).padStart(2, '0')}
          </strong>{' '}
          (menit:detik). Klik <strong>Lanjutkan sesi</strong> untuk tetap menggunakan layanan.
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

export default function WargaPage({ onMasuk }) {
  const [sesi, setSesi] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    } catch (_e) {
      return null
    }
  })
  const [boot, setBoot] = useState(true)
  const [authTab, setAuthTab] = useState('masuk')
  const [nik, setNik] = useState('')
  const [tgl, setTgl] = useState('')
  const [hp, setHp] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [view, setView] = useState('')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(false)
  const [pengForm, setPengForm] = useState({ subjek: '', jenis: 'Infrastruktur', isi: '' })
  const [antriForm, setAntriForm] = useState({ kode_surat: '', tanggal: '', catatan: '' })
  const lastAktivitas = useRef(Date.now())
  const [idleSisa, setIdleSisa] = useState(0)
  const idleLanjutRef = useRef(null)
  const [chat, setChat] = useState([])
  const [chatInput, setChatInput] = useState('')
  const [chatBusy, setChatBusy] = useState(false)
  const [editRow, setEditRow] = useState(null)
  const [editBusy, setEditBusy] = useState(false)

  function simpanSesi(s) {
    setSesi(s)
    try {
      if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s))
      else localStorage.removeItem(SESSION_KEY)
    } catch (_e) {}
  }

  function keluarLokal() {
    setSesi(null)
    try { localStorage.removeItem(SESSION_KEY) } catch (_e) {}
    setView('')
    setData({})
  }

  useEffect(() => {
    let cancelled = false
    async function cek() {
      const token = sesi?.token
      if (!token) { setBoot(false); return }
      try {
        const res = await api.wargaVerify(token)
        const r = res.result || {}
        if (!cancelled && r.success !== false && r.valid !== false) {
          setSesi((s) => (s ? { ...s, nama: s.nama || r.NAMA || r.nama || r.data?.NAMA || '' } : s))
        } else if (!cancelled) {
          keluarLokal()
        }
      } catch (_e) {
        if (!cancelled) keluarLokal()
      } finally {
        if (!cancelled) setBoot(false)
      }
    }
    cek()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Auto-logout idle 30 menit, dengan peringatan 2 menit + tombol "Lanjutkan sesi".
  useEffect(() => {
    if (!sesi) { setIdleSisa(0); idleLanjutRef.current = null; return undefined }
    lastAktivitas.current = Date.now()
    let deadline = 0
    let peringatan = false
    const tandai = () => { if (!peringatan) lastAktivitas.current = Date.now() }
    const ev = ['mousemove', 'keydown', 'click', 'touchstart', 'scroll']
    ev.forEach((x) => document.addEventListener(x, tandai, { passive: true }))
    idleLanjutRef.current = () => {
      peringatan = false
      deadline = 0
      lastAktivitas.current = Date.now()
      setIdleSisa(0)
    }
    const timer = setInterval(() => {
      if (!peringatan) {
        deadline = lastAktivitas.current + IDLE_MS
        if (deadline - Date.now() <= IDLE_WARNING_MS) peringatan = true
        else { setIdleSisa(0); return }
      }
      const sisa = Math.ceil((deadline - Date.now()) / 1000)
      if (sisa <= 0) {
        keluarLokal()
        setIdleSisa(0)
        idleLanjutRef.current = null
        toastError('Sesi berakhir karena tidak ada aktivitas 30 menit. Silakan masuk kembali.')
        return
      }
      setIdleSisa(sisa)
    }, 1000)
    return () => {
      ev.forEach((x) => document.removeEventListener(x, tandai))
      clearInterval(timer)
      idleLanjutRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sesi?.token])

  async function masuk() {
    if (!nik.trim() || !tgl) { setError('NIK dan tanggal lahir wajib diisi.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      const res = authTab === 'daftar'
        ? await api.wargaRegister({ nik: nik.trim(), tanggal_lahir: tgl, no_hp: hp.trim() })
        : await api.wargaLogin({ nik: nik.trim(), tanggal_lahir: tgl })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal masuk.')
      const token = r.token || r.TOKEN
      if (!token) throw new Error(r.message || 'Respons tidak memuat token warga.')
      simpanSesi({ token, nama: r.nama || r.NAMA || r.warga?.NAMA || r.data?.NAMA || '' })
      setNotice(authTab === 'daftar' ? 'Pendaftaran berhasil.' : 'Berhasil masuk.')
      setNik(''); setTgl(''); setHp('')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function keluar() {
    if (sesi?.token) { try { await api.wargaLogout(sesi.token) } catch (_e) {} }
    keluarLokal()
  }

  async function buka(id) {
    setView(id)
    setError('')
    if (id !== 'antri' && data[id]) return
    setLoading(true)
    try {
      const mod = MODULE_OF[id]
      const res = await api.wargaRead(mod, sesi.token)
      const next = { ...data, [id]: res.result }
      if (id === 'antri') {
        const j = await api.wargaRead('jenisSurat', sesi.token)
        next.jenisSurat = j.result
      }
      setData(next)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  async function muatUlang(id) {
    const next = { ...data }
    delete next[id]
    setData(next)
    await buka(id)
  }

  async function kirimPengaduan() {
    if (!pengForm.subjek.trim() || !pengForm.isi.trim()) { setError('Subjek dan isi pengaduan wajib diisi.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      const res = await api.wargaWrite('submitPengaduan', sesi.token, { ...pengForm })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengirim pengaduan.')
      setNotice(r.message || 'Pengaduan terkirim.')
      setPengForm({ subjek: '', jenis: 'Infrastruktur', isi: '' })
      await muatUlang('pengaduan')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function ambilAntrian() {
    if (!antriForm.kode_surat || !antriForm.tanggal) { setError('Jenis surat dan tanggal wajib diisi.'); return }
    setBusy(true); setError(''); setNotice('')
    try {
      const res = await api.wargaWrite('ambilAntrian', sesi.token, { ...antriForm })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengambil antrian.')
      setNotice(r.message || 'Antrian berhasil diambil.')
      setAntriForm({ kode_surat: '', tanggal: '', catatan: '' })
      await muatUlang('antri')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function simpanEditAntrian(values) {
    if (!editRow) return
    setEditBusy(true)
    setError('')
    try {
      const res = await api.wargaWrite('editAntrian', sesi.token, { ...values }, { id: editRow.ID })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengubah antrian')
      setNotice(r.message || 'Antrian diperbarui.')
      setEditRow(null)
      await muatUlang('antri')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setEditBusy(false)
    }
  }

  async function batalAntrian(id) {
    if (!(await confirmDialog({ title: 'Batalkan Antrian', message: 'Batalkan antrian ini?', type: 'warning', confirmText: 'Ya, Batalkan' }))) return
    setBusy(true); setError('')
    try {
      const res = await api.wargaWrite('batalkanAntrian', sesi.token, {}, { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal membatalkan.')
      setNotice(r.message || 'Antrian dibatalkan.')
      await muatUlang('antri')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function kirimChat() {
    const q = chatInput.trim()
    if (!q || chatBusy) return
    setChat((c) => [...c, { from: 'user', text: q }])
    setChatInput('')
    setChatBusy(true)
    try {
      const res = await api.wargaRead('chatbot', sesi.token, { question: q })
      const r = res.result || {}
      const answer = r.answer || r.message || '(tidak ada jawaban)'
      setChat((c) => [...c, { from: 'ai', text: String(answer) }])
    } catch (e) {
      setChat((c) => [...c, { from: 'ai', text: 'Gagal: ' + (e.message || e) }])
    } finally {
      setChatBusy(false)
    }
  }

  const judul = MENU.find((m) => m.id === view)?.label || ''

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
            <strong>Portal Warga</strong>
            <div className="muted" style={{ fontSize: '0.75rem' }}>SIKAP-PRO</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {sesi ? (
            <button className="btn btn-ghost" type="button" onClick={keluar}><i className="fas fa-sign-out-alt"></i> Keluar</button>
          ) : (
            <button className="btn btn-ghost" type="button" onClick={onMasuk}><i className="fas fa-user-shield"></i> Petugas</button>
          )}
        </div>
      </header>

      <main className="publik-main">
        {boot ? (
          <div className="skeleton skeleton-card"></div>
        ) : !sesi ? (
          <div className="card" style={{ maxWidth: 430, margin: '40px auto' }}>
            <h2 style={{ textAlign: 'center' }}>Portal Warga</h2>
            <p className="muted" style={{ textAlign: 'center', fontSize: '0.85rem' }}>
              Masuk dengan NIK dan tanggal lahir Anda.
            </p>
            <div className="sub-tabs" style={{ justifyContent: 'center' }}>
              <button type="button" className={`sub-tab ${authTab === 'masuk' ? 'active' : ''}`} onClick={() => { setAuthTab('masuk'); setError('') }}>Masuk</button>
              <button type="button" className={`sub-tab ${authTab === 'daftar' ? 'active' : ''}`} onClick={() => { setAuthTab('daftar'); setError('') }}>Daftar</button>
            </div>
            {error && <div className="alert-box err">{error}</div>}
            {notice && <div className="alert-box info">{notice}</div>}
            <div className="form-field">
              <label>NIK (16 digit)</label>
              <input value={nik} onChange={(e) => setNik(e.target.value.replace(/\D/g, '').slice(0, 16))} inputMode="numeric" placeholder="6403xxxxxxxxxxxx" />
            </div>
            <div className="form-field">
              <label>Tanggal Lahir</label>
              <input type="date" value={tgl} onChange={(e) => setTgl(e.target.value)} />
            </div>
            {authTab === 'daftar' && (
              <div className="form-field">
                <label>No. HP (opsional)</label>
                <input value={hp} onChange={(e) => setHp(e.target.value)} placeholder="08xxxxxxxxxx" />
              </div>
            )}
            <button className="btn btn-primary" type="button" style={{ width: '100%', marginTop: 12 }} onClick={masuk} disabled={busy}>
              {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-right-to-bracket"></i> {authTab === 'daftar' ? 'Daftar' : 'Masuk'}</>}
            </button>
          </div>
        ) : !view ? (
          <>
            <div className="publik-hero" style={{ padding: '24px 22px' }}>
              <h1 style={{ fontSize: '1.5rem' }}>Selamat datang{sesi.nama ? `, ${sesi.nama}` : ''}</h1>
              <p>Pilih layanan yang Anda butuhkan.</p>
            </div>
            {notice && <div className="alert-box info">{notice}</div>}
            <div className="publik-grid">
              {MENU.map((m) => (
                <button className="publik-card" key={m.id} type="button" onClick={() => buka(m.id)}>
                  <i className={`fas ${m.icon}`}></i>
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            <div className="card warga-chat">
              <h3><i className="fas fa-robot"></i> Asisten Data Kampung</h3>
              <div className="warga-chat-body">
                {!chat.length && <p className="muted" style={{ fontSize: '0.82rem' }}>Tanya data kampung: jumlah penduduk, stunting, saldo kas, dan lainnya.</p>}
                {chat.map((m, i) => (
                  <div key={i} className={`chat-bubble ${m.from}`}>{m.text}</div>
                ))}
                {chatBusy && <div className="chat-bubble ai"><i className="fas fa-spinner fa-spin"></i></div>}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && kirimChat()}
                  placeholder="Tulis pertanyaan…"
                />
                <button className="btn btn-primary" type="button" aria-label="Kirim pesan" title="Kirim pesan" onClick={kirimChat} disabled={chatBusy || !chatInput.trim()}>
                  <i className="fas fa-paper-plane"></i>
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 'var(--s-md)' }}>
              <button className="btn btn-ghost" type="button" onClick={() => { setView(''); setError(''); setNotice('') }}>
                <i className="fas fa-arrow-left"></i> Kembali
              </button>
              <h2 style={{ margin: 0 }}>{judul}</h2>
              <button className="btn btn-ghost" type="button" style={{ marginLeft: 'auto' }} onClick={() => muatUlang(view)} disabled={loading}>
                <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i> Muat ulang
              </button>
            </div>

            {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
            {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

            {view === 'pengaduan' && (
              <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
                <h3><i className="fas fa-plus"></i> Buat Pengaduan</h3>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Subjek</label>
                    <input value={pengForm.subjek} onChange={(e) => setPengForm((f) => ({ ...f, subjek: e.target.value }))} />
                  </div>
                  <div className="form-field">
                    <label>Jenis</label>
                    <select value={pengForm.jenis} onChange={(e) => setPengForm((f) => ({ ...f, jenis: e.target.value }))}>
                      {['Infrastruktur', 'Kependudukan', 'Sosial', 'Ekonomi', 'Lingkungan', 'Lainnya'].map((j) => <option key={j}>{j}</option>)}
                    </select>
                  </div>
                  <div className="form-field full">
                    <label>Isi Pengaduan</label>
                    <textarea rows={4} value={pengForm.isi} onChange={(e) => setPengForm((f) => ({ ...f, isi: e.target.value }))} />
                  </div>
                </div>
                <button className="btn btn-primary" type="button" onClick={kirimPengaduan} disabled={busy} style={{ marginTop: 10 }}>
                  {busy ? <><i className="fas fa-spinner fa-spin"></i> Mengirim…</> : <><i className="fas fa-paper-plane"></i> Kirim Pengaduan</>}
                </button>
              </div>
            )}

            {view === 'antri' && (
              <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
                <h3><i className="fas fa-ticket"></i> Ambil Antrian Surat</h3>
                <div className="form-grid">
                  <div className="form-field">
                    <label>Jenis Surat</label>
                    <select value={antriForm.kode_surat} onChange={(e) => setAntriForm((f) => ({ ...f, kode_surat: e.target.value }))}>
                      <option value="">Pilih jenis surat…</option>
                      {normalize(data.jenisSurat).rows.map((j, i) => (
                        <option key={i} value={j.kode || j.KODE_SURAT || j.id}>{j.nama || j.NAMA_SURAT || j.kode || j.KODE_SURAT}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Tanggal Kedatangan</label>
                    <input type="date" value={antriForm.tanggal} onChange={(e) => setAntriForm((f) => ({ ...f, tanggal: e.target.value }))} />
                  </div>
                  <div className="form-field full">
                    <label>Catatan</label>
                    <input value={antriForm.catatan} onChange={(e) => setAntriForm((f) => ({ ...f, catatan: e.target.value }))} />
                  </div>
                </div>
                <button className="btn btn-primary" type="button" onClick={ambilAntrian} disabled={busy} style={{ marginTop: 10 }}>
                  {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-check"></i> Ambil Antrian</>}
                </button>
              </div>
            )}

            {loading ? (
              <div className="skeleton skeleton-card"></div>
            ) : view === 'antri' ? (
              <>
                {normalize(data.antri).rows.length > 0 && (
                  <div className="table-wrapper" style={{ marginBottom: 10 }}>
                    <table className="data-table">
                      <thead><tr><th>No</th><th>Surat</th><th>Tanggal</th><th>Status</th><th>Aksi</th></tr></thead>
                      <tbody>
                        {normalize(data.antri).rows.map((r, i) => (
                          <tr key={r.ID || i}>
                            <td>{r.NOMOR_URUT ?? '—'}</td>
                            <td>{r.NAMA_SURAT || r.KODE_SURAT || '—'}</td>
                            <td>{String(r.TANGGAL_KEDATANGAN || '').slice(0, 10)}</td>
                            <td><span className="badge-soft">{r.STATUS || '—'}</span></td>
                            <td className="row-actions">
                              {String(r.STATUS || '') === 'Menunggu' && (
                                <>
                                  <button className="btn btn-ghost btn-icon-only" type="button" title="Edit" onClick={() => setEditRow(r)}>
                                    <i className="fas fa-edit"></i>
                                  </button>
                                  <button className="btn btn-ghost btn-icon-only" type="button" title="Batalkan" onClick={() => batalAntrian(r.ID)}>
                                    <i className="fas fa-times" style={{ color: 'var(--danger)' }}></i>
                                  </button>
                                </>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <Hasil result={data.antri} />
              </>
            ) : (
              <Hasil result={data[view]} />
            )}
          </>
        )}
      </main>

      {editRow && (
        <FormModal
          title="Edit Antrian Surat"
          busy={editBusy}
          submitLabel="Simpan Perubahan"
          fields={[
            { key: 'tanggal', label: 'Tanggal Kedatangan', type: 'date' },
            { key: 'kode_surat', label: 'Jenis Surat', type: 'select', options: normalize(data.jenisSurat).rows.map((j) => ({ value: j.kode || j.KODE_SURAT || j.id, label: j.nama || j.NAMA_SURAT || j.kode || j.KODE_SURAT })) },
            { key: 'catatan', label: 'Catatan', full: true },
          ]}
          initial={{ tanggal: String(editRow.TANGGAL_KEDATANGAN || '').slice(0, 10), kode_surat: editRow.KODE_SURAT || '', catatan: editRow.CATATAN || '' }}
          onSubmit={simpanEditAntrian}
          onClose={() => setEditRow(null)}
        />
      )}

      {idleSisa > 0 && (
        <IdleWargaWarning
          sisa={idleSisa}
          onLanjutkan={() => { idleLanjutRef.current?.(); toastSuccess('Sesi diperpanjang.') }}
          onKeluar={keluarLokal}
        />
      )}

      <footer className="publik-footer muted">SIKAP-PRO · Portal Warga</footer>
    </div>
  )
}
