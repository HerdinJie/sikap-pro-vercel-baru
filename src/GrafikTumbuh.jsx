import { useEffect, useState } from 'react'
import { Chart as ChartJS, LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js'
import { Line } from 'react-chartjs-2'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend)

const opsi = (label) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => `${label}: ${c.parsed.y}` } } },
  scales: {
    x: { title: { display: true, text: 'Umur (bulan)' }, ticks: { font: { size: 10 } } },
    y: { beginAtZero: true, ticks: { font: { size: 10 } } },
  },
})

export default function GrafikTumbuh({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api
      .moduleRead('grafikTumbuh', { id: row.ID })
      .then((r) => !cancelled && setData(r.result))
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => { cancelled = true }
  }, [row.ID])

  const rows = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []
  const labels = rows.map((x) => x.umur_bulan ?? x.UMUR_BULAN ?? '')
  const bb = rows.map((x) => Number(x.bb ?? x.BB) || 0)
  const tb = rows.map((x) => Number(x.tb ?? x.TB) || 0)
  const zbb = rows.map((x) => x.z_bb_u ?? x.Z_BB_U ?? x.status_bb_u ?? x.STATUS_BB_U ?? '')
  const ztb = rows.map((x) => x.z_tb_u ?? x.Z_TB_U ?? x.status_tb_u ?? x.STATUS_TB_U ?? '')

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 860 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>Grafik Pertumbuhan</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{row.NAMA} · {row.NIK || ''}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {loading && <div className="skeleton skeleton-card"></div>}
          {error && <div className="alert-box err">{error}</div>}
          {!loading && !error && !rows.length && (
            <div className="empty-state"><i className="fas fa-chart-line"></i><span className="state-title">Belum ada data pengukuran.</span></div>
          )}
          {rows.length > 0 && (
            <>
              <div className="card" style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: '0.95rem' }}>Berat Badan (kg)</h3>
                <div style={{ height: 220 }}>
                  <Line
                    data={{ labels, datasets: [{ label: 'BB', data: bb, borderColor: '#1E3A5F', backgroundColor: 'rgba(30,58,95,0.15)', fill: true, tension: 0.3, pointRadius: 3 }] }}
                    options={opsi('Berat')}
                  />
                </div>
              </div>
              <div className="card" style={{ marginBottom: 12 }}>
                <h3 style={{ fontSize: '0.95rem' }}>Tinggi Badan (cm)</h3>
                <div style={{ height: 220 }}>
                  <Line
                    data={{ labels, datasets: [{ label: 'TB', data: tb, borderColor: '#C9A227', backgroundColor: 'rgba(201,162,39,0.15)', fill: true, tension: 0.3, pointRadius: 3 }] }}
                    options={opsi('Tinggi')}
                  />
                </div>
              </div>
              <div className="table-wrapper" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Umur (bln)</th><th>BB</th><th>TB</th><th>Status BB/U</th><th>Status TB/U</th></tr></thead>
                  <tbody>
                    {rows.slice(0, 60).map((x, i) => (
                      <tr key={i}><td>{labels[i]}</td><td>{bb[i]}</td><td>{tb[i]}</td><td>{zbb[i] || '—'}</td><td>{ztb[i] || '—'}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  )
}
