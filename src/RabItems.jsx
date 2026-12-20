import { useEffect, useState } from 'react'
import { api } from './api.js'
import FormModal from './FormModal.jsx'
import {confirmDialog, toastError, toastSuccess, useModalEsc } from './ui.jsx'

const ITEM_FIELDS = [
  { key: 'kode_rekening', label: 'Kode Rekening' },
  { key: 'uraian', label: 'Uraian', required: true, full: true },
  { key: 'spesifikasi', label: 'Spesifikasi', full: true },
  { key: 'volume', label: 'Volume', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'harga_satuan', label: 'Harga Satuan (Rp)', type: 'number' },
  { key: 'kategori_kas', label: 'Kategori Kas' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function RabItems({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [items, setItems] = useState([])
  const [realisasi, setRealisasi] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formItem, setFormItem] = useState(null)
  const [busy, setBusy] = useState(false)

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const [i, r] = await Promise.allSettled([
        api.moduleRead('rabItem', { id: row.ID }),
        api.moduleRead('rabRealisasi', { id: row.ID }),
      ])
      if (i.status === 'fulfilled') {
        const res = i.value.result
        setItems(Array.isArray(res) ? res : res?.data || [])
      } else {
        setError(i.reason?.message || String(i.reason))
      }
      setRealisasi(r.status === 'fulfilled' ? r.value.result : null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.ID])

  async function simpanItem(values) {
    setBusy(true)
    try {
      const isEdit = !!(formItem && formItem.ID)
      const res = isEdit
        ? await api.moduleWrite('editRABItem', { id: formItem.ID, data: values })
        : await api.moduleWrite('tambahRABItem', { data: { kegiatan_id: row.ID, ...values } })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan item')
      toastSuccess(isEdit ? 'Item RAB diperbarui.' : 'Item RAB ditambahkan.')
      setFormItem(null)
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function hapus(id) {
    if (!(await confirmDialog({ title: 'Hapus Item', message: 'Hapus item RAB ini?', type: 'danger', confirmText: 'Ya, Hapus' }))) return
    try {
      const res = await api.moduleWrite('hapusRABItem', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      toastSuccess('Item dihapus.')
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    }
  }

  const total = items.reduce((s, x) => s + (Number(x.JUMLAH) || 0), 0)

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 900 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>Item RAB</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{row.NAMA_KEGIATAN}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
            <div className="muted" style={{ fontSize: '0.82rem' }}>
              Total item: <strong>{fmtRp(total)}</strong>
              {realisasi && realisasi.total_realisasi !== undefined ? ` · Realisasi: ${fmtRp(realisasi.total_realisasi)}` : ''}
            </div>
            <button className="btn btn-primary" type="button" onClick={() => setFormItem({})}>
              <i className="fas fa-plus"></i> Tambah Item
            </button>
          </div>

          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : !items.length ? (
            <div className="empty-state"><i className="fas fa-list"></i><span className="state-title">Belum ada item RAB.</span></div>
          ) : (
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead>
                  <tr><th>Kode</th><th>Uraian</th><th>Vol</th><th>Satuan</th><th style={{ textAlign: 'right' }}>Harga</th><th style={{ textAlign: 'right' }}>Jumlah</th><th>Aksi</th></tr>
                </thead>
                <tbody>
                  {items.map((it) => (
                    <tr key={it.ID}>
                      <td style={{ fontFamily: 'monospace', fontSize: '0.72rem' }}>{it.KODE_REKENING || '-'}</td>
                      <td style={{ whiteSpace: 'normal', minWidth: 180 }}>{it.URAIAN}</td>
                      <td>{it.VOLUME}</td>
                      <td>{it.SATUAN}</td>
                      <td style={{ textAlign: 'right' }}>{fmtRp(it.HARGA_SATUAN)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{fmtRp(it.JUMLAH)}</td>
                      <td className="row-actions">
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Edit" onClick={() => setFormItem(it)}>
                          <i className="fas fa-edit"></i>
                        </button>
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus" onClick={() => hapus(it.ID)}>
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

      {formItem && (
        <FormModal
          key={formItem.ID || 'baru'}
          title={formItem.ID ? 'Edit Item RAB' : 'Tambah Item RAB'}
          fields={ITEM_FIELDS}
          initial={Object.fromEntries(ITEM_FIELDS.map((f) => [f.key, formItem[f.key.toUpperCase()] ?? '']))}
          busy={busy}
          submitLabel={formItem.ID ? 'Update Item' : 'Simpan Item'}
          onSubmit={simpanItem}
          onClose={() => setFormItem(null)}
        />
      )}
    </div>
  )
}
