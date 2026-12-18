import { useEffect, useState } from 'react'
import { api } from './api.js'

const BULAN = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES']
const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

function parseRak(raw) {
  if (!raw) return {}
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) || {}
    } catch (_e) {
      return {}
    }
  }
  return raw
}

export default function RakEditor() {
  const nowY = new Date().getFullYear()
  const [tahun, setTahun] = useState(String(nowY))
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat(t) {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('rakKas', { tahun: Number(t ?? tahun) })
      const r = res.result || {}
      const list = Array.isArray(r) ? r : r.data || []
      setRows(
        list.map((d) => ({
          kode: d.kode || d.KODE_REKENING || '',
          uraian: d.uraian || d.URAIAN || d.URAIAN_KEGIATAN || '',
          pagu: Number(d.pagu ?? d.PAGU ?? d.ANGGARAN) || 0,
          rak: parseRak(d.rak),
        })),
      )
    } catch (e) {
      setError(e.message || String(e))
      setRows([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat(nowY)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function gantiTahun(v) {
    setTahun(v)
    setNotice('')
    muat(v)
  }

  function setCell(idx, bln, val) {
    setRows((rs) =>
      rs.map((r, i) => (i === idx ? { ...r, rak: { ...(r.rak || {}), [bln]: val } } : r)),
    )
  }

  const totalRow = (r) => BULAN.reduce((s, b) => s + (parseFloat(r.rak?.[b]) || 0), 0)

  async function simpan() {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const dataArray = rows.map((r) => {
        const rak = {}
        BULAN.forEach((b) => {
          const v = parseFloat(r.rak?.[b]) || 0
          if (v > 0) rak[b] = v
        })
        return { kode: r.kode, rak }
      })
      const res = await api.moduleWrite('simpanRAK', { tahun: Number(tahun), dataArray })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan RAK')
      setNotice(r.message || 'RAK berhasil disimpan.')
      await muat(tahun)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="rak-editor">
      <div className="filter-bar">
        <div className="filter-group" style={{ maxWidth: 150 }}>
          <label className="filter-label">Tahun Anggaran</label>
          <select className="filter-select" value={tahun} onChange={(e) => gantiTahun(e.target.value)}>
            {Array.from({ length: 6 }, (_, i) => nowY - 3 + i).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="filter-actions" style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
          <button className="btn btn-ghost" type="button" onClick={() => muat(tahun)} disabled={loading || saving}>
            <i className="fas fa-sync-alt"></i> Muat ulang
          </button>
          <button className="btn btn-primary" type="button" onClick={simpan} disabled={saving || loading || !rows.length}>
            {saving ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> Simpan Semua RAK</>}
          </button>
        </div>
      </div>

      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}
      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}

      {loading ? (
        <div className="skeleton skeleton-card"></div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table rak-table">
            <thead>
              <tr>
                <th>Kode Rek</th>
                <th>Uraian</th>
                <th style={{ textAlign: 'right' }}>Pagu APB</th>
                {BULAN.map((b) => <th key={b} style={{ textAlign: 'right', fontSize: '0.65rem' }}>{b}</th>)}
                <th style={{ textAlign: 'right' }}>Total RAK</th>
                <th style={{ textAlign: 'center' }}>Selisih</th>
              </tr>
            </thead>
            <tbody>
              {!rows.length && (
                <tr><td colSpan={18} className="empty">Belum ada data. Input APBKam terlebih dahulu sebelum menyusun RAK.</td></tr>
              )}
              {rows.map((r, i) => {
                const total = totalRow(r)
                const selisih = r.pagu - total
                const warna = selisih < 0 ? 'var(--danger)' : selisih === 0 && r.pagu > 0 ? 'var(--success)' : 'var(--text-primary)'
                return (
                  <tr key={r.kode || i} style={{ background: selisih < 0 ? 'rgba(220,38,38,0.08)' : undefined }}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>{r.kode}</td>
                    <td style={{ whiteSpace: 'normal', minWidth: 160 }}>{r.uraian}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRp(r.pagu)}</td>
                    {BULAN.map((b) => (
                      <td key={b} style={{ padding: 3 }}>
                        <input
                          className="rak-input"
                          type="number"
                          min="0"
                          value={r.rak?.[b] ?? ''}
                          onChange={(e) => setCell(i, b, e.target.value)}
                        />
                      </td>
                    ))}
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRp(total)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 800, color: warna }}>{selisih ? fmtRp(selisih) : '0'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
