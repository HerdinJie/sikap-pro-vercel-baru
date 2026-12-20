import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import { cetakStruk } from './struk.js'
import { confirmDialog, promptDialog } from './ui.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')
const hariIni = () => new Date().toISOString().slice(0, 10)

export default function RiwayatKasir() {
  const [filter, setFilter] = useState({ tglDari: hariIni(), tglSampai: hariIni(), metode: '', status: '', search: '' })
  const [data, setData] = useState([])
  const [ringkasan, setRingkasan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)

  async function muat(f = filter) {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('riwayatKasir', {
        tglDari: f.tglDari,
        tglSampai: f.tglSampai,
        metode: f.metode,
        status: f.status,
        search: f.search,
      })
      const r = res.result || {}
      setData(Array.isArray(r.data) ? r.data : [])
      setRingkasan(r.ringkasan || null)
    } catch (e) {
      setError(e.message || String(e))
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function ubah(k, v) {
    setFilter((f) => ({ ...f, [k]: v }))
  }

  async function bukaDetail(trxId) {
    setDetailLoading(true)
    setDetail({ ID_TRANSAKSI: trxId })
    try {
      const res = await api.moduleRead('detailKasir', { id: trxId })
      const r = res.result || {}
      setDetail({ ...r, ID_TRANSAKSI: trxId })
    } catch (e) {
      setDetail({ ID_TRANSAKSI: trxId, error: e.message || String(e) })
    } finally {
      setDetailLoading(false)
    }
  }

  async function voidTrx(trxId) {
    const alasan = await promptDialog({ title: 'Void Transaksi', label: 'Alasan void (stok dikembalikan)', multiline: true })
    if (!alasan || !alasan.trim()) return
    if (!(await confirmDialog({ title: 'Void Transaksi', message: `Void transaksi ${trxId}?`, detail: 'Stok akan dikembalikan dan transaksi ditandai batal.', type: 'danger', confirmText: 'Ya, Void' }))) return
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('voidKasir', { id: trxId, alasan: alasan.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Void gagal')
      setNotice(r.message || 'Transaksi di-void.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    }
  }

  const totalDitampilkan = useMemo(
    () => data.reduce((s, d) => s + (Number(d.TOTAL) || 0), 0),
    [data],
  )

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Dari</label>
          <input className="filter-input" type="date" value={filter.tglDari} onChange={(e) => ubah('tglDari', e.target.value)} />
        </div>
        <div className="filter-group">
          <label className="filter-label">Sampai</label>
          <input className="filter-input" type="date" value={filter.tglSampai} onChange={(e) => ubah('tglSampai', e.target.value)} />
        </div>
        <div className="filter-group">
          <label className="filter-label">Metode</label>
          <select className="filter-select" value={filter.metode} onChange={(e) => ubah('metode', e.target.value)}>
            <option value="">Semua</option>
            <option>Tunai</option>
            <option>QRIS</option>
            <option>Transfer</option>
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Status</label>
          <select className="filter-select" value={filter.status} onChange={(e) => ubah('status', e.target.value)}>
            <option value="">Semua</option>
            <option>Lunas</option>
            <option>Batal</option>
          </select>
        </div>
        <div className="filter-group grow">
          <label className="filter-label">Cari</label>
          <input className="filter-input" value={filter.search} onChange={(e) => ubah('search', e.target.value)} placeholder="ID transaksi, kasir…" />
        </div>
        <div className="filter-actions">
          <button className="btn btn-primary" type="button" onClick={() => muat()} disabled={loading}>
            <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-search'}`}></i> Terapkan
          </button>
        </div>
      </div>

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      {ringkasan && (
        <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
          <div className="card stat-card"><span className="stat-label">Transaksi</span><strong>{Number(ringkasan.totalTransaksi || 0).toLocaleString('id-ID')}</strong></div>
          <div className="card stat-card"><span className="stat-label">Omzet</span><strong style={{ fontSize: '1.15rem' }}>{fmtRp(ringkasan.totalOmzet)}</strong></div>
          <div className="card stat-card"><span className="stat-label">Item Terjual</span><strong>{Number(ringkasan.totalItem || 0).toLocaleString('id-ID')}</strong></div>
          <div className="card stat-card"><span className="stat-label">Total Halaman Ini</span><strong style={{ fontSize: '1.15rem' }}>{fmtRp(totalDitampilkan)}</strong></div>
        </div>
      )}

      {loading ? (
        <div className="skeleton skeleton-card"></div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID Transaksi</th><th>Waktu</th><th>Kasir</th><th>Item</th>
                <th style={{ textAlign: 'right' }}>Total</th><th>Metode</th><th>Status</th><th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {!data.length && <tr><td colSpan={8} className="empty">Tidak ada transaksi pada filter ini.</td></tr>}
              {data.map((d) => {
                const st = String(d.STATUS || '').toLowerCase()
                return (
                  <tr key={d.ID_TRANSAKSI}>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>{d.ID_TRANSAKSI}</td>
                    <td>{String(d.TANGGAL || '').replace('T', ' ').slice(0, 16)}</td>
                    <td>{d.KASIR || '-'}</td>
                    <td>{d.ITEM_QTY ?? d.ITEM_LINES ?? '-'}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRp(d.TOTAL)}</td>
                    <td><span className="badge-soft">{d.METODE_BAYAR || '-'}</span></td>
                    <td><span className={`badge-soft ${st === 'lunas' ? 'green' : st === 'batal' ? 'red' : 'gold'}`}>{d.STATUS || '-'}</span></td>
                    <td className="row-actions">
                      <button className="btn btn-ghost btn-icon-only" type="button" title="Detail" onClick={() => bukaDetail(d.ID_TRANSAKSI)}>
                        <i className="fas fa-eye"></i>
                      </button>
                      {st !== 'batal' && (
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Void transaksi" onClick={() => voidTrx(d.ID_TRANSAKSI)}>
                          <i className="fas fa-ban" style={{ color: 'var(--danger)' }}></i>
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {detail && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setDetail(null)}>
          <div className="modal-dialog" style={{ maxWidth: 720 }}>
            <div className="modal-header">
              <h3>Detail Transaksi</h3>
              <button type="button" className="modal-close" onClick={() => setDetail(null)}>&times;</button>
            </div>
            <div className="modal-body">
              {detailLoading ? (
                <div className="skeleton skeleton-card"></div>
              ) : detail.error ? (
                <div className="alert-box err">{detail.error}</div>
              ) : (
                <>
                  <div className="kv"><span>ID</span><strong>{detail.header?.ID_TRANSAKSI || detail.ID_TRANSAKSI}</strong></div>
                  <div className="kv"><span>Waktu</span><strong>{String(detail.header?.TANGGAL || '').replace('T', ' ').slice(0, 19)}</strong></div>
                  <div className="kv"><span>Kasir</span><strong>{detail.header?.KASIR || '-'}</strong></div>
                  <div className="kv"><span>Metode</span><strong>{detail.header?.METODE_BAYAR || '-'}</strong></div>
                  <div className="kv"><span>Status</span><strong>{detail.header?.STATUS || '-'}</strong></div>
                  <div className="kv"><span>Total</span><strong>{fmtRp(detail.header?.TOTAL)}</strong></div>
                  {Array.isArray(detail.items) && detail.items.length > 0 && (
                    <div className="table-wrapper" style={{ marginTop: 12 }}>
                      <table className="data-table">
                        <thead><tr><th>Produk</th><th>Qty</th><th style={{ textAlign: 'right' }}>Harga</th><th style={{ textAlign: 'right' }}>Subtotal</th></tr></thead>
                        <tbody>
                          {detail.items.map((it, i) => (
                            <tr key={i}>
                              <td>{it.NAMA_PRODUK}</td>
                              <td>{it.QTY}</td>
                              <td style={{ textAlign: 'right' }}>{fmtRp(it.HARGA_SATUAN)}</td>
                              <td style={{ textAlign: 'right' }}>{fmtRp(it.SUBTOTAL)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="modal-footer">
              {!detailLoading && !detail.error && detail.header && (
                <button className="btn btn-ghost" type="button" onClick={() => cetakStruk(detail.header, detail.items || [])}>
                  <i className="fas fa-print"></i> Cetak Struk
                </button>
              )}
              <button className="btn btn-primary" type="button" onClick={() => setDetail(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
