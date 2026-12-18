import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend)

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
