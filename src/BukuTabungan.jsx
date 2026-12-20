import { useEffect, useState } from 'react'
import { api } from './api.js'
import { useModalEsc } from './ui.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function BukuTabungan({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [mulai, setMulai] = useState('')
  const [akhir, setAkhir] = useState('')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('bukuTabungan', { id: row.ID, mulai, akhir })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal memuat buku tabungan')
      setData(r)
    } catch (e) {
      setError(e.message || String(e))
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const trx = Array.isArray(data?.transaksi) ? data.transaksi : []
  const nasabah = data?.nasabah || row

  function cetak() {
    const w = window.open('', '_blank', 'width=720,height=800')
    if (!w) return
    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    const baris = trx.map((t) =>
      `<tr><td>${esc(t.tanggal)}</td><td>${esc(t.keterangan || t.jenis)}</td><td style="text-align:right">${t.masuk ? fmtRp(t.masuk) : '-'}</td><td style="text-align:right">${t.keluar ? fmtRp(t.keluar) : '-'}</td><td style="text-align:right">${t.saldo != null ? fmtRp(t.saldo) : ''}</td></tr>`).join('')
    w.document.write(`<html><head><title>Buku Tabungan</title>
      <style>body{font-family:Arial,sans-serif;font-size:12px;padding:20px}h2{margin:0 0 2px}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border:1px solid #999;padding:5px 6px}th{background:#eee;text-align:left}.meta{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:6px}</style>
      </head><body>
      <h2>BUKU TABUNGAN BANK SAMPAH</h2>
      <div>Nasabah: <b>${esc(nasabah.NAMA || nasabah.nama || '-')}</b></div>
      <div class="meta"><span>NIK: ${esc(nasabah.NIK || '-')}</span><span>Periode: ${esc(mulai || 'awal')} s.d. ${esc(akhir || 'akhir')}</span></div>
      <table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Masuk</th><th>Keluar</th><th>Saldo</th></tr></thead><tbody>${baris || '<tr><td colspan="5">Tidak ada transaksi.</td></tr>'}</tbody></table>
      <div style="margin-top:12px">Saldo awal: <b>${fmtRp(data?.saldo_awal)}</b> · Total masuk: <b>${fmtRp(data?.total_masuk)}</b> · Total keluar: <b>${fmtRp(data?.total_keluar)}</b> · <b>Saldo akhir: ${fmtRp(data?.saldo_akhir ?? nasabah.SALDO)}</b></div>
      <div style="margin-top:40px;text-align:right">Pegat Batumbuk, ${new Date().toLocaleDateString('id-ID')}<br><br><br><b>Kepala Kampung</b></div>
      </body></html>`)
    w.document.close()
    w.focus()
    setTimeout(() => w.print(), 350)
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 820 }}>
        <div className="modal-header">
          <h3><i className="fas fa-book"></i> Buku Tabungan</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="alert-box info" style={{ marginBottom: 10 }}>
            Nasabah: <strong>{nasabah.NAMA || row.NAMA}</strong> ({nasabah.NIK || row.NIK || '-'})
          </div>
          {error && <div className="alert-box err">{error}</div>}
          <div className="filter-bar">
            <div className="filter-group">
              <label className="filter-label">Dari Tanggal</label>
              <input className="filter-input" type="date" value={mulai} onChange={(e) => setMulai(e.target.value)} />
            </div>
            <div className="filter-group">
              <label className="filter-label">Sampai Tanggal</label>
              <input className="filter-input" type="date" value={akhir} onChange={(e) => setAkhir(e.target.value)} />
            </div>
            <div className="filter-actions">
              <button className="btn btn-primary" type="button" onClick={muat} disabled={loading}>
                <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-search'}`}></i> Terapkan
              </button>
            </div>
          </div>

          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : (
            <>
              <div className="stat-grid" style={{ marginBottom: 10 }}>
                <div className="card stat-card"><span className="stat-label">Saldo Awal</span><strong style={{ fontSize: '1.05rem' }}>{fmtRp(data?.saldo_awal)}</strong></div>
                <div className="card stat-card"><span className="stat-label">Total Masuk</span><strong style={{ fontSize: '1.05rem', color: 'var(--success)' }}>{fmtRp(data?.total_masuk)}</strong></div>
                <div className="card stat-card"><span className="stat-label">Total Keluar</span><strong style={{ fontSize: '1.05rem', color: 'var(--danger)' }}>{fmtRp(data?.total_keluar)}</strong></div>
                <div className="card stat-card"><span className="stat-label">Saldo Akhir</span><strong style={{ fontSize: '1.05rem' }}>{fmtRp(data?.saldo_akhir ?? nasabah.SALDO)}</strong></div>
              </div>
              <div className="table-wrapper" style={{ margin: 0 }}>
                <table className="data-table">
                  <thead><tr><th>Tanggal</th><th>Keterangan</th><th style={{ textAlign: 'right' }}>Masuk</th><th style={{ textAlign: 'right' }}>Keluar</th><th style={{ textAlign: 'right' }}>Saldo</th></tr></thead>
                  <tbody>
                    {!trx.length && <tr><td colSpan={5} className="empty">Tidak ada transaksi pada periode ini.</td></tr>}
                    {trx.map((t, i) => (
                      <tr key={i}>
                        <td>{t.tanggal}</td>
                        <td>{t.keterangan || t.jenis}</td>
                        <td style={{ textAlign: 'right', color: 'var(--success)' }}>{t.masuk ? fmtRp(t.masuk) : '-'}</td>
                        <td style={{ textAlign: 'right', color: 'var(--danger)' }}>{t.keluar ? fmtRp(t.keluar) : '-'}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>{t.saldo != null ? fmtRp(t.saldo) : ''}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={cetak} disabled={loading}>
            <i className="fas fa-print"></i> Cetak Buku
          </button>
        </div>
      </div>
    </div>
  )
}
