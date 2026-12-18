// Pemuat SheetJS sekali pakai untuk semua komponen ekspor.
export function muatXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX)
  if (window._xlsxPromise) return window._xlsxPromise
  window._xlsxPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'
    s.onload = () => resolve(window.XLSX)
    s.onerror = () => {
      window._xlsxPromise = null
      reject(new Error('Gagal memuat library Excel (butuh koneksi internet).'))
    }
    document.head.appendChild(s)
  })
  return window._xlsxPromise
}
