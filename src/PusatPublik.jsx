import { useEffect, useRef, useState } from 'react'

const ITEMS = [
  { hash: '#/warga', label: 'Portal Warga', icon: 'fa-users', desc: 'Warga masuk dengan NIK untuk melihat keluarga, surat, bansos, pengumuman, dan mengambil antrian surat.' },
  { hash: '#/publik', label: 'Jelajahi Kampung', icon: 'fa-globe', desc: 'Halaman transparansi publik: APBKam, produk hukum, PPID, UMKM, harga, lumbung, pembangunan, dan potensi.' },
  { hash: '#/kiosk', label: 'Anjungan Mandiri (KiosK)', icon: 'fa-desktop', desc: 'Anjungan tanpa login: ambil nomor antrian atau buat surat mandiri dari layar sentuh.' },
  { hash: '#/display', label: 'Display Antrian TV', icon: 'fa-tv', desc: 'Layar TV ruang tunggu: nomor dipanggil, daftar berikutnya, dan suara panggilan.' },
  { hash: '#/tv', label: 'Dashboard TV', icon: 'fa-chart-pie', desc: 'Command center untuk TV kantor: antrian, surat hari ini, saldo kas, pembangunan, dan kependudukan.' },
  { hash: '', label: 'Verifikasi & Laporan', icon: 'fa-qrcode', desc: 'Halaman verifikasi surat/aset memakai token QR, dan laporan publik memakai link bertoken.', butuhToken: true },
]

function loadQrLib() {
  if (window.QRCode) return Promise.resolve(window.QRCode)
  if (window._qrPromise) return window._qrPromise
  window._qrPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'
    s.onload = () => resolve(window.QRCode)
    s.onerror = () => {
      window._qrPromise = null
      reject(new Error('Gagal memuat library QR.'))
    }
    document.head.appendChild(s)
  })
  return window._qrPromise
}

export default function PusatPublik() {
  const [qrItem, setQrItem] = useState(null)
  const [copyMsg, setCopyMsg] = useState('')
  const qrRef = useRef(null)

  const baseUrl = () => window.location.origin + window.location.pathname
  const urlOf = (item) => (item.hash ? baseUrl() + item.hash : '')

  useEffect(() => {
    if (!qrItem || !qrRef.current) return
    let cancelled = false
    const target = qrRef.current
    target.innerHTML = ''
    loadQrLib()
      .then((QRCode) => {
        if (cancelled) return
        // eslint-disable-next-line no-new
        new QRCode(target, {
          text: urlOf(qrItem),
          width: 220,
          height: 220,
          colorDark: '#1E3A5F',
          colorLight: '#FFFFFF',
          correctLevel: QRCode.CorrectLevel.H,
        })
      })
      .catch(() => {
        if (!cancelled) target.innerHTML = '<p class="err">QR gagal dimuat.</p>'
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qrItem])

  function buka(item) {
    if (item.butuhToken) {
      setCopyMsg('')
      setQrItem({ ...item, tokenOnly: true })
      return
    }
    window.open(urlOf(item), '_blank', 'noopener')
  }

  async function salin(item) {
    if (!item.hash) return
    try {
      await navigator.clipboard.writeText(urlOf(item))
      setCopyMsg('Link disalin: ' + urlOf(item))
    } catch (_e) {
      setCopyMsg('Gagal menyalin. Link: ' + urlOf(item))
    }
  }

  function unduhQr() {
    const canvas = qrRef.current?.querySelector('canvas')
    if (!canvas) return
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'qr-' + (qrItem?.label || 'publik').replace(/\s+/g, '-').toLowerCase() + '.png'
    a.click()
  }

  return (
    <section className="animate-fade">
      <div className="page-header">
        <div>
          <div className="page-title">Link Publik</div>
          <div className="page-desc">Semua halaman publik dan anjungan dalam satu tempat.</div>
        </div>
      </div>

      {copyMsg && <div className="alert-box info"><i className="fas fa-circle-check"></i> {copyMsg}</div>}

      <div className="publik-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {ITEMS.map((item) => (
          <div className="card" key={item.label} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div className="tpl-card-icon"><i className={`fas ${item.icon}`}></i></div>
              <div>
                <div className="tpl-card-title">{item.label}</div>
                {item.butuhToken && <span className="badge-soft red">Butuh Token</span>}
              </div>
            </div>
            <p className="muted" style={{ fontSize: '0.8rem', lineHeight: 1.5, flex: 1 }}>{item.desc}</p>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" type="button" onClick={() => buka(item)} style={{ padding: '6px 12px', minHeight: 32, fontSize: '0.78rem' }}>
                <i className="fas fa-external-link-alt"></i> Buka
              </button>
              {item.hash && (
                <>
                  <button className="btn btn-ghost" type="button" onClick={() => salin(item)} style={{ padding: '6px 12px', minHeight: 32, fontSize: '0.78rem' }}>
                    <i className="fas fa-copy"></i> Copy
                  </button>
                  <button className="btn btn-ghost" type="button" onClick={() => setQrItem(item)} style={{ padding: '6px 12px', minHeight: 32, fontSize: '0.78rem' }}>
                    <i className="fas fa-qrcode"></i> QR
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {qrItem && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setQrItem(null)}>
          <div className="modal-dialog" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h3><i className="fas fa-qrcode"></i> {qrItem.label}</h3>
              <button type="button" className="modal-close" onClick={() => setQrItem(null)}>&times;</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              {qrItem.tokenOnly ? (
                <div style={{ textAlign: 'left' }}>
                  <div className="alert-box info">
                    Halaman verifikasi dan laporan publik membutuhkan token yang dibuat oleh petugas.
                  </div>
                  <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>
                    Untuk surat/aset: buka QR pada dokumen yang dicetak. Untuk laporan: Laporan → Laporan Bulanan → "Buat Link Publik".
                  </p>
                </div>
              ) : (
                <>
                  <div ref={qrRef} style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}></div>
                  <div className="muted" style={{ fontSize: '0.72rem', wordBreak: 'break-all' }}>{urlOf(qrItem)}</div>
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setQrItem(null)}>Tutup</button>
              {!qrItem.tokenOnly && (
                <button className="btn btn-primary" type="button" onClick={unduhQr}>
                  <i className="fas fa-download"></i> Unduh QR
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
