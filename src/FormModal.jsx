import { useState } from 'react'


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
  busy = false,
  error = '',
  submitLabel = 'Simpan',
  onSubmit,
  onClose,
}) {
  const [values, setValues] = useState(() => {
    const v = {}
    fields.forEach((f) => {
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
  })
  const [localErr, setLocalErr] = useState('')
  const [fileNote, setFileNote] = useState({})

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

  async function pilihFile(f, file) {
    if (!file) return
    try {
      const dataUrl = await bacaFileDataUrl(file)
      const base64 = dataUrl.split(',')[1]
      setValues((v) => {
        const next = { ...v, [f.key]: base64 }
        if (f.targets?.name) next[f.targets.name] = file.name
        if (f.targets?.mime) next[f.targets.mime] = file.type || 'application/octet-stream'
        return next
      })
      setFileNote((x) => ({ ...x, [f.key]: file.name }))
    } catch (e) {
      setFileNote((x) => ({ ...x, [f.key]: 'Gagal: ' + (e.message || e) }))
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

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog">
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="modal-close" onClick={onClose} disabled={busy}>
            &times;
          </button>
        </div>
        <div className="modal-body">
          {(localErr || error) && (
            <div className="alert-box err">
              <i className="fas fa-triangle-exclamation"></i> {localErr || error}
            </div>
          )}
          <div className="form-grid">
            {fields.map((f) => (
              <div className={`form-field ${f.full ? 'full' : ''}`} key={f.key}>
                <label>
                  {f.label || f.key}
                  {f.required && <span style={{ color: 'var(--danger)' }}> *</span>}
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
                ) : f.type === 'textarea' ? (
                  <textarea
                    rows={f.rows || 3}
                    value={values[f.key] ?? ''}
                    placeholder={f.placeholder || ''}
                    onChange={(e) => setField(f, e.target.value)}
                  />
                ) : (
                  <input
                    type={f.type || 'text'}
                    value={values[f.key] ?? ''}
                    readOnly={f.readonly}
                    placeholder={f.placeholder || ''}
                    onChange={(e) => setField(f, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={busy}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Menyimpan…</> : <><i className="fas fa-save"></i> {submitLabel}</>}
          </button>
        </div>
      </div>
    </div>
  )
}
