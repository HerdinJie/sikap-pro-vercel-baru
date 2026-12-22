import { useEffect, useRef } from 'react'
import { muatQRCode } from './qr.js'
import { useModalEsc } from './ui.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')
const maskNik = (v) => {
  const s = String(v || '')
  return s.length > 10 ? s.slice(0, 8) + '****' + s.slice(12) : s
}

export default function KartuNasabah({ row, kampung, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const qrRef = useRef(null)

  useEffect(() => {
    let cancelled = false
    muatQRCode()
      .then((QRCode) => {
        if (cancelled || !qrRef.current) return
        qrRef.current.innerHTML = ''
        // eslint-disable-next-line no-new
        new QRCode(qrRef.current, {
          text: String(row.ID || ''),
          width: 96,
          height: 96,
          colorDark: '#1E3A5F',
          colorLight: '#FFFFFF',
          correctLevel: QRCode.CorrectLevel.M,
        })
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [row.ID])

  function cetak() {
    const canvas = qrRef.current?.querySelector('canvas')
    const qr = canvas ? canvas.toDataURL() : ''
    const w = window.open('', '_blank', 'width=560,height=460')
    if (!w) return
    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    w.document.write(`<html><head><title>Kartu Nasabah</title>
      <style>
        @page { size: auto; margin: 10mm; }
        body { font-family: Arial, sans-serif; margin: 0; }
        .kartu { width: 85.6mm; height: 54mm; border-radius: 3mm; color: #fff; padding: 4mm; box-sizing: border-box;
          background: linear-gradient(135deg,#1E3A5F 0%,#2A4A6F 100%); display: flex; gap: 3mm; position: relative; overflow: hidden; }
        .kartu::after { content: ''; position: absolute; right: -10mm; top: -10mm; width: 40mm; height: 40mm; border-radius: 50%; background: rgba(201,162,39,.18); }
        .kiri { flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; }
        .judul { font-size: 8pt; letter-spacing: .12em; opacity: .85; text-transform: uppercase; }
        .nama { font-size: 12pt; font-weight: 800; line-height: 1.15; margin-top: 1mm; }
        .kecil { font-size: 7.5pt; opacity: .85; }
        .saldo { font-size: 10pt; font-weight: 800; color: #E8C547; }
        .qr { width: 24mm; height: 24mm; background: #fff; border-radius: 2mm; padding: 1.5mm; align-self: center; }
        .qr img { width: 100%; height: 100%; }
        .kaki { position: absolute; bottom: 2.5mm; left: 4mm; right: 4mm; display: flex; justify-content: space-between; font-size: 6.5pt; opacity: .75; }
      </style></head><body>
      <div class="kartu">
        <div class="kiri">
          <div>
            <div class="judul">Kartu Nasabah Bank Sampah</div>
            <div class="nama">${esc(row.NAMA || '-')}</div>
            <div class="kecil">NIK: ${esc(maskNik(row.NIK))} · RT ${esc(row.RT || '-')}</div>
          </div>
          <div>
            <div class="kecil">Saldo tersimpan</div>
            <div class="saldo">${fmtRp(row.SALDO)}</div>
          </div>
        </div>
        <div class="qr">${qr ? `<img src="${qr}" alt="QR Code kartu nasabah" />` : ''}</div>
        <div class="kaki"><span>${esc(kampung || 'SIKAP-PRO')}</span><span>ID: ${esc(row.ID)}</span></div>
      </div>
      </body></html>`)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 350)
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 520 }}>
        <div className="modal-header">
          <h3><i className="fas fa-id-card"></i> Kartu Nasabah</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="kartu-preview">
            <div className="kartu-preview-head">
              <div>KARTU NASABAH BANK SAMPAH</div>
              <strong>{row.NAMA || '-'}</strong>
              <div className="muted" style={{ fontSize: '0.7rem' }}>NIK {maskNik(row.NIK)} · RT {row.RT || '-'}</div>
            </div>
            <div ref={qrRef} className="kartu-preview-qr"></div>
            <div className="kartu-preview-foot">
              <div>
                <div className="muted" style={{ fontSize: '0.65rem' }}>Saldo tersimpan</div>
                <strong style={{ color: 'var(--accent)' }}>{fmtRp(row.SALDO)}</strong>
              </div>
              <div className="muted" style={{ fontSize: '0.65rem', textAlign: 'right' }}>{kampung || 'SIKAP-PRO'}<br />ID {row.ID}</div>
            </div>
          </div>
          <p className="muted" style={{ fontSize: '0.75rem', marginTop: 10 }}>
            QR berisi ID nasabah. Cetak pada kertas tebal / masukkan ke holder plastik ukuran kartu ATM.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={cetak}><i className="fas fa-print"></i> Cetak Kartu</button>
        </div>
      </div>
    </div>
  )
}
