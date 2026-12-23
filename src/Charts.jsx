import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'

ChartJS.register(ArcElement, BarElement, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend)

const PALET = ['#1E3A5F', '#C9A227', '#059669', '#0284C7', '#DC2626', '#7C3AED', '#D97706', '#0D9488', '#E11D48', '#64748B']

const isDark = () =>
  typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'

const warnaTeks = () => (isDark() ? '#94A3B8' : '#5A6478')
const warnaGrid = () => (isDark() ? 'rgba(148,163,184,0.15)' : 'rgba(122,132,153,0.12)')

const opsiDasar = () => ({
  responsive: true,
  maintainAspectRatio: false,
  color: warnaTeks(),
  plugins: {
    legend: { position: 'bottom', labels: { color: warnaTeks(), boxWidth: 12, padding: 10, font: { size: 11 } } },
    tooltip: { titleColor: warnaTeks(), bodyColor: warnaTeks() },
  },
})

export function DoughnutCard({ title, data, limit = 8 }) {
  const entries = Object.entries(data || {}).slice(0, limit)
  return (
    <div className="card chart-card">
      <h3>{title}</h3>
      {entries.length ? (
        <div style={{ height: 220 }}>
          <Doughnut
            data={{
              labels: entries.map(([k]) => k),
              datasets: [{ data: entries.map(([, v]) => Number(v) || 0), backgroundColor: PALET, borderWidth: 0 }],
            }}
            options={opsiDasar()}
          />
        </div>
      ) : (
        <p className="muted">Belum ada data.</p>
      )}
    </div>
  )
}

export function BarCard({ title, data, limit = 8, horizontal = false }) {
  const entries = Object.entries(data || {}).slice(0, limit)
  return (
    <div className="card chart-card">
      <h3>{title}</h3>
      {entries.length ? (
        <div style={{ height: 220 }}>
          <Bar
            data={{
              labels: entries.map(([k]) => k),
              datasets: [{ data: entries.map(([, v]) => Number(v) || 0), backgroundColor: '#1E3A5F', borderRadius: 6 }],
            }}
            options={{
              ...opsiDasar(),
              indexAxis: horizontal ? 'y' : 'x',
              plugins: { legend: { display: false } },
              scales: {
                x: { beginAtZero: true, ticks: { precision: 0, color: warnaTeks() }, grid: { color: warnaGrid() } },
                y: { beginAtZero: true, ticks: { precision: 0, color: warnaTeks() }, grid: { color: warnaGrid() } },
              },
            }}
          />
        </div>
      ) : (
        <p className="muted">Belum ada data.</p>
      )}
    </div>
  )
}

