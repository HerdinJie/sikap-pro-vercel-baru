import { useEffect, useState } from 'react'
import { api } from './api.js'
import { toastError, toastSuccess } from './ui.jsx'

const LABEL = { penduduk: 'Kependudukan', surat: 'Layanan Surat', keuangan: 'Keuangan', agenda: 'Agenda', pengaduan: 'Pengaduan', bansos: 'Bantuan Sosial', banksampah: 'Bank Sampah' }
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']

export default function LaporanOtomatisPanel() {
  const now = new Date()
  const [cfg, setCfg] = useState(null)
  const [seksi, setSeksi] = useState([])
  const [statusBulanan, setStatusBulanan] = useState(null)
  const [statusWA, setStatusWA] = useState(null)
  const [tahun, setTahun] = useState(String(now.getFullYear()))
  const [bulan, setBulan] = useState(String(now.getMonth() + 1))
  const [kirim, setKirim] = useState(false)
  const [nomorWA, setNomorWA] = useState('')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat() {
    setError('')
    try {
      const [c, sb, sw] = await Promise.allSettled([
        api.moduleRead('lapBulananConfig'),
        api.moduleRead('triggerLapBulanan'),
        api.moduleRead('triggerLapWA'),
      ])
      if (c.status === 'fulfilled') {
        const r = c.value.result || {}
        setCfg(r)
        setSeksi(Array.isArray(r.sections) ? r.sections : [])
      }
      if (sb.status === 'fulfilled') setStatusBulanan(sb.value.result || null)
      if (sw.status === 'fulfilled') {
        const r = sw.value.result || {}
        setStatusWA(r)
        if (r.nomor || r.target) setNomorWA(String(r.nomor || r.target))
      }
    } catch (e) {
      setError(e.message || String(e))
    }
  }

  useEffect(() => {
    muat()
  }, [])

  async function jalan(fn, payload, label) {
    setBusy(label)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite(fn, payload || {})
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal')
      return r
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
      return null
    } finally {
      setBusy('')
    }
  }

  async function simpanSeksi() {
    const r = await jalan('simpanSeksiLaporan', { sections: seksi }, 'seksi')
    if (r) { setNotice(r.message || 'Seksi laporan disimpan.'); toastSuccess('Seksi disimpan.') }
  }

  async function triggerBulanan() {
    const aktif = !!statusBulanan?.active
    const r = await jalan(aktif ? 'lepasTriggerLapBulanan' : 'pasangTriggerLapBulanan', {}, 'tb')
    if (r) { setNotice(r.message || (aktif ? 'Trigger dimatikan.' : 'Trigger dipasang.')); await muat() }
  }

  async function generate() {
    const r = await jalan('generateLaporanOtomatis', { tahun: Number(tahun), bulan: Number(bulan), kirim }, 'gen')
    if (r) {
      setNotice(r.message || 'Laporan dibuat.' + (r.url ? ` ${r.url}` : ''))
      if (r.url) window.open(r.url, '_blank')
      toastSuccess('Laporan bulanan dibuat.')
    }
  }

  async function triggerWA() {
    const aktif = !!statusWA?.active
    if (!aktif && !nomorWA.trim()) { toastError('Isi nomor WhatsApp tujuan dulu.'); return }
    const r = await jalan(aktif ? 'lepasTriggerLapWA' : 'pasangTriggerLapWA', aktif ? {} : { nomorWA: nomorWA.trim() }, 'tw')
    if (r) { setNotice(r.message || 'Status trigger WA diperbarui.'); await muat() }
  }

  async function tesWA() {
    if (!nomorWA.trim()) { toastError('Isi nomor WhatsApp tujuan dulu.'); return }
    const r = await jalan('tesLaporanWA', { nomor: nomorWA.trim() }, 'teswa')
    if (r) { setNotice(r.message || 'Pesan uji terkirim.'); toastSuccess('Pesan uji terkirim.') }
  }

  const tersedia = Array.isArray(cfg?.available) ? cfg.available : Object.keys(LABEL)

  return (
    <div>
      {error && <div className="alert-box err">{error}</div>}
      {notice && <div className="alert-box info">{notice}</div>}

      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fas fa-file-pdf"></i> Laporan Bulanan Otomatis</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>Pilih seksi yang disertakan, lalu buat laporan manual atau pasang trigger otomatis tanggal 1 tiap bulan.</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
          {tersedia.map((k) => (
            <label key={k} className="checkbox-field" style={{ marginTop: 0 }}>
              <input
                type="checkbox"
                checked={seksi.includes(k)}
                onChange={(e) => setSeksi((x) => (e.target.checked ? [...x, k] : x.filter((y) => y !== k)))}
              />
              <span>{LABEL[k] || k}</span>
            </label>
          ))}
        </div>
        <button className="btn btn-ghost" type="button" onClick={simpanSeksi} disabled={!!busy}>
          {busy === 'seksi' ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Seksi</>}
        </button>

        <div style={{ borderTop: '1px solid var(--border)', marginTop: 14, paddingTop: 12 }}>
          <div className="kv"><span>Trigger otomatis</span><strong style={{ color: statusBulanan?.active ? 'var(--success)' : 'var(--text-muted)' }}>{statusBulanan?.active ? 'AKTIF (tgl 1, 07:00)' : 'NONAKTIF'}</strong></div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <select value={tahun} onChange={(e) => setTahun(e.target.value)} style={{ width: 'auto' }}>
              {Array.from({ length: 5 }, (_, i) => now.getFullYear() - 2 + i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            <select value={bulan} onChange={(e) => setBulan(e.target.value)} style={{ width: 'auto' }}>
              {BULAN.map((b, i) => <option key={b} value={i + 1}>{b}</option>)}
            </select>
            <label className="checkbox-field" style={{ marginTop: 0 }}>
              <input type="checkbox" checked={kirim} onChange={(e) => setKirim(e.target.checked)} />
              <span>Kirim Telegram</span>
            </label>
            <button className="btn btn-primary" type="button" onClick={generate} disabled={!!busy}>
              {busy === 'gen' ? <><i className="fas fa-spinner fa-spin"></i> Membuat…</> : <><i className="fas fa-file-pdf"></i> Generate</>}
            </button>
            <button className="btn btn-ghost" type="button" onClick={triggerBulanan} disabled={!!busy}>
              <i className="fas fa-power-off"></i> {statusBulanan?.active ? 'Matikan Trigger' : 'Aktifkan Trigger'}
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        <h3><i className="fab fa-whatsapp" style={{ color: '#25D366' }}></i> Laporan WA Otomatis</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>Kirim ringkasan + PDF laporan bulanan ke WhatsApp (Fonnte) setiap tanggal 1 pagi.</p>
        <div className="form-grid">
          <div className="form-field">
            <label>Nomor WhatsApp Tujuan</label>
            <input value={nomorWA} onChange={(e) => setNomorWA(e.target.value)} placeholder="08xxxxxxxxxx" />
          </div>
        </div>
        <div className="kv"><span>Trigger WA</span><strong style={{ color: statusWA?.active ? 'var(--success)' : 'var(--text-muted)' }}>{statusWA?.active ? 'AKTIF' : 'NONAKTIF'}</strong></div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          <button className="btn btn-ghost" type="button" onClick={triggerWA} disabled={!!busy}>
            <i className="fas fa-power-off"></i> {statusWA?.active ? 'Matikan Trigger' : 'Aktifkan Trigger'}
          </button>
          <button className="btn btn-ghost" type="button" onClick={tesWA} disabled={!!busy}>
            {busy === 'teswa' ? <><i className="fas fa-spinner fa-spin"></i> Mengirim…</> : <><i className="fas fa-paper-plane"></i> Test Kirim</>}
          </button>
        </div>
      </div>
    </div>
  )
}
