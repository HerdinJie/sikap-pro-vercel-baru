import { useEffect, useState } from 'react'
import { api } from './api.js'

// Bus sederhana agar toast/confirm bisa dipanggil dari komponen mana pun
// tanpa perlu Context atau prop drilling.
const toastSubs = new Set()
const confirmSubs = new Set()
const promptSubs = new Set()
const escStack = []

export function toast(message, type = 'info', title = '') {
  const item = { id: Math.random().toString(36).slice(2), message, type, title }
  toastSubs.forEach((fn) => fn(item))
}
export const toastSuccess = (m, t) => toast(m, 'success', t)
export const toastError = (m, t) => toast(m, 'error', t)
export const toastWarning = (m, t) => toast(m, 'warning', t)
export const toastInfo = (m, t) => toast(m, 'info', t)

export function confirmDialog(opts = {}) {
  return new Promise((resolve) => {
    let handled = false
    const payload = {
      title: opts.title || 'Konfirmasi',
      message: opts.message || 'Lanjutkan?',
      detail: opts.detail || '',
      type: opts.type || 'warning',
      confirmText: opts.confirmText || 'Ya, Lanjutkan',
      cancelText: opts.cancelText || 'Batal',
      resolve: (v) => {
        if (handled) return
        handled = true
        resolve(v)
      },
    }
    if (!confirmSubs.size) {
      resolve(window.confirm(payload.message))
      return
    }
    confirmSubs.forEach((fn) => fn(payload))
  })
}

// Daftarkan modal ke tumpukan Esc: modal teratas yang ditutup lebih dulu.
export function useModalEsc(onClose) {
  useEffect(() => {
    if (typeof onClose !== 'function') return undefined
    const item = { onClose }
    escStack.push(item)
    return () => {
      const i = escStack.indexOf(item)
      if (i !== -1) escStack.splice(i, 1)
    }
  }, [onClose])
}

export function promptDialog(opts = {}) {
  return new Promise((resolve) => {
    let handled = false
    const payload = {
      title: opts.title || 'Input',
      message: opts.message || '',
      label: opts.label || '',
      placeholder: opts.placeholder || '',
      defaultValue: opts.defaultValue || '',
      confirmText: opts.confirmText || 'Simpan',
      cancelText: opts.cancelText || 'Batal',
      multiline: !!opts.multiline,
      resolve: (v) => {
        if (handled) return
        handled = true
        resolve(v)
      },
    }
    if (!promptSubs.size) {
      resolve(window.prompt(payload.message || payload.label || ''))
      return
    }
    promptSubs.forEach((fn) => fn(payload))
  })
}

const IKON = {
  success: 'fa-circle-check',
  error: 'fa-circle-xmark',
  warning: 'fa-triangle-exclamation',
  info: 'fa-circle-info',
}

