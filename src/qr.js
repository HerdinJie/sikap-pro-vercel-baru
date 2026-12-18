// Pemuat library QR (qrcodejs) sekali pakai.
export function muatQRCode() {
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
