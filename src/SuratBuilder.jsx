import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api.js'

const KATEGORI = [
  { id: 'A', label: 'Surat Keterangan Kependudukan', icon: 'fas fa-id-card', desc: 'Domisili, biodata, kelahiran, dll' },
  { id: 'B', label: 'Surat Keterangan Ekonomi & Usaha', icon: 'fas fa-store', desc: 'SKU, SKTM, penghasilan, dll' },
  { id: 'C', label: 'Surat Domisili Khusus', icon: 'fas fa-building', desc: 'Domisili usaha, lembaga, yayasan' },
  { id: 'D', label: 'Surat Izin & Pengantar', icon: 'fas fa-file-signature', desc: 'Izin keramaian, pengantar KTP/KK' },
  { id: 'E', label: 'Surat Lainnya', icon: 'fas fa-file-alt', desc: 'SPT, undangan, pernyataan, kuasa' },
]

const STEPS = ['Pilih Kategori', 'Pilih Jenis Surat', 'Isi Data']

function parseFields(json) {
  try {
    const arr = JSON.parse(json || '[]')
    return Array.isArray(arr) ? arr : []
  } catch (_e) {
    return []
  }
}

function Stepper({ step }) {
  return (
    <div className="stepper">
      {STEPS.map((label, i) => {
        const n = i + 1
        const cls = n === step ? 'active' : n < step ? 'done' : ''
        return (
          <div className={`step ${cls}`} key={label}>
            <span className="step-num">
              <i className={`fas ${n < step ? 'fa-check' : 'fa-circle'}`}></i>
            </span>
            <span>{label}</span>
            {i < STEPS.length - 1 && <i className="fas fa-chevron-right step-sep"></i>}
          </div>
        )
      })}
    </div>
  )
}

