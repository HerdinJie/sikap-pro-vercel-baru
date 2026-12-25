import { useEffect, useState } from 'react'
import { api } from './api.js'
import FormModal from './FormModal.jsx'
import ScanDaftarHadir from './ScanDaftarHadir.jsx'
import { confirmDialog, toastSuccess, useModalEsc } from './ui.jsx'

const asArray = (r) => (Array.isArray(r) ? r : Array.isArray(r?.data) ? r.data : [])
const fmt = (v) => (v === null || v === undefined || v === '' ? '—' : String(v))

const TABS = [
  { id: 'indikator', label: 'Indikator', icon: 'fas fa-bullseye' },
  { id: 'kegiatan', label: 'Kegiatan & Anggaran', icon: 'fas fa-list-check' },
  { id: 'penerima', label: 'Penerima Manfaat', icon: 'fas fa-users' },
  { id: 'termin', label: 'Termin Dana', icon: 'fas fa-money-check' },
  { id: 'dokumen', label: 'Dokumentasi', icon: 'fas fa-images' },
]

const FORM = {
  indikator: {
    title: 'Tambah Indikator',
    module: 'tambahIndikator',
    submitLabel: 'Simpan Indikator',
    fields: [
      { key: 'nama_indikator', label: 'Nama Indikator', required: true, full: true },
      { key: 'jenis', label: 'Jenis', type: 'select', options: ['Output', 'Outcome', 'Dampak'] },
      { key: 'satuan', label: 'Satuan' },
      { key: 'baseline', label: 'Baseline', type: 'number' },
      { key: 'target', label: 'Target', type: 'number' },
      { key: 'frekuensi', label: 'Frekuensi' },
      { key: 'agregasi', label: 'Agregasi', type: 'select', options: ['Terkini', 'Kumulatif'] },
    ],
  },
  kegiatan: {
    title: 'Tambah Kegiatan',
    module: 'tambahKegiatan',
    submitLabel: 'Simpan Kegiatan',
    fields: [
      { key: 'nama_kegiatan', label: 'Nama Kegiatan', required: true, full: true },
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ['Rencana', 'Berjalan', 'Selesai', 'Batal'] },
      { key: 'lokasi', label: 'Lokasi' },
      { key: 'rt', label: 'RT' },
      { key: 'anggaran_rencana', label: 'Anggaran Rencana (Rp)', type: 'number' },
      { key: 'realisasi', label: 'Realisasi (Rp)', type: 'number' },
      { key: 'keterangan', label: 'Keterangan', full: true },
    ],
  },
  termin: {
    title: 'Tambah Termin Dana',
    module: 'tambahTermin',
    submitLabel: 'Simpan Termin',
    fields: [
      { key: 'termin_ke', label: 'Termin Ke', type: 'number', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Rencana', 'Cair'] },
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
      { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
      { key: 'keterangan', label: 'Keterangan', full: true },
    ],
  },
  dokumen: {
    title: 'Tambah Dokumentasi',
    module: 'tambahDokumen',
    submitLabel: 'Simpan Dokumen',
    fields: [
      { key: 'judul', label: 'Judul', required: true, full: true },
      { key: 'kegiatan_id', label: 'Kegiatan', type: 'select', options: [] },
      { key: 'url', label: 'Link Dokumen (opsional)', full: true },
      { key: 'file_base', label: 'Atau unggah file (PDF/gambar)', type: 'file', accept: 'application/pdf,image/*', targets: { name: 'file_name', mime: 'mime' }, full: true },
      { key: 'catatan', label: 'Catatan', type: 'textarea', full: true },
    ],
  },
  penerima: {
    title: 'Tambah Penerima Manfaat',
    module: 'tambahPenerima',
    submitLabel: 'Simpan Penerima',
    fields: [
      { key: 'nik', label: 'NIK Warga', required: true, placeholder: '16 digit' },
      { key: 'kegiatan_id', label: 'Kegiatan', type: 'select', options: [] },
      { key: 'tanggal', label: 'Tanggal', type: 'date' },
      { key: 'manfaat', label: 'Manfaat' },
      { key: 'keterangan', label: 'Keterangan', full: true },
    ],
  },
}

// Form turunan: edit indikator, catat capaian, edit program.
FORM.indikatorEdit = { ...FORM.indikator, title: 'Edit Indikator', module: 'editIndikatorN', submitLabel: 'Update Indikator' }
FORM.capaian = {
  title: 'Catat Capaian Indikator',
  module: 'tambahCapaianN',
  submitLabel: 'Simpan Capaian',
  fields: [
    { key: 'tanggal', label: 'Tanggal', type: 'date' },
    { key: 'nilai', label: 'Nilai Capaian', type: 'number', required: true },
    { key: 'catatan', label: 'Catatan', type: 'textarea', full: true },
  ],
}
FORM.programEdit = {
  title: 'Edit Program',
  module: 'editProgramN',
  submitLabel: 'Update Program',
  fields: [
    { key: 'nama_program', label: 'Nama Program', required: true, full: true },
    { key: 'mitra', label: 'Mitra' },
    { key: 'sumber_dana', label: 'Sumber Dana' },
    { key: 'anggaran', label: 'Anggaran (Rp)', type: 'number' },
    { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
    { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
    { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Selesai', 'Ditunda', 'Dibatalkan'] },
    { key: 'penanggung_jawab', label: 'Penanggung Jawab' },
    { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
  ],
}

// Aksi tambahan per baris tabel (selain Hapus).
const EKSTRA = {
  penerima: [{ label: 'Impor Daftar Hadir AI', icon: 'fas fa-file-image', buka: null }],
  indikator: [
    { label: 'Edit Indikator', icon: 'fas fa-edit', buka: (row) => bukaForm('indikatorEdit', row, { payload: (v, r) => ({ id: r.ID, data: v }) }) },
    { label: 'Catat Capaian', icon: 'fas fa-plus-circle', buka: (row) => bukaForm('capaian', row, { payload: (v, r) => ({ data: { ...v, indikator_id: r.ID } }) }) },
  ],
}

const KOLS = {
  indikator: [
    ['NAMA_INDIKATOR', 'Indikator'],
    ['JENIS', 'Jenis'],
    ['TARGET', 'Target'],
    ['SATUAN', 'Satuan'],
    ['AGREGASI', 'Agregasi'],
  ],
  kegiatan: [
    ['NAMA_KEGIATAN', 'Kegiatan'],
    ['TANGGAL', 'Tanggal'],
    ['STATUS', 'Status'],
    ['ANGGARAN_RENCANA', 'Anggaran'],
    ['REALISASI', 'Realisasi'],
  ],
  penerima: [
    ['NAMA', 'Nama'],
    ['NIK', 'NIK'],
    ['RT', 'RT'],
    ['MANFAAT', 'Manfaat'],
  ],
  termin: [
    ['TERMIN_KE', 'Termin'],
    ['STATUS', 'Status'],
    ['TANGGAL', 'Tanggal'],
    ['NOMINAL', 'Nominal'],
  ],
  dokumen: [
    ['JUDUL', 'Judul'],
    ['URL', 'URL'],
    ['KETERANGAN', 'Keterangan'],
    ['WAKTU_ENTRI', 'Waktu'],
  ],
}

const HAPUS = {
  indikator: ['hapusIndikator', 'indikator'],
  kegiatan: ['hapusKegiatan', 'kegiatan'],
  penerima: ['hapusPenerima', 'penerima'],
  termin: ['hapusTermin', 'termin'],
  dokumen: ['hapusDokumen', 'dokumen'],
}

export default function ProgramDetail({ program, onClose, onChanged }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  const id = program?.ID || program?.id || ''
  const [detail, setDetail] = useState(null)
  const [lists, setLists] = useState({ indikator: [], kegiatan: [], penerima: [] })
  const [tab, setTab] = useState('indikator')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [form, setForm] = useState(null)
  const [busyId, setBusyId] = useState('')
  const [imporAI, setImporAI] = useState(false)

  async function muat() {
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const [d, i, k, p] = await Promise.allSettled([
        api.moduleRead('programDetail', { id }),
        api.moduleRead('indikatorProgram', { programId: id }),
        api.moduleRead('kegiatanProgram', { programId: id }),
        api.moduleRead('penerimaProgram', { programId: id }),
      ])
      let det = null
      if (d.status === 'fulfilled') {
        const r = d.value.result
        det = r?.data || r || null
        setDetail(det)
      }
      setLists({
        indikator: i.status === 'fulfilled' ? asArray(i.value.result) : [],
        kegiatan: k.status === 'fulfilled' ? asArray(k.value.result) : [],
        penerima: p.status === 'fulfilled' ? asArray(p.value.result) : [],
        termin: Array.isArray(det?.termin) ? det.termin : [],
        dokumen: Array.isArray(det?.dokumen) ? det.dokumen : [],
      })
      const gagal = [d, i, k, p].find((x) => x.status === 'rejected')
      if (gagal) setError(gagal.reason?.message || String(gagal.reason))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  function bukaForm(type, row = null, extra = {}) {
    const cfg = FORM[type]
    let fields = cfg.fields
    if (type === 'penerima' || type === 'dokumen') {
      const opsi = lists.kegiatan.map((k) => ({ value: k.ID, label: k.NAMA_KEGIATAN || k.ID }))
      fields = fields.map((f) => (f.key === 'kegiatan_id' ? { ...f, options: opsi } : f))
    }
    const modul = extra.modul || cfg.module
    const payload = extra.payload || ((values) => ({ data: { program_id: id, ...values } }))
    setForm({ type, cfg, fields, modul, payload, row, busy: false, error: '' })
  }

  async function submitForm(values) {
    setForm((f) => ({ ...f, busy: true, error: '' }))
    try {
      const res = await api.moduleWrite(form.modul, form.payload(values, form.row))
      const r = res.result || {}
      if (r.success === false) {
        setForm((f) => ({ ...f, busy: false, error: r.message || 'Gagal menyimpan' }))
        return
      }
      setNotice(r.message || 'Data tersimpan.')
      setForm(null)
      await muat()
      if (onChanged) onChanged()
    } catch (e) {
      setForm((f) => ({ ...f, busy: false, error: e.message || String(e) }))
    }
  }

  async function hapusProgramSekarang() {
    if (!(await confirmDialog({ title: 'Hapus Program', message: `Hapus program "${nama}" beserta seluruh indikator, kegiatan, dan capaiannya?`, type: 'danger', confirmText: 'Ya, Hapus Program' }))) return
    setBusyId(id)
    setError('')
    try {
      const res = await api.moduleWrite('hapusProgramN', { id })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus program')
      toastSuccess(r.message || 'Program dihapus.')
      if (onChanged) onChanged()
      onClose()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusyId('')
    }
  }

  async function hapus(type, row) {
    const [mod, label] = HAPUS[type]
    if (!(await confirmDialog({ title: 'Hapus Data', message: `Hapus ${label} ini?`, type: 'danger', confirmText: 'Ya, Hapus' }))) return
    setBusyId(row.ID)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite(mod, { id: row.ID })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menghapus')
      setNotice(r.message || 'Data dihapus.')
      await muat()
      if (onChanged) onChanged()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusyId('')
    }
  }

  const nama = detail?.NAMA_PROGRAM || detail?.nama_program || program?.NAMA_PROGRAM || 'Detail Program'
  const rows = lists[tab] || []
  const kols = KOLS[tab] || []

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 1100, width: '96%' }}>
        <div className="modal-header">
          <div>
            <h3 style={{ margin: 0 }}>{nama}</h3>
            <div className="muted" style={{ fontSize: '0.75rem' }}>
              {[detail?.MITRA, detail?.STATUS, detail?.TANGGAL_MULAI && String(detail.TANGGAL_MULAI).slice(0, 10)].filter(Boolean).join(' · ') || 'Program'}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn btn-ghost" type="button" onClick={() => bukaForm('programEdit', null, { payload: (v) => ({ id, data: v }) })}>
              <i className="fas fa-edit"></i> Edit Program
            </button>
            <button className="btn btn-ghost" type="button" disabled={busyId === id} onClick={hapusProgramSekarang} title="Hapus program ini">
              <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i> Hapus
            </button>
            <button type="button" className="modal-close" onClick={onClose}>&times;</button>
          </div>
        </div>

        <div className="modal-body">
          {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}
          {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}

          <div className="sub-tabs" style={{ marginBottom: 12 }}>
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`sub-tab ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <i className={t.icon}></i> {t.label}
                <span className="badge-soft" style={{ marginLeft: 6 }}>{lists[t.id]?.length ?? 0}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 10 }}>
            <button className="btn btn-primary" type="button" onClick={() => bukaForm(tab)}>
              <i className="fas fa-plus"></i> Tambah
            </button>
          </div>

          {loading ? (
            <div className="skeleton skeleton-card"></div>
          ) : !rows.length ? (
            <div className="empty-state">
              <i className="fas fa-inbox"></i>
              <span className="state-title">Belum ada data.</span>
            </div>
          ) : (
            <div className="table-wrapper" style={{ margin: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    {kols.map(([k, l]) => <th key={k}>{l}</th>)}
                    <th style={{ width: 60 }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.ID || i}>
                      {kols.map(([k]) => <td key={k}>{fmt(r[k])}</td>)}
                      <td className="row-actions">
                        {(EKSTRA[tab] || []).map((x) => (
                          <button key={x.label} className="btn btn-ghost btn-icon-only" type="button" title={x.label} disabled={busyId === r.ID} onClick={() => (x.buka ? x.buka(r) : setImporAI(true))}>
                            <i className={x.icon}></i>
                          </button>
                        ))}
                        <button className="btn btn-ghost btn-icon-only" type="button" title="Hapus" disabled={busyId === r.ID} onClick={() => hapus(tab, r)}>
                          <i className={busyId === r.ID ? 'fas fa-spinner fa-spin' : 'fas fa-trash'} style={{ color: 'var(--danger)' }}></i>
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

      {imporAI && (
        <ScanDaftarHadir
          programId={id}
          onClose={() => setImporAI(false)}
          onDone={() => { setImporAI(false); muat(); if (onChanged) onChanged() }}
        />
      )}

      {form && (
        <FormModal
          title={form.cfg.title}
          fields={form.fields}
          busy={form.busy}
          error={form.error}
          submitLabel={form.cfg.submitLabel}
          onSubmit={submitForm}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  )
}
