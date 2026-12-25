import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api.js'
import { confirmDialog, useModalEsc } from './ui.jsx'


function bacaFileDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader()
    fr.onload = () => resolve(String(fr.result || ''))
    fr.onerror = () => reject(new Error('Gagal membaca file'))
    fr.readAsDataURL(file)
  })
}

export default function FormModal({
  title,
  fields = [],
  initial = {},
  loading = false,
  busy = false,
  error = '',
  submitLabel = 'Simpan',
  onSubmit,
  onClose,
}) {
  const baselineRef = useRef(null)
  const susunNilai = () => {
    const v = {}
    fields.forEach((f) => {
      if (f.type === 'rows') {
        v[f.key] = Array.isArray(initial[f.key]) ? initial[f.key] : []
        return
      }
      if (initial[f.key] !== undefined && initial[f.key] !== null) {
        v[f.key] = String(initial[f.key])
      } else if (f.default !== undefined) {
        v[f.key] = f.default
      } else if (f.type === 'select' && f.options && f.options.length) {
        const first = f.options[0]
        v[f.key] = typeof first === 'string' ? first : first.value
      } else {
        v[f.key] = ''
      }
    })
    return v
  }
  const [values, setValues] = useState(susunNilai)
  // Saat prefill selesai (loading false), isi field dengan nilai terbaru & simpan baseline.
  useEffect(() => {
    if (!loading) {
      const awal = susunNilai()
      baselineRef.current = awal
      setValues(awal)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading])

  // Jaga agar isian yang belum disimpan tidak hilang karena klik Batal/Esc/overlay.
  const tutup = useCallback(async () => {
    if (busy) return
    const awal = baselineRef.current
    const berubah = awal && fields.some((f) => {
      if (['upload', 'file', 'aiScan'].includes(f.type)) return false
      return JSON.stringify(values[f.key] ?? '') !== JSON.stringify(awal[f.key] ?? '')
    })
    if (berubah) {
      const yakin = await confirmDialog({
        title: 'Perubahan belum disimpan',
        message: 'Isian yang sudah Anda ubah akan hilang jika form ditutup sekarang.',
        confirmText: 'Tutup tanpa simpan',
        cancelText: 'Kembali mengisi',
        type: 'warning',
      })
      if (!yakin) return
    }
    onClose()
  }, [busy, fields, values, onClose])
  useModalEsc(tutup)
  const [localErr, setLocalErr] = useState('')
  const [fileNote, setFileNote] = useState({})
  const [aiBusy, setAiBusy] = useState('')
  const [aiInfo, setAiInfo] = useState({})
  const [scanBusy, setScanBusy] = useState('')
  const [scanInfo, setScanInfo] = useState({})

  function setField(field, val) {
    setValues((s) => {
      const next = { ...s, [field.key]: val }
      if (field.onChange) {
        const extra = field.onChange(val, next)
        if (extra && typeof extra === 'object') Object.assign(next, extra)
      }
      return next
    })
  }

  function tambahBaris(f) {
    setValues((v) => ({
      ...v,
      [f.key]: [...(v[f.key] || []), Object.fromEntries((f.columns || []).map((c) => [c.key, '']))],
    }))
  }
  function ubahBaris(key, idx, col, val) {
    setValues((v) => ({ ...v, [key]: (v[key] || []).map((r, i) => (i === idx ? { ...r, [col]: val } : r)) }))
  }
  function hapusBaris(key, idx) {
    setValues((v) => ({ ...v, [key]: (v[key] || []).filter((_, i) => i !== idx) }))
  }

  async function pilihUpload(f, file) {
    if (!file) return
    setFileNote((x) => ({ ...x, [f.key]: 'Mengunggah…' }))
    try {
      const dataUrl = await bacaFileDataUrl(file)
      const res = await api.moduleWrite(f.uploadModule || 'uploadDrive', {
        // Beberapa fungsi GAS (mis. uploadFotoKatalog) mem-parsing data URL lengkap,
        // bukan base64 mentah. Field bisa memilih bentuk payload lewat uploadDataUrl.
        base64Data: f.uploadDataUrl ? dataUrl : dataUrl.split(',')[1],
        mimeType: file.type || 'application/octet-stream',
        fileName: file.name,
        namaFile: file.name,
        originalName: file.name,
      })
      const r = res.result
      const url = typeof r === 'string' ? r : (r && (r.url || r.URL)) || ''
      if (!url) throw new Error((r && r.message) || 'Server tidak mengembalikan URL file')
      setValues((v) => ({ ...v, [f.key]: url }))
      setFileNote((x) => ({ ...x, [f.key]: 'Terunggah: ' + file.name }))
    } catch (e) {
      setFileNote((x) => ({ ...x, [f.key]: 'Gagal: ' + (e.message || e) }))
    }
  }

  async function pilihFile(f, file) {
    if (!file) return
    try {
      const dataUrl = await bacaFileDataUrl(file)
      const base64 = dataUrl.split(',')[1]
      setValues((v) => {
        const next = { ...v, [f.key]: base64 }
        if (f.targets?.name) next[f.targets.name] = file.name
        if (f.targets?.mime) next[f.targets.mime] = file.type || 'application/octet-stream'
        if (f.targets?.base64) next[f.targets.base64] = base64
        return next
      })
      setFileNote((x) => ({ ...x, [f.key]: file.name }))
    } catch (e) {
      setFileNote((x) => ({ ...x, [f.key]: 'Gagal: ' + (e.message || e) }))
    }
  }

  async function jalankanAiTool(f) {
    const tool = f.aiTool
    if (!tool) return
    const sumber = String(values[tool.inputKey || f.key] || '').trim()
    if (sumber.length < 20) {
      setAiInfo((x) => ({ ...x, [f.key]: 'Isi minimal 20 karakter agar AI bisa menganalisis.' }))
      return
    }
    setAiBusy(f.key)
    setAiInfo((x) => ({ ...x, [f.key]: 'Menganalisis…' }))
    try {
      const params = tool.params ? tool.params(values) : { [tool.param || 'isi']: sumber }
      const res = await api.moduleRead(tool.module, params, { batch: false, force: true, skipCache: true })
      const r = (res.result && res.result.data) ? res.result.data : (res.result || {})
      if (r.success === false) throw new Error(r.message || 'AI gagal menganalisis')
      const patch = tool.apply ? tool.apply(r, values) : {}
      if (patch && Object.keys(patch).length) setValues((v) => ({ ...v, ...patch }))
      const ringkas = tool.summary ? tool.summary(r) : [r.kategori, r.prioritas].filter(Boolean).join(' · ')
      setAiInfo((x) => ({ ...x, [f.key]: 'Saran AI diterapkan' + (ringkas ? ': ' + ringkas : '.') }))
    } catch (e) {
      setAiInfo((x) => ({ ...x, [f.key]: 'Gagal: ' + (e.message || e) }))
    } finally {
      setAiBusy('')
    }
  }

  // Scan foto/PDF dasar pelaksanaan → isi field draf undangan lewat AI GAS.
  // File tidak pernah disimpan ke values/supaya payload tidak membawa base64 besar.
  async function jalankanScanDokumen(f, file) {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setScanInfo((x) => ({ ...x, [f.key]: 'File terlalu besar. Maksimal 5 MB.' }))
      return
    }
    setScanBusy(f.key)
    setScanInfo((x) => ({ ...x, [f.key]: 'Membaca dokumen dengan AI…' }))
    try {
      const dataUrl = await bacaFileDataUrl(file)
      const base64 = dataUrl.split(',')[1]
      const res = await api.moduleRead(
        f.scanModule || 'aiScanDasarUndangan',
        { base64Data: base64, mimeType: file.type || 'application/pdf' },
        { batch: false, force: true, skipCache: true }
      )
      const r = res?.result || {}
      if (r.success === false) throw new Error(r.message || 'Dokumen gagal dibaca')
      const data = r.data || r
      const patch = f.apply ? f.apply(data, values) : {}
      const terisi = Object.entries(patch).filter(([, val]) => String(val ?? '').trim())
      if (terisi.length) {
        setValues((v) => {
          const next = { ...v }
          terisi.forEach(([k, val]) => { next[k] = String(val) })
          return next
        })
      }
      setScanInfo((x) => ({ ...x, [f.key]: terisi.length
        ? `Terekstrak dari ${file.name} (${terisi.map(([k]) => k).join(', ')}). Periksa kembali sebelum generate.`
        : `${file.name} terbaca, tapi tidak ada field yang bisa diisi otomatis.` }))
    } catch (e) {
      setScanInfo((x) => ({ ...x, [f.key]: 'Gagal: ' + (e.message || e) }))
    } finally {
      setScanBusy('')
    }
  }

  function submit() {
    for (const f of fields) {
      if (f.required && !String(values[f.key] ?? '').trim()) {
        setLocalErr(`${f.label || f.key} wajib diisi`)
        return
      }
    }
    setLocalErr('')
    onSubmit(values)
  }

  const firstEditable = fields.find((f) => !f.readonly && !['checkbox', 'rows', 'upload', 'file', 'aiScan'].includes(f.type))?.key

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="form-modal-title">
        <div className="modal-header">
          <h3 id="form-modal-title">{title}</h3>
          <button type="button" className="modal-close" onClick={tutup} disabled={busy} aria-label="Tutup form">
            &times;
          </button>
        </div>
        <div className={'modal-body' + (loading ? ' sedang-muat' : '')}>
          {loading && (
            <div className="skel-form">
              <div className="skeleton" style={{ height: 30, width: '35%' }}></div>
              <div className="skeleton" style={{ height: 38 }}></div>
              <div className="skeleton" style={{ height: 38 }}></div>
              <div className="skeleton" style={{ height: 110 }}></div>
            </div>
          )}
          {(localErr || error) && (
            <div className="alert-box err">
              <i className="fas fa-triangle-exclamation"></i> {localErr || error}
            </div>
          )}
          <div className="form-grid">
            {fields.map((f) => (
              <div className={`form-field ${f.full ? 'full' : ''}`} key={f.key}>
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span>
                    {f.label || f.key}
                    {f.required && <span style={{ color: 'var(--danger)' }}> *</span>}
                  </span>
                  {f.aiTool && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      style={{ padding: '1px 8px', minHeight: 24, fontSize: '0.68rem', margin: 0 }}
                      onClick={() => jalankanAiTool(f)}
                      disabled={aiBusy === f.key}
                    >
                      {aiBusy === f.key ? <i className="fas fa-spinner fa-spin"></i> : <><i className="fas fa-wand-magic-sparkles"></i> {f.aiTool.label || 'Saran AI'}</>}
                    </button>
                  )}
                </label>
                {f.type === 'checkbox' ? (
                  <label className="checkbox-field">
                    <input
                      type="checkbox"
                      checked={values[f.key] === true || values[f.key] === 'true' || values[f.key] === 'TRUE'}
                      onChange={(e) => setField(f, e.target.checked)}
                    />
                    <span>{f.checkboxLabel || 'Ya'}</span>
                  </label>
                ) : f.type === 'select' ? (
                  <select value={values[f.key] ?? ''} onChange={(e) => setField(f, e.target.value)}>
                    {(() => {
                      const opts = (f.options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
                      const cur = values[f.key] ?? ''
                      const extra = cur !== '' && !opts.some((o) => o.value === cur) ? [{ value: cur, label: cur }] : []
                      return [...extra, ...opts].map((o) => <option key={o.value} value={o.value}>{o.label}</option>)
                    })()}
                  </select>
                ) : f.type === 'upload' ? (
                  <div>
                    <input
                      type="file"
                      accept={f.accept || 'image/*,application/pdf'}
                      onChange={(e) => {
                        pilihUpload(f, e.target.files?.[0])
                        e.target.value = ''
                      }}
                    />
                    {values[f.key] && (
                      <div className="muted" style={{ fontSize: '0.72rem', wordBreak: 'break-all' }}>
                        <a href={values[f.key]} target="_blank" rel="noreferrer">Lihat file tersimpan</a>
                      </div>
                    )}
                    {fileNote[f.key] && <div className="muted" style={{ fontSize: '0.72rem' }}>{fileNote[f.key]}</div>}
                  </div>
                ) : f.type === 'rows' ? (
                  <div className="rows-editor">
                    <table className="data-table">
                      <thead>
                        <tr>
                          {(f.columns || []).map((c) => <th key={c.key}>{c.label}</th>)}
                          <th style={{ width: 40 }}></th>
                        </tr>
                      </thead>
                      <tbody>
                        {!(values[f.key] || []).length && (
                          <tr><td colSpan={(f.columns || []).length + 1} className="empty">Belum ada baris.</td></tr>
                        )}
                        {(values[f.key] || []).map((row, i) => (
                          <tr key={i}>
                            {(f.columns || []).map((c) => (
                              <td key={c.key}>
                                <input
                                  type={c.type || 'text'}
                                  value={row[c.key] ?? ''}
                                  onChange={(e) => ubahBaris(f.key, i, c.key, e.target.value)}
                                  style={{ margin: 0, padding: '5px 7px', fontSize: '0.78rem' }}
                                />
                              </td>
                            ))}
                            <td>
                              <button className="btn btn-ghost btn-icon-only" type="button" onClick={() => hapusBaris(f.key, i)} title="Hapus baris">
                                <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <button className="btn btn-ghost" type="button" onClick={() => tambahBaris(f)} style={{ marginTop: 8, minHeight: 32 }}>
                      <i className="fas fa-plus"></i> Tambah Baris
                    </button>
                  </div>
                ) : f.type === 'file' ? (
                  <div>
                    <input
                      type="file"
                      accept={f.accept || ''}
                      onChange={(e) => {
                        pilihFile(f, e.target.files?.[0])
                        e.target.value = ''
                      }}
                    />
                    {fileNote[f.key] && <div className="muted" style={{ fontSize: '0.72rem' }}>{fileNote[f.key]}</div>}
                  </div>
                ) : f.type === 'aiScan' ? (
                  <div className="ai-scan-box">
                    {f.hint && <div className="muted" style={{ fontSize: '0.72rem', marginBottom: 4 }}>{f.hint}</div>}
                    <input
                      type="file"
                      accept={f.accept || '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*'}
                      disabled={!!scanBusy}
                      onChange={(e) => {
                        jalankanScanDokumen(f, e.target.files?.[0])
                        e.target.value = ''
                      }}
                    />
                    {scanInfo[f.key] && (
                      <div className="muted" style={{ fontSize: '0.72rem', marginTop: 4 }}>
                        {scanBusy === f.key && <i className="fas fa-spinner fa-spin"></i>}{' '}{scanInfo[f.key]}
                      </div>
                    )}
                  </div>
                ) : f.type === 'textarea' ? (
                  <textarea
                    rows={f.rows || 3}
                    value={values[f.key] ?? ''}
                    placeholder={f.placeholder || ''}
                    autoFocus={!loading && firstEditable === f.key}
                    onChange={(e) => setField(f, e.target.value)}
                  />
                ) : (
                  <input
                    type={f.type || 'text'}
                    value={values[f.key] ?? ''}
                    readOnly={f.readonly}
                    placeholder={f.placeholder || ''}
                    autoFocus={!loading && firstEditable === f.key}
                    onChange={(e) => setField(f, e.target.value)}
                  />
                )}
                {aiInfo[f.key] && <div className="muted" style={{ fontSize: '0.72rem', marginTop: 4 }}>{aiInfo[f.key]}</div>}
              </div>
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={tutup} disabled={busy}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={busy || loading}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> {submitLabel}</>}
          </button>
        </div>
      </div>
    </div>
  )
}