export function UiHost() {
  const [toasts, setToasts] = useState([])
  const [confirm, setConfirm] = useState(null)
  const [prompt, setPrompt] = useState(null)
  const [promptVal, setPromptVal] = useState('')
  const [offline, setOffline] = useState(() => typeof navigator !== 'undefined' && navigator.onLine === false)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      const top = escStack[escStack.length - 1]
      if (top) {
        e.preventDefault()
        top.onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  // Dialog konfirmasi/input ikut tumpukan Esc, sehingga tombol Batal jalan lewat keyboard.
  useEffect(() => {
    if (!confirm && !prompt) return undefined
    const item = {
      onClose: () => {
        setConfirm((c) => { c?.resolve(false); return null })
        setPrompt((p) => { p?.resolve(null); return null })
      },
    }
    escStack.push(item)
    return () => {
      const i = escStack.indexOf(item)
      if (i !== -1) escStack.splice(i, 1)
    }
  }, [confirm, prompt])

  // Indikator koneksi: pengguna tahu bila sedang luring & cache dibersihkan saat online lagi.
  useEffect(() => {
    const onOff = () => setOffline(true)
    const onOn = () => {
      setOffline(false)
      api.clearReadCache()
      toastSuccess('Koneksi kembali. Data akan disegarkan.')
    }
    window.addEventListener('offline', onOff)
    window.addEventListener('online', onOn)
    return () => {
      window.removeEventListener('offline', onOff)
      window.removeEventListener('online', onOn)
    }
  }, [])

  useEffect(() => {
    const onToast = (t) => {
      setToasts((x) => [...x, t])
      setTimeout(() => setToasts((x) => x.filter((y) => y.id !== t.id)), t.type === 'error' ? 7000 : 4000)
    }
    const onConfirm = (c) => setConfirm(c)
    const onPrompt = (c) => { setPrompt(c); setPromptVal(c.defaultValue || '') }
    toastSubs.add(onToast)
    confirmSubs.add(onConfirm)
    promptSubs.add(onPrompt)
    return () => {
      toastSubs.delete(onToast)
      confirmSubs.delete(onConfirm)
      promptSubs.delete(onPrompt)
    }
  }, [])

  function jawab(v) {
    if (confirm) confirm.resolve(v)
    setConfirm(null)
  }

  function jawabPrompt(simpan) {
    if (prompt) prompt.resolve(simpan ? promptVal : null)
    setPrompt(null)
    setPromptVal('')
  }

  return (
    <>
      {offline && (
        <div className="ui-offline" role="status" aria-live="polite">
          <i className="fas fa-wifi" aria-hidden="true"></i>
          <span>Koneksi terputus — data terakhir tetap tampil, perubahan mungkin tertunda.</span>
        </div>
      )}
      <div className="ui-toast-wrap" aria-live="polite">
        {toasts.map((t) => (
          <div className={`ui-toast ${t.type}`} key={t.id}>
            <i className={`fas ${IKON[t.type] || IKON.info}`}></i>
            <div>
              {t.title && <div className="ui-toast-title">{t.title}</div>}
              <div className="ui-toast-msg">{t.message}</div>
            </div>
            <button type="button" className="ui-toast-x" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>&times;</button>
          </div>
        ))}
      </div>

      {confirm && (
        <div className="modal-overlay" style={{ zIndex: 3000 }} onMouseDown={(e) => e.target === e.currentTarget && jawab(false)}>
          <div className={`modal-dialog ui-confirm ${confirm.type}`} role="alertdialog" aria-modal="true" aria-labelledby="ui-confirm-title" style={{ maxWidth: 460 }}>
            <div className="modal-body" style={{ textAlign: 'center', paddingTop: 26 }}>
              <div className={`ui-confirm-icon ${confirm.type}`}>
                <i className={`fas ${IKON[confirm.type] || IKON.warning}`}></i>
              </div>
              <h3 id="ui-confirm-title" style={{ marginBottom: 8 }}>{confirm.title}</h3>
              <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{confirm.message}</p>
              {confirm.detail && (
                <div className="ui-confirm-detail">{confirm.detail}</div>
              )}
            </div>
            <div className="modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn btn-ghost" type="button" autoFocus onClick={() => jawab(false)}>{confirm.cancelText}</button>
              <button className={`btn ${confirm.type === 'danger' ? 'btn-danger' : 'btn-primary'}`} type="button" onClick={() => jawab(true)}>
                {confirm.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {prompt && (
        <div className="modal-overlay" style={{ zIndex: 3000 }} onMouseDown={(e) => e.target === e.currentTarget && jawabPrompt(false)}>
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-label={prompt.title} style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <h3>{prompt.title}</h3>
              <button type="button" className="modal-close" onClick={() => jawabPrompt(false)}>&times;</button>
            </div>
            <div className="modal-body">
              {prompt.message && <p className="muted" style={{ marginTop: 0, fontSize: '0.9rem' }}>{prompt.message}</p>}
              <div className="form-field">
                {prompt.label && <label>{prompt.label}</label>}
                {prompt.multiline ? (
                  <textarea rows={3} value={promptVal} placeholder={prompt.placeholder} onChange={(e) => setPromptVal(e.target.value)} autoFocus />
                ) : (
                  <input value={promptVal} placeholder={prompt.placeholder} onChange={(e) => setPromptVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && jawabPrompt(true)} autoFocus />
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => jawabPrompt(false)}>{prompt.cancelText}</button>
              <button className="btn btn-primary" type="button" onClick={() => jawabPrompt(true)}>{prompt.confirmText}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
