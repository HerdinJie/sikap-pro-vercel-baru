import { useEffect, useState } from 'react'
import { api } from './api.js'
import { promptDialog } from './ui.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function RekonsiliasiPanel() {
  const [status, setStatus] = useState('all')
  const [list, setList] = useState([])
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function muat(st = status) {
    setLoading(true)
    setError('')
    try {
      const [l, s] = await Promise.all([
        api.moduleRead('rekonList', { status: st }),
        api.moduleRead('rekonSummary'),
      ])
      const lr = l.result || {}
      setList(Array.isArray(lr) ? lr : lr.data || [])
      setSummary(s.result || null)
    } catch (e) {
      setError(e.message || String(e))
      setList([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat('all')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function unggahCsv(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const base64 = dataUrl.split(',')[1]
      const res = await api.moduleWrite('importMutasi', { base64, fileName: file.name, bank: 'BANKALTIMTARA' })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Import gagal')
      setNotice(r.message || 'Mutasi bank diimpor.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function autoMatch() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('autoMatchBank', {})
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Auto match gagal')
      setNotice(r.message || 'Auto match selesai.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function manualMatch(row) {
    const bkuId = await promptDialog({ title: 'Cocokkan ke BKU', label: 'ID BKU', message: 'Masukkan ID BKU yang ingin dicocokkan (lihat di tab Buku Kas Umum).' })
    if (!bkuId || !bkuId.trim()) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('manualMatchBank', { bankId: row.ID, bkuId: bkuId.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mencocokkan')
      setNotice(r.message || 'Transaksi bank dicocokkan.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Status</label>
          <select
            className="filter-select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value)
              muat(e.target.value)
            }}
          >
            <option value="all">Semua</option>
            <option value="unmatched">Belum Cocok</option>
            <option value="matched">Sudah Cocok</option>
          </select>
        </div>
        <div className="filter-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <label className="btn btn-ghost" style={{ margin: 0, cursor: 'pointer' }}>
            <i className="fas fa-upload"></i> Upload CSV
            <input type="file" accept=".csv" style={{ display: 'none' }} onChange={unggahCsv} disabled={busy} />
          </label>
          <button className="btn btn-primary" type="button" onClick={autoMatch} disabled={busy}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-wand-magic-sparkles"></i> Auto Match</>}
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => muat()} disabled={busy || loading}>
            <i className="fas fa-sync-alt"></i> Muat ulang
          </button>
        </div>
      </div>

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      {summary && (
        <div className="stat-grid" style={{ marginBottom: 'var(--s-md)' }}>
          <div className="card stat-card"><span className="stat-label">Total Bank</span><strong>{Number(summary.total || 0).toLocaleString('id-ID')}</strong></div>
          <div className="card stat-card"><span className="stat-label">Cocok</span><strong style={{ color: 'var(--success)' }}>{Number(summary.matched || 0).toLocaleString('id-ID')}</strong></div>
          <div className="card stat-card"><span className="stat-label">Belum Cocok</span><strong style={{ color: 'var(--danger)' }}>{Number(summary.unmatched || 0).toLocaleString('id-ID')}</strong></div>
        </div>
      )}

      {loading ? (
        <div className="skeleton skeleton-card"></div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr><th>Tanggal</th><th>Keterangan</th><th>Ref</th><th style={{ textAlign: 'right' }}>Debet</th><th style={{ textAlign: 'right' }}>Kredit</th><th>Bank</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {!list.length && <tr><td colSpan={8} className="empty">Belum ada mutasi bank. Unggah CSV dari bank Anda.</td></tr>}
              {list.map((d, i) => (
                <tr key={d.ID || i}>
                  <td>{String(d.TANGGAL || '').slice(0, 10)}</td>
                  <td style={{ whiteSpace: 'normal', maxWidth: 280 }}>{d.KETERANGAN || '-'}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.7rem' }}>{d.NO_REFERENSI || '-'}</td>
                  <td style={{ textAlign: 'right', color: 'var(--danger)' }}>{Number(d.DEBET) > 0 ? fmtRp(d.DEBET) : '-'}</td>
                  <td style={{ textAlign: 'right', color: 'var(--success)' }}>{Number(d.KREDIT) > 0 ? fmtRp(d.KREDIT) : '-'}</td>
                  <td>{d.BANK || '-'}</td>
                  <td>
                    <span className={`badge-soft ${d.MATCHED_BKU_ID || d._matched ? 'green' : 'red'}`}>
                      {d.MATCHED_BKU_ID || d._matched ? 'Cocok' : 'Belum'}
                    </span>
                  </td>
                  <td>
                    {!(d.MATCHED_BKU_ID || d._matched) && (
                      <button className="btn btn-ghost" type="button" style={{ padding: '3px 10px', minHeight: 26, fontSize: '0.72rem' }} onClick={() => manualMatch(d)} disabled={busy}>
                        Match
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
