import { lazy, Suspense } from 'react'

// Chart.js (181 kB) baru diunduh saat chart pertama benar-benar dirender,
// bukan saat aplikasi/login dimuat. Dipakai oleh App.jsx (Dashboard).
// Struktur fallback dibuat sama dengan kartu chart asli (.chart-card punya
// min-height tetap) agar tidak ada pergeseran layout saat chunk selesai dimuat.
const Loading = () => (
  <div className="card chart-card">
    <div className="skeleton" style={{ height: 18, width: 160, marginBottom: 12 }} />
    <div className="skeleton" style={{ height: 220, borderRadius: 8 }} />
  </div>
)

const buat = (nama) => {
  const C = lazy(() => import('./Charts.jsx').then((m) => ({ default: m[nama] })))
  return function LazyChart(props) {
    return (
      <Suspense fallback={<Loading />}>
        <C {...props} />
      </Suspense>
    )
  }
}

export const BarCard = buat('BarCard')
export const DoughnutCard = buat('DoughnutCard')
export const PiramidaChart = buat('PiramidaChart')
export const TrenChart = buat('TrenChart')
export const TopList = buat('TopList')
export const BarGanda = buat('BarGanda')
