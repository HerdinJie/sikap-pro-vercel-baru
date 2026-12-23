import { lazy, Suspense } from 'react'

// Chart.js (181 kB) baru diunduh saat chart pertama benar-benar dirender,
// bukan saat aplikasi/login dimuat. Dipakai oleh App.jsx (Dashboard).
const Loading = () => <div className="skeleton skeleton-card" style={{ height: 180, marginBottom: 'var(--s-md)' }} />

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
