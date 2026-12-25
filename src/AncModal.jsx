import { useEffect, useState } from 'react'
import { api } from './api.js'
import FormModal from './FormModal.jsx'
import { confirmDialog, toastError, toastSuccess, useModalEsc } from './ui.jsx'

function tabID(s) {
  return String(s || '').replace('T', ' ').slice(0, 16)
}

const ANC_FIELDS = [
  { key: 'tanggal', label: 'Tanggal Kunjungan', type: 'date', required: true },
  { key: 'usia_kehamilan', label: 'Usia Kehamilan' },
  { key: 'bb', label: 'Berat Badan (kg)', type: 'number' },
  { key: 'td', label: 'Tekanan Darah' },
  { key: 'lila', label: 'LiLA (cm)', type: 'number' },
  { key: 'tfu', label: 'TFU' },
  { key: 'tablet_besi', label: 'Tablet Besi', type: 'select', options: ['', 'Ya', 'Tidak'] },
  { key: 'imunisasi_tt', label: 'Imunisasi TT' },
  { key: 'kapsul_yodium', label: 'Kapsul Yodium', type: 'select', options: ['', 'Ya', 'Tidak'] },
  { key: 'risiko', label: 'Risiko', type: 'select', options: ['', 'Rendah', 'Sedang', 'Tinggi'] },
  { key: 'rujukan', label: 'Rujukan' },
  { key: 'hasil_periksa', label: 'Hasil Pemeriksaan', type: 'textarea', full: true },
  { key: 'catatan', label: 'Catatan', type: 'textarea', full: true },
]

export default function AncModal({ row, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editRow, setEditRow] = useState(null)
  const [busy, setBusy] = useState(false)

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('ancList', { ibu_id: row.ID, tahun: 'all', bulan: 'all', page: 1, limit: 100 })
      const r = res.result || {}
      setList(Array.isArray(r.data) ? r.data : [])
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [row.ID])

  async function simpan(values, editId) {
    setBusy(true)
    try {
      const res = editId
        ? await api.moduleWrite('editAnc', { id: editId, data: values })
        : await api.moduleWrite('tambahAnc', { data: { ibu_id: row.ID, ...values } })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan ANC')
      toastSuccess(editId ? 'Kunjungan ANC diperbarui.' : 'Kunjungan ANC tersimpan.')
      setFormOpen(false)
      setEditRow(null)
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function hapus(id) {
    if (!(await confirmDialog({ title: 'Hapus ANC', message: 'Hapus kunjungan ANC ini?', type: 'danger', confirmText: 'Ya, Hapus' }))) return
    try {
      const res = await api.moduleWrite('hapusAnc', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      toastSuccess('Kunjungan ANC dihapus.')
      await muat()
    } catch (e) {
      toastError(e.message || String(e))
    }
  }

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 860 }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>Riwayat ANC</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>{row.NAMA} · NIK {row.NIK || '-'}</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {error && <div className="alert-box err">{error}</div>}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 8, flexWrap: 'wrap' }}>
            <span className="muted" style={{ fontSize: '0.82rem' }}>{list.length} kunjungan tercatat</span>
            <button className="btn btn-primary" type="button" onClick={() => setFormOpen(true)}>
              <i className="fas fa-plus"></i> Tambah Kunjungan
            </button>
          </div>

          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : (
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead><tr><th>Tanggal</th><th>Usia</th><th>BB</th><th>TD</th><th>LiLA</th><th>Risiko</th><th>Catatan</th><th>Aksi</th></tr></thead>
                <tbody>
                  {!list.length && <tr><td colSpan={8} className="empty">Belum ada kunjungan ANC.</td></tr>}
                  {list.map((x) => (
                    <tr key={x.ID}>
                      <td>{tabID(x.TANGGAL)}</td>
                      <td>{x.USIA_KEHAMILAN || '-'}</td>
                      <td>{x.BB || '-'}</td>
                      <td>{x.TD || '-'}</td>
                      <td>{x.LILA || '-'}</td>
                      <td>{x.RISIKO ? <span className={`badge-soft ${/tinggi/i.test(x.RISIKO) ? 'red' : /sedang/i.test(x.RISIKO) ? 'gold' : 'green'}`}>{x.RISIKO}</span> : '-'}</td>
                      <td style={{ whiteSpace: 'normal', maxWidth: 220 }}>{x.CATATAN || x.HASIL_PERIKSA || '-'}</td>
                      <td className="row-actions">
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Edit Kunjungan" onClick={() => setEditRow(x)}>
                          <i className="fas fa-edit"></i>
                        </button>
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
          title="Tambah Kunjungan ANC"
          fields={ANC_FIELDS}
          busy={busy}
          submitLabel="Simpan ANC"
          onSubmit={(v) => simpan(v, null)}
          onClose={() => setFormOpen(false)}
        />
      )}

      {editRow && (
        <FormModal
          title="Edit Kunjungan ANC"
          fields={ANC_FIELDS}
          initial={Object.fromEntries(ANC_FIELDS.map((f) => [f.key, String(editRow[String(f.key).toUpperCase()] ?? editRow[f.key] ?? '')]))}
          busy={busy}
          submitLabel="Update ANC"
          onSubmit={(v) => simpan(v, editRow.ID)}
          onClose={() => setEditRow(null)}
        />
      )}
    </div>
  )
}