export function PiramidaChart({ piramida }) {
  const p = piramida || {}
  const labels = p.labels || []
  if (!labels.length) return null
  const male = (p.male || []).map((v) => -Math.abs(Number(v) || 0))
  const female = (p.female || []).map((v) => Number(v) || 0)
  const opsi = opsiDasar()
  return (
    <div className="card chart-card">
      <h3>Piramida Umur Penduduk</h3>
      <div style={{ height: 260 }}>
        <Bar
          data={{
            labels,
            datasets: [
              { label: 'Laki-laki', data: male, backgroundColor: '#1E3A5F', stack: 'u', borderRadius: 3 },
              { label: 'Perempuan', data: female, backgroundColor: '#C9A227', stack: 'u', borderRadius: 3 },
            ],
          }}
          options={{
            ...opsi,
            indexAxis: 'y',
            plugins: { ...opsi.plugins, tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${Math.abs(c.parsed.x)}` } } },
            scales: {
              x: { stacked: true, ticks: { color: warnaTeks(), callback: (v) => Math.abs(v) }, grid: { color: warnaGrid() } },
              y: { stacked: true, reverse: true, ticks: { color: warnaTeks(), font: { size: 10 } }, grid: { display: false } },
            },
          }}
        />
      </div>
    </div>
  )
}

const WARNA_TREN = { LAHIR: '#059669', MATI: '#DC2626', PINDAH_DATANG: '#0284C7', PINDAH_PERG1: '#C9A227', NIKAH: '#7C3AED', CERAI: '#D97706' }
const LABEL_TREN = { LAHIR: 'Kelahiran', MATI: 'Kematian', PINDAH_DATANG: 'Pindah Datang', PINDAH_PERG1: 'Pindah Pergi', NIKAH: 'Nikah', CERAI: 'Cerai' }

export function TrenChart({ tren, tahun }) {
  const t = tren || {}
  const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
  const keys = Object.keys(WARNA_TREN).filter((k) => Array.isArray(t[k]) && t[k].some((v) => Number(v) > 0))
  const judul = 'Tren Peristiwa 12 Bulan' + (tahun ? ' (' + tahun + ')' : '')
  if (!keys.length) {
    return (
      <div className="card chart-card">
        <h3>{judul}</h3>
        <p className="muted" style={{ margin: 0 }}>
          Belum ada peristiwa kependudukan (lahir, mati, pindah, nikah, cerai) yang tercatat tahun ini.
        </p>
      </div>
    )
  }
  return (
    <div className="card chart-card">
      <h3>{judul}</h3>
      <div style={{ height: 260 }}>
        <Line
          data={{
            labels: bulan,
            datasets: keys.map((k) => ({
              label: LABEL_TREN[k] || k,
              data: t[k],
              borderColor: WARNA_TREN[k],
              backgroundColor: WARNA_TREN[k] + '22',
              tension: 0.35,
              borderWidth: 2,
              pointRadius: 2,
            })),
          }}
          options={{
            ...opsiDasar(),
            interaction: { intersect: false, mode: 'index' },
            scales: {
              y: { beginAtZero: true, ticks: { color: warnaTeks(), precision: 0 }, grid: { color: warnaGrid() } },
              x: { ticks: { color: warnaTeks() }, grid: { display: false } },
            },
          }}
        />
      </div>
    </div>
  )
}

export function TopList({ title, data, limit = 5, color = '#1E3A5F' }) {
  const arr = (data || []).slice(0, limit)
  const max = Math.max(1, ...arr.map((x) => Number(x.value ?? x.nilai ?? 0)))
  return (
    <div className="card">
      <h3 style={{ fontSize: '0.9rem' }}>{title}</h3>
      {!arr.length && <p className="muted">Belum ada data.</p>}
      {arr.map((x, i) => {
        const val = Number(x.value ?? x.nilai ?? 0)
        const label = x.label ?? x.nama ?? '-'
        return (
          <div key={i} className="bar-row" style={{ gridTemplateColumns: '22px 1fr 100px 48px' }}>
            <span className="muted">{i + 1}</span>
            <span className="bar-label" title={String(label)}>{label}</span>
            <div className="bar-track"><div className="bar-fill" style={{ width: `${(val / max) * 100}%`, background: color }} /></div>
            <strong style={{ textAlign: 'right' }}>{val.toLocaleString('id-ID')}</strong>
          </div>
        )
      })}
    </div>
  )
}

export function BarGanda({ title, labels, series }) {
  if (!labels || !labels.length) return null
  const o = opsiDasar()
  return (
    <div className="card chart-card">
      <h3>{title}</h3>
      <div style={{ height: 260 }}>
        <Bar
          data={{
            labels,
            datasets: (series || []).map((x) => ({ label: x.label, data: x.data, backgroundColor: x.color || '#1E3A5F', borderRadius: 4 })),
          }}
          options={{
            ...o,
            scales: {
              x: { ticks: { color: warnaTeks() }, grid: { display: false } },
              y: { beginAtZero: true, ticks: { color: warnaTeks() }, grid: { color: warnaGrid() } },
            },
          }}
        />
      </div>
    </div>
  )
}
