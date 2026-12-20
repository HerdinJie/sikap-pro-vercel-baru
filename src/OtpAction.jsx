import { useEffect, useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

export default function OtpAction({ title, aksi, contextId, onVerified, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [otpId, setOtpId] = useState('')
  const [kode, setKode] = useState('')
  const [fallback, setFallback] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function minta() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('mintaOtp', { aksi, contextId })
      const r = res.result || {}
      if (r.otpId) setOtpId(r.otpId)
      if (r.success === false) {
        setError(r.message || 'Gagal mengirim OTP.')
      } else {
        setNotice('Kode OTP 6 digit dikirim ke Telegram. Berlaku 5 menit.')
      }
      if (r.fallback_code) setFallback(String(r.fallback_code))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    minta()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function verifikasi() {
    if (!/^\d{6}$/.test(kode)) {
      setError('Kode OTP harus 6 digit.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const res = await api.moduleWrite('verifikasiOtp', { otpId, kode })
      const r = res.result || {}
      if (!r.valid) throw new Error(r.message || 'Kode OTP salah atau kedaluwarsa.')
      await onVerified(r.otpToken)
      onClose()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h3><i className="fas fa-shield-halved"></i> {title || 'Verifikasi OTP'}</h3>
          <button type="button" className="modal-close" onClick={onClose} disabled={busy}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="alert-box info">
            Aksi ini memerlukan verifikasi. Kode OTP dikirim ke Telegram pengelola.
          </div>
          {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
          {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}
          {fallback && (
            <div className="alert-box err" style={{ marginTop: 8 }}>
              Kanal OTP gagal. Kode darurat: <strong style={{ letterSpacing: 4 }}>{fallback}</strong>
            </div>
          )}
          <div className="form-field" style={{ marginTop: 10 }}>
            <label>Kode OTP (6 digit)</label>
            <input
              value={kode}
              onChange={(e) => setKode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              inputMode="numeric"
              placeholder="000000"
              style={{ textAlign: 'center', letterSpacing: 8, fontSize: '1.2rem', fontWeight: 800 }}
              onKeyDown={(e) => e.key === 'Enter' && verifikasi()}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={minta} disabled={busy}>
            <i className="fas fa-redo"></i> Kirim Ulang
          </button>
          <button className="btn btn-primary" type="button" onClick={verifikasi} disabled={busy || kode.length !== 6}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-check"></i> Verifikasi &amp; Lanjutkan</>}
          </button>
        </div>
      </div>
    </div>
  )
}
