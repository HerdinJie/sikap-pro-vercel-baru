import { useEffect, useRef } from 'react'
import { muatQRCode } from './qr.js'
import { useModalEsc } from './ui.jsx'

export default function QrModal({ title, url, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const ref = useRef(null)

  useEffect(() => {
    let cancelled = false
    muatQRCode()
      .then((QRCode) => {
        if (cancelled || !ref.current) return
        ref.current.innerHTML = ''
        // eslint-disable-next-line no-new
        new QRCode(ref.current, {
          text: url,
          width: 240,
          height: 240,
          colorDark: '#1E3A5F',
          colorLight: '#FFFFFF',
          correctLevel: QRCode.CorrectLevel.H,
        })
      })
      .catch(() => {
        if (!cancelled && ref.current) ref.current.innerHTML = '<p class="err">QR gagal dimuat (butuh koneksi).</p>'
      })
    return () => { cancelled = true }
  }, [url])

  function cetak() {
    const canvas = ref.current?.querySelector('canvas')
    if (!canvas) return
    const w = window.open('', '_blank', 'width=420,height=520')
    if (!w) return
    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    w.document.write(
      `<html><head><title>QR</title></head><body style="margin:0">` +
      `<div style="text-align:center;font-family:sans-serif;padding:24px">` +
      `<img src="${canvas.toDataURL()}" alt="QR Code" style="width:260px;height:260px" />` +
      `<div style="font-size:11px;word-break:break-all;margin-top:10px">${esc(url)}</div>` +
      `</div></body></html>`,
    )
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 350)
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h3><i className="fas fa-qrcode"></i> {title || 'QR'}</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body" style={{ textAlign: 'center' }}>
          <div ref={ref} style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}></div>
          <div className="muted" style={{ fontSize: '0.72rem', wordBreak: 'break-all' }}>{url}</div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={cetak}><i className="fas fa-print"></i> Cetak QR</button>
        </div>
      </div>
    </div>
  )
}
