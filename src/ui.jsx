import { useEffect, useState } from 'react'

// Bus sederhana agar toast/confirm bisa dipanggil dari komponen mana pun
// tanpa perlu Context atau prop drilling.
const toastSubs = new Set()
const confirmSubs = new Set()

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

const IKON = {
  success: 'fa-circle-check',
  error: 'fa-circle-xmark',
  warning: 'fa-triangle-exclamation',
  info: 'fa-circle-info',
}

export function UiHost() {
  const [toasts, setToasts] = useState([])
  const [confirm, setConfirm] = useState(null)

  useEffect(() => {
    const onToast = (t) => {
      setToasts((x) => [...x, t])
      setTimeout(() => setToasts((x) => x.filter((y) => y.id !== t.id)), t.type === 'error' ? 7000 : 4000)
    }
    const onConfirm = (c) => setConfirm(c)
    toastSubs.add(onToast)
    confirmSubs.add(onConfirm)
    return () => {
      toastSubs.delete(onToast)
      confirmSubs.delete(onConfirm)
    }
  }, [])

  function jawab(v) {
    if (confirm) confirm.resolve(v)
    setConfirm(null)
  }

  return (
    <>
      <div className="ui-toast-wrap">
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
          <div className={`modal-dialog ui-confirm ${confirm.type}`} style={{ maxWidth: 460 }}>
            <div className="modal-body" style={{ textAlign: 'center', paddingTop: 26 }}>
              <div className={`ui-confirm-icon ${confirm.type}`}>
                <i className={`fas ${IKON[confirm.type] || IKON.warning}`}></i>
              </div>
              <h3 style={{ marginBottom: 8 }}>{confirm.title}</h3>
              <p className="muted" style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{confirm.message}</p>
              {confirm.detail && (
                <div className="ui-confirm-detail">{confirm.detail}</div>
              )}
            </div>
            <div className="modal-footer" style={{ justifyContent: 'center' }}>
              <button className="btn btn-ghost" type="button" onClick={() => jawab(false)}>{confirm.cancelText}</button>
              <button className={`btn ${confirm.type === 'danger' ? 'btn-danger' : 'btn-primary'}`} type="button" onClick={() => jawab(true)}>
                {confirm.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
