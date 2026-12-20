import { useEffect, useState } from 'react'
import { api } from './api.js'
import FormModal from './FormModal.jsx'
import {confirmDialog, toastError, toastSuccess, useModalEsc } from './ui.jsx'

const FIELDS = [
  { key: 'tanggal', label: 'Tanggal Skrining', type: 'date', required: true },
  { key: 'umur_bulan', label: 'Umur (bulan)', type: 'number' },
  { key: 'kelompok_umur', label: 'Kelompok Umur', type: 'select', options: [] },
  { key: 'tindakan', label: 'Tindakan', type: 'select', options: ['', 'Lanjutkan Stimulasi', 'Rujuk', 'Stimulasi Tambahan'] },
  { key: 'motorik_kasar', label: 'Motorik Kasar', type: 'textarea', rows: 2, full: true },
  { key: 'motorik_halus', label: 'Motorik Halus', type: 'textarea', rows: 2, full: true },
  { key: 'bahasa', label: 'Bahasa', type: 'textarea', rows: 2, full: true },
  { key: 'sosial_emosional', label: 'Sosial Emosional', type: 'textarea', rows: 2, full: true },
  { key: 'catatan', label: 'Catatan / Kesimpulan', type: 'textarea', full: true },
]

const tgl = (s) => String(s || '').replace('T', ' ').slice(0, 16)

export default function SdidtkModal({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [bankSoal, setBankSoal] = useState({})

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('sdidtkList', { balita_id: row.ID, page: 1, limit: 100 })
      const r = res.result || {}
      setList(Array.isArray(r.data) ? r.data : [])
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    api.moduleRead('bankSoalSdidtk').then((r) => {
      const b = r.result?.data || r.result || {}
      if (b && typeof b === 'object') setBankSoal(b)
    }).catch(() => {})
  }, [])

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.ID])

  async function simpan(values) {
    setBusy(true)
    try {
      const res = await api.moduleWrite('tambahSdidtk', { data: { balita_id: row.ID, ...values } })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan SDIDTK')
      toastSuccess('Skrining SDIDTK tersimpan.')
      setFormOpen(false)
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function hapus(id) {
    if (!(await confirmDialog({ title: 'Hapus SDIDTK', message: 'Hapus catatan skrining ini?', type: 'danger', confirmText: 'Ya, Hapus' }))) return
    try {
      const res = await api.moduleWrite('hapusSdidtk', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      toastSuccess('Skrining dihapus.')
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 880 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>SDIDTK</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{row.NAMA} · {row.UMUR_BULAN ? row.UMUR_BULAN + ' bulan' : ''}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
            <span className="muted" style={{ fontSize: '0.82rem' }}>{list.length} skrining tercatat</span>
            <button className="btn btn-primary" type="button" onClick={() => setFormOpen(true)}>
              <i className="fas fa-plus"></i> Skrining Baru
            </button>
          </div>

          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : (
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead><tr><th>Tanggal</th><th>Umur</th><th>Kelompok</th><th>Kesimpulan</th><th>Tindakan</th><th>Aksi</th></tr></thead>
                <tbody>
                  {!list.length && <tr><td colSpan={6} className="empty">Belum ada skrining SDIDTK.</td></tr>}
                  {list.map((x) => (
                    <tr key={x.ID}>
                      <td>{tgl(x.TANGGAL)}</td>
                      <td>{x.UMUR_BULAN || '-'}</td>
                      <td>{x.KELOMPOK_UMUR || '-'}</td>
                      <td style={{ whiteSpace: 'normal', maxWidth: 260 }}>{x.CATATAN || x.KESIMPULAN || '-'}</td>
                      <td>{x.TINDAKAN || '-'}</td>
                      <td className="row-actions">
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus" onClick={() => hapus(x.ID)}>
                          <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
        </div>
      </div>

      {formOpen && (
        <FormModal
          fields={(() => {
            const opsi = Object.keys(bankSoal).map((k) => ({ value: k, label: bankSoal[k].label || k }))
            return FIELDS.map((f) => {
              if (f.key === 'kelompok_umur') {
                return {
                  ...f, options: opsi,
                  onChange: (v) => {
                    const x = bankSoal[v] || {}
                    return { motorik_kasar: x.motorik_kasar || '', motorik_halus: x.motorik_halus || '', bahasa: x.bahasa || '', sosial_emosional: x.sosial_emosional || '' }
                  },
                }
              }
              return f
            })
          })()}
          title="Skrining SDIDTK Baru"
          busy={busy}
          submitLabel="Simpan Skrining"
          onSubmit={simpan}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  )
}
