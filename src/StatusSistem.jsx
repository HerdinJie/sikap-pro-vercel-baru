import { useEffect, useState } from 'react'
import { api } from './api.js'

const SUMBER = [
  ['Trigger Over Budget', 'triggerOverBudget', 'fas fa-triangle-exclamation'],
  ['Trigger Snapshot Aset', 'triggerSnapshotAset', 'fas fa-camera'],
  ['Trigger Laporan Bulanan', 'triggerLapBulanan', 'fas fa-file-pdf'],
  ['Trigger Laporan WA', 'triggerLapWA', 'fab fa-whatsapp'],
  ['Peringatan Harian', 'triggerPeringatan', 'fas fa-bell'],
  ['Status OCR (KTP/KK)', 'ocrStatus', 'fas fa-id-card'],
  ['Status Auto-Arsip', 'arsipStatus', 'fas fa-archive'],
]

function Nilai({ v }) {
  if (v === true) return <span className="badge-soft green">AKTIF</span>
  if (v === false) return <span className="badge-soft red">MATI</span>
  if (v === null || v === undefined || v === '') return <span className="muted">-</span>
  if (typeof v === 'object') {
    return (
      <div style={{ paddingLeft: 10, borderLeft: '2px solid var(--border)' }}>
        {Object.entries(v).slice(0, 8).map(([k, x]) => (
          <div className="kv" key={k}><span>{k.replace(/_/g, ' ')}</span><strong><Nilai v={x} /></strong></div>
        ))}
      </div>
    )
  }
  return <strong>{typeof v === 'number' ? v.toLocaleString('id-ID') : String(v).slice(0, 120)}</strong>
}

export default function StatusSistem() {
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const hasil = await Promise.allSettled(SUMBER.map(([, mod]) => api.moduleRead(mod)))
      const next = {}
      SUMBER.forEach(([label, mod], i) => {
        const h = hasil[i]
        next[mod] = h.status === 'fulfilled' ? h.value?.result : { success: false, message: h.reason?.message || 'Gagal memuat' }
      })
      setData(next)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  if (loading) return <div className="skeleton skeleton-card"></div>

  return (
    <div>
      <div className="filter-bar">
        <div className="muted" style={{ fontSize: '0.82rem', alignSelf: 'center' }}>Status trigger dan layanan sistem (baca-saja).</div>
        <div className="filter-actions">
          <button className="btn btn-ghost" type="button" onClick={muat}><i className="fas fa-sync-alt"></i> Muat Ulang</button>
        </div>
      </div>
      {error && <div className="alert-box err">{error}</div>}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {SUMBER.map(([label, mod, ikon]) => {
          const v = data[mod]
          const gagal = v && v.success === false
          return (
            <div className="card" key={mod}>
              <h3 style={{ fontSize: '0.92rem' }}><i className={ikon}></i> {label}</h3>
              {gagal ? (
                <p className="err" style={{ margin: 0, fontSize: '0.8rem' }}>{String(v.message || 'Gagal memuat')}</p>
              ) : (
                Object.entries(v || {})
                  .filter(([k]) => k !== 'success')
                  .slice(0, 6)
                  .map(([k, x]) => (
                    <div className="kv" key={k}><span>{k.replace(/_/g, ' ')}</span><strong><Nilai v={x} /></strong></div>
                  ))
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