export default function SuratBuilder({ editRow, onDone, onUndangan, onCounter, onKeArsip }) {
  const [step, setStep] = useState(1)
  const [kategori, setKategori] = useState('')
  const [templates, setTemplates] = useState([])
  const [loading, setLoading] = useState(true)
  const [detail, setDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [formData, setFormData] = useState({})
  const [wargaResults, setWargaResults] = useState({})
  const [wargaOpen, setWargaOpen] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)
  const timers = useRef({})
  const [aiPrompt, setAiPrompt] = useState('')
  const [aiBusy, setAiBusy] = useState(false)
  const [aiMsg, setAiMsg] = useState('')
  const [aiHasil, setAiHasil] = useState(null)
  const [previewKat, setPreviewKat] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api
      .moduleRead('suratTpl')
      .then((res) => {
        if (cancelled) return
        const arr = Array.isArray(res.result) ? res.result : res.result?.data || []
        setTemplates(arr)
      })
      .catch((e) => !cancelled && setError(e.message || String(e)))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
      Object.values(timers.current).forEach(clearTimeout)
    }
  }, [])

  useEffect(() => {
    if (!editRow) return
    let cancelled = false
    let isi = {}
    try { isi = JSON.parse(editRow.DATA_JSON || '{}') } catch (_e) { isi = {} }
    api
      .moduleRead('suratTplById', { kode: editRow.JENIS_SURAT })
      .then((res) => {
        if (cancelled) return
        const d = res.result
        if (!d) throw new Error('Template tidak ditemukan')
        setDetail(d)
        setKategori(String(d.kategori || '').toUpperCase())
        setFormData(isi)
        setStep(3)
      })
      .catch((e) => !cancelled && setError('Gagal memuat draft: ' + (e.message || e)))
    return () => { cancelled = true }
  }, [editRow])

  const byKategori = useMemo(
    () => templates.filter((t) => String(t.kategori || '').toUpperCase() === kategori),
    [templates, kategori],
  )
  const fields = useMemo(() => parseFields(detail?.fields_json), [detail])

  function setField(key, value) {
    setFormData((f) => ({ ...f, [key]: value }))
  }

  function reset() {
    setStep(1)
    setKategori('')
    setDetail(null)
    setFormData({})
    setWargaResults({})
    setWargaOpen('')
    setError('')
    setResult(null)
  }

  async function buatDenganAI() {
    if (aiPrompt.trim().length < 5) {
      setError('Tulis kebutuhan surat minimal 5 karakter.')
      return
    }
    setAiBusy(true)
    setError('')
    setAiMsg('')
    setAiHasil(null)
    try {
      const res = await api.moduleRead('aiPickSurat', { prompt: aiPrompt.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal memilih template')
      const t = r.template || {}
      if (!t.kode) throw new Error('AI tidak menemukan template yang cocok')
      const det = await api.moduleRead('suratTplById', { kode: t.kode })
      const d = det.result
      if (!d) throw new Error('Template tidak ditemukan')
      // Cari kandidat warga; kalau nama kembar, user yang memilih.
      let kandidat = []
      const namaDicari = String(r.warga?.nama || '').trim()
      if (namaDicari) {
        try {
          const cw = await api.moduleRead('cariWarga', { keyword: namaDicari })
          kandidat = Array.isArray(cw.result) ? cw.result : (cw.result?.data || [])
          if (!kandidat.length && r.warga?.nik) kandidat = [{ NIK: r.warga.nik, 'Nama Lengkap/Panggilan': r.warga.nama }]
        } catch (_e) { kandidat = [] }
      }
      setAiHasil({ template: t, detail: d, kandidat: kandidat, pilih: 0, alasan: r.alasan || '', confidence: Number(r.confidence) || 0 })
      setAiMsg('AI menemukan jenis surat' + (kandidat.length ? ' dan calon warga. Periksa dulu sebelum lanjut.' : '. Periksa dulu sebelum lanjut.'))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setAiBusy(false)
    }
  }

  // Setelah dikonfirmasi: isi form dari data warga terpilih, lalu buka form surat.
  async function konfirmasiAI() {
    const h = aiHasil
    if (!h) return
    const w = h.kandidat[h.pilih]
    setAiBusy(true)
    try {
      const isi = {}
      if (w) {
        const nik = String(w.NIK || '')
        let p = w
        try {
          const res = await api.moduleRead('pendudukByNik', { nik })
          const q = Array.isArray(res.result) ? res.result[0] : res.result
          if (q) p = q
        } catch (_e) {}
        const flds = parseFields(h.detail?.fields_json)
        flds.forEach((f) => {
          if (f.type === 'warga-autocomplete') isi[f.key] = nik
          if (!f.autofill) return
          Object.keys(f.autofill).forEach((target) => {
            const source = f.autofill[target]
            if (p[source] != null && !String(isi[target] || '').trim()) isi[target] = String(p[source])
          })
        })
        // Tebakan untuk field umum yang namanya mirip kolom master data.
        const alias = {
          nama: ['Nama Lengkap/Panggilan'],
          nik: ['NIK'],
          alamat: ['Alamat Lengkap'],
          tanggal_lahir: ['Tanggal Lahir'],
          tempat_lahir: ['Tempat Lahir'],
          jenis_kelamin: ['Jenis Kelamin'],
          agama: ['Agama'],
          pekerjaan: ['Pekerjaan'],
          nomor_kk: ['Nomor KK'],
          no_kk: ['Nomor KK'],
          status_kawin: ['Status Perkawinan'],
          status_perkawinan: ['Status Perkawinan'],
          kedudukan: ['Kedudukan Dalam Keluarga'],
          pendidikan: ['Pendidikan Terakhir'],
        }
        flds.forEach((f) => {
          if (String(isi[f.key] || '').trim()) return
          const sumber = alias[String(f.key).toLowerCase()]
          if (!sumber) return
          for (const s of sumber) if (p[s] != null && String(p[s]).trim()) { isi[f.key] = String(p[s]); break }
        })
      }
      setKategori(String(h.template.kategori || h.detail.kategori || '').toUpperCase())
      setDetail(h.detail)
      setFormData(isi)
      setAiHasil(null)
      setAiMsg('Form diisi otomatis dari data warga. Lengkapi field yang kosong (mis. keterangan / maksud surat).')
      setStep(3)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setAiBusy(false)
    }
  }

  async function pilihTemplate(t) {
    setDetailLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('suratTplById', { kode: t.kode })
      const d = res.result
      if (!d) throw new Error('Template tidak ditemukan')
      setDetail(d)
      setFormData({})
      setStep(3)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setDetailLoading(false)
    }
  }

  function onWargaInput(field, value) {
    setField(field.key, value)
    clearTimeout(timers.current[field.key])
    if (value.trim().length < 2) {
      setWargaResults((r) => ({ ...r, [field.key]: [] }))
      setWargaOpen('')
      return
    }
    timers.current[field.key] = setTimeout(async () => {
      try {
        const res = await api.moduleRead('cariWarga', { keyword: value.trim() })
        const arr = Array.isArray(res.result) ? res.result : res.result?.data || []
        setWargaResults((r) => ({ ...r, [field.key]: arr }))
        setWargaOpen(field.key)
      } catch (_e) {
        /* diamkan; user bisa ketik manual */
      }
    }, 350)
  }

  async function pilihWarga(field, w) {
    setWargaOpen('')
    const nik = String(w.NIK || '')
    setField(field.key, nik)
    try {
      const res = await api.moduleRead('pendudukByNik', { nik })
      const p = Array.isArray(res.result) ? res.result[0] : res.result
      if (p && field.autofill) {
        setFormData((prev) => {
          const next = { ...prev }
          Object.keys(field.autofill).forEach((target) => {
            const source = field.autofill[target]
            if ((!next[target] || !String(next[target]).trim()) && p[source] != null) {
              next[target] = String(p[source])
            }
          })
          return next
        })
      }
    } catch (_e) {
      /* autofill opsional */
    }
  }

  async function submit() {
    for (const f of fields) {
      if (f.required && !String(formData[f.key] || '').trim()) {
        setError(`${f.label || f.key} wajib diisi`)
        return
      }
    }
    if (formData.nik && String(formData.nik).length !== 16) {
      setError('NIK harus 16 digit')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      if (editRow?.ID) {
        const res = await api.moduleWrite('editSuratDraft', { id: editRow.ID, payload: formData })
        const r = res.result || {}
        if (r.success === false) throw new Error(r.message || 'Gagal memperbarui draft')
        if (onDone) onDone(r.message || 'Draft surat diperbarui.')
        return
      }
      const res = await api.moduleWrite('generateSurat', { kode_surat: detail.kode, data: formData })
      setResult(res.result || {})
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <>
        <div className="skeleton skeleton-card"></div>
        <div className="skeleton skeleton-card"></div>
      </>
    )
  }

  if (result) {
    const sukses = result.success !== false
    return (
      <div className="card surat-result animate-fade">
        <div className="surat-result-icon" style={{ background: sukses ? 'var(--success-bg)' : 'var(--danger-bg)', color: sukses ? 'var(--success)' : 'var(--danger)' }}>
          <i className={`fas ${sukses ? 'fa-check-circle' : 'fa-times-circle'}`}></i>
        </div>
        <h2>{sukses ? 'Surat Berhasil Dibuat' : 'Gagal Membuat Surat'}</h2>
        <p className="muted">{result.message || ''}</p>
        <div className="surat-result-rows">
          {result.nama_surat && (
            <div className="kv"><span>Jenis</span><strong>{result.nama_surat}</strong></div>
          )}
          <div className="kv">
            <span>Nomor Surat</span>
            <strong>{result.nomor_surat || '(draft — nomor diisi saat approval)'}</strong>
          </div>
          {result.status && (
            <div className="kv"><span>Status</span><strong>{result.status}</strong></div>
          )}
          {result.is_draft && (
            <div className="kv"><span>Catatan</span><strong>PDF draft berwatermark, belum sah. Kirim ke Sekdes untuk verifikasi.</strong></div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          {result.pdf_url && (
            <a className="btn btn-primary" href={result.pdf_url} target="_blank" rel="noreferrer">
              <i className="fas fa-file-pdf"></i> Buka PDF
            </a>
          )}
          <button className="btn btn-ghost" type="button" onClick={reset}>
            <i className="fas fa-plus"></i> Buat Surat Lagi
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => onKeArsip && onKeArsip()}>
            <i className="fas fa-folder-open"></i> Ke Arsip Surat
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="surat-builder">
      <Stepper step={step} />

      {error && (
        <div className="alert-box err">
          <i className="fas fa-triangle-exclamation"></i> {error}
        </div>
      )}

      {step === 1 && (
        <>
          <div className="card" style={{ marginBottom: 'var(--s-md)', borderLeft: '4px solid #8B5CF6' }}>
            <h3 style={{ marginTop: 0 }}><i className="fas fa-wand-magic-sparkles" style={{ color: '#8B5CF6' }}></i> Buat Cepat dengan AI</h3>
            <p className="muted" style={{ fontSize: '0.82rem' }}>Ceritakan kebutuhan suratnya, AI memilih jenis surat yang paling cocok.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <input
                className="filter-input"
                style={{ flex: 1, minWidth: 220 }}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Contoh: surat keterangan usaha untuk buka rekening bank"
                onKeyDown={(e) => e.key === 'Enter' && buatDenganAI()}
              />
              <button className="btn btn-primary" type="button" onClick={buatDenganAI} disabled={aiBusy}>
                {aiBusy ? <><i className="fas fa-spinner fa-spin"></i> Menganalisis…</> : <><i className="fas fa-magic"></i> Cari Surat</>}
              </button>
            </div>
            {aiMsg && <p className="muted" style={{ fontSize: '0.78rem', marginTop: 8 }}>{aiMsg}</p>}
          </div>

          {aiHasil && (
            <div className="card" style={{ marginBottom: 'var(--s-md)', borderLeft: '4px solid var(--success)' }}>
              <h3 style={{ marginTop: 0 }}><i className="fas fa-circle-check" style={{ color: 'var(--success)' }}></i> Konfirmasi Surat AI</h3>
              <p className="muted" style={{ fontSize: '0.82rem' }}>
                Jenis surat: <strong>{aiHasil.detail.nama}</strong>
                {aiHasil.confidence ? ' · keyakinan ' + Math.round(aiHasil.confidence) + '%' : ''}
                {aiHasil.alasan ? ' · ' + aiHasil.alasan : ''}
              </p>
              {aiHasil.kandidat.length > 0 && (
                <>
                  <div className="filter-label">Warga yang dimaksud{aiHasil.kandidat.length > 1 ? ' (ada beberapa, pilih satu)' : ''}</div>
                  <div style={{ display: 'grid', gap: 6, marginBottom: 12 }}>
                    {aiHasil.kandidat.map((w, i) => (
                      <label key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', margin: 0, padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8, cursor: 'pointer' }}>
                        <input type="radio" name="aiWarga" checked={aiHasil.pilih === i} onChange={() => setAiHasil({ ...aiHasil, pilih: i })} />
                        <span>
                          <strong>{w['Nama Lengkap/Panggilan'] || w.NAMA || '-'}</strong>{' '}
                          <span className="muted">· NIK {w.NIK || '-'} · {w['Alamat Lengkap'] || '-'}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" type="button" onClick={konfirmasiAI} disabled={aiBusy}>
                  {aiBusy ? <><i className="fas fa-spinner fa-spin"></i> Menyiapkan…</> : <><i className="fas fa-arrow-right"></i> Benar, Lanjut Isi Form</>}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setAiHasil(null)} disabled={aiBusy}>Batal</button>
              </div>
            </div>
          )}

          <div className="card" style={{ marginBottom: 'var(--s-md)', background: 'var(--primary-soft)', borderColor: 'transparent' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong><i className="fas fa-envelope-open-text"></i> Cetak Undangan Banyak</strong>
                <div className="muted" style={{ fontSize: '0.8rem' }}>
                  Isi data acara sekali, tambah daftar penerima, PDF dibuat untuk semua penerima dengan nomor surat yang sama.
                </div>
              </div>
              <button className="btn btn-primary" type="button" onClick={() => onUndangan && onUndangan()}>
                <i className="fas fa-plus"></i> Buat Undangan Massal
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
            <h3 className="surat-builder-title">Pilih Kategori Surat</h3>
            {onCounter && (
              <button className="btn btn-ghost" type="button" onClick={onCounter}>
                <i className="fas fa-list-ol"></i> Atur Counter Surat
              </button>
            )}
          </div>
          <div className="tpl-grid">
            {KATEGORI.map((k) => {
              const count = templates.filter((t) => String(t.kategori || '').toUpperCase() === k.id).length
              return (
                <div
                  className="card tpl-card"
                  key={k.id}
                  role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => {
                    setKategori(k.id)
                    setStep(2)
                  }}
                >
                  <button
                    type="button"
                    className="kategori-info"
                    title="Lihat daftar surat kategori ini"
                    onClick={(e) => { e.stopPropagation(); setPreviewKat(k) }}
                  >
                    <i className="fas fa-info-circle"></i>
                  </button>
                  <div className="tpl-card-icon"><i className={k.icon}></i></div>
                  <div>
                    <div className="tpl-card-title">{k.label}</div>
                    <div className="muted tpl-card-desc">{k.desc}</div>
                    <span className="badge-soft">{count} jenis surat</span>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="surat-builder-head">
            <button className="btn btn-ghost" type="button" onClick={() => setStep(1)}>
              <i className="fas fa-arrow-left"></i> Kembali
            </button>
            <div>
              <div className="surat-builder-title">Kategori: {KATEGORI.find((k) => k.id === kategori)?.label}</div>
              <div className="muted">Pilih salah satu jenis surat berikut</div>
            </div>
          </div>

          {detailLoading && <div className="skeleton skeleton-card"></div>}

          {!byKategori.length && (
            <div className="empty-state">
              <i className="fas fa-file-alt"></i>
              <span className="state-title">Belum ada surat di kategori ini.</span>
            </div>
          )}

          <div className="tpl-grid">
            {byKategori.map((t) => (
              <div className="card tpl-card" key={t.kode} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => pilihTemplate(t)}>
                <div className="tpl-card-icon"><i className="fas fa-file-alt"></i></div>
                <div>
                  <div className="tpl-card-title">{t.nama}</div>
                  <div className="muted tpl-card-desc">Kode: {t.kode}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {step === 3 && detail && (
        <>
          <div className="surat-builder-head">
            <button className="btn btn-ghost" type="button" onClick={() => setStep(2)}>
              <i className="fas fa-arrow-left"></i> Kembali
            </button>
            <div>
              <div className="surat-builder-title">{detail.nama}</div>
              <div className="muted">Format nomor: {detail.format_nomor || '-'}</div>
            </div>
          </div>

          <div className="card">
            <h3><i className="fas fa-pen-to-square"></i> Isi Data Surat</h3>
            <div className="surat-form-grid">
              {fields.map((f) => (
                <div className={`form-field ${f.type === 'warga-autocomplete' ? 'full' : ''}`} key={f.key}>
                  <label>
                    {f.label || f.key}
                    {f.required && <span style={{ color: 'var(--danger)' }}> *</span>}
                  </label>
                  {f.type === 'warga-autocomplete' ? (
                    <div className="ac-wrap">
                      <input
                        className="filter-input"
                        placeholder="Cari NIK atau nama warga…"
                        value={formData[f.key] ?? ''}
                        onChange={(e) => onWargaInput(f, e.target.value)}
                        onFocus={() => formData[f.key] && setWargaOpen(f.key)}
                        autoComplete="off"
                      />
                      {wargaOpen === f.key && (wargaResults[f.key] || []).length > 0 && (
                        <div className="ac-list">
                          {(wargaResults[f.key] || []).map((w, i) => (
                            <div className="ac-item" key={i} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => pilihWarga(f, w)}>
                              <div className="ac-name">{w['Nama Lengkap/Panggilan'] || '-'}</div>
                              <div className="ac-detail">NIK: {w.NIK || '-'} · {w['Alamat Lengkap'] || '-'}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <input
                      className="filter-input"
                      type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                      placeholder={f.placeholder || ''}
                      value={formData[f.key] ?? ''}
                      onChange={(e) => setField(f.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>

            {!fields.length && <p className="err">Konfigurasi FIELDS_JSON template ini kosong atau rusak.</p>}

            <div className="surat-form-actions">
              <button className="btn btn-ghost" type="button" onClick={() => setStep(2)}>Batal</button>
              <button className="btn btn-primary" type="button" onClick={submit} disabled={submitting || !fields.length}>
                {submitting ? <><i className="fas fa-spinner fa-spin"></i> Membuat surat…</> : <><i className="fas fa-file-pdf"></i> Buat Surat &amp; Simpan PDF</>}
              </button>
            </div>
          </div>
        </>
      )}
      {previewKat && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setPreviewKat(null)}>
          <div className="modal-dialog" style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h3><i className={previewKat.icon}></i> {previewKat.label}</h3>
              <button type="button" className="modal-close" onClick={() => setPreviewKat(null)}>&times;</button>
            </div>
            <div className="modal-body">
              {templates.filter((t) => String(t.kategori || '').toUpperCase() === previewKat.id).map((t) => (
                <div className="activity" key={t.kode} style={{ cursor: 'pointer' }} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click() } }} onClick={() => { setPreviewKat(null); pilihTemplate(t) }}>
                  <strong>{t.nama}</strong>
                  <div className="muted" style={{ fontSize: '0.75rem' }}>Kode: {t.kode}</div>
                </div>
              ))}
              {!templates.some((t) => String(t.kategori || '').toUpperCase() === previewKat.id) && (
                <p className="muted">Belum ada jenis surat di kategori ini.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}