import { useState } from 'react'
import { api } from './api.js'

export default function IntegrasiPanel() {
  const [target, setTarget] = useState('')
  const [busy, setBusy] = useState('')
  const [hasil, setHasil] = useState([])

  async function uji(jenis) {
    if (jenis === 'wa' && !target.trim()) {
      setHasil([{ ok: false, teks: 'Isi nomor WhatsApp tujuan dulu (contoh 08xxxxxxxxxx).' }])
      return
    }
    setBusy(jenis)
    setHasil([])
    try {
      const res = jenis === 'telegram'
        ? await api.moduleWrite('tesTelegram', {})
        : await api.moduleWrite('tesWA', { target: target.trim() })
      const r = res.result || {}
      setHasil([{ ok: r.success !== false, teks: r.message || (r.success !== false ? 'Pesan uji terkirim.' : 'Gagal mengirim.') }])
    } catch (e) {
      setHasil([{ ok: false, teks: e.message || String(e) }])
    } finally {
      setBusy('')
    }
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fab fa-telegram" style={{ color: '#229ED9' }}></i> Uji Notifikasi Telegram</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>
          Mengirim pesan uji ke Bot Token & Chat ID yang tersimpan di SETTING/Script Properties. Pastikan keduanya sudah diisi.
        </p>
        <button className="btn btn-primary" type="button" onClick={() => uji('telegram')} disabled={!!busy}>
          {busy === 'telegram' ? <><i className="fas fa-spinner fa-spin"></i> Mengirim…</> : <><i className="fas fa-paper-plane"></i> Test Kirim Telegram</>}
        </button>
      </div>

      <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
        <h3><i className="fab fa-whatsapp" style={{ color: '#25D366' }}></i> Uji Notifikasi WhatsApp (Fonnte)</h3>
        <p className="muted" style={{ fontSize: '0.83rem' }}>
          Token Fonnte harus aktif. Nomor warga diambil dari data akun warga pada alur normal; untuk uji, masukkan nomor tujuan.
        </p>
        <div className="form-grid">
          <div className="form-field">
            <label>Nomor WA Tujuan</label>
            <input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="08xxxxxxxxxx" inputMode="tel" />
          </div>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => uji('wa')} disabled={!!busy} style={{ marginTop: 10 }}>
          {busy === 'wa' ? <><i className="fas fa-spinner fa-spin"></i> Mengirim…</> : <><i className="fab fa-whatsapp"></i> Test Kirim WA</>}
        </button>
      </div>

      {hasil.length > 0 && (
        <div className={`alert-box ${hasil[0].ok ? 'info' : 'err'}`}>
          <i className={`fas ${hasil[0].ok ? 'fa-circle-check' : 'fa-triangle-exclamation'}`}></i> {hasil[0].teks}
        </div>
      )}
    </div>
  )
}
