import { useModalEsc } from './ui.jsx'
export default function PreviewHtml({ judul, html, onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 1000, height: '92vh' }}>
        <div className="modal-header">
          <h3><i className="fas fa-eye"></i> {judul || 'Pratinjau'}</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body" style={{ padding: 0, flex: 1, minHeight: 0 }}>
          <iframe
            title={judul || 'Pratinjau'}
            srcDoc={html || '<p style="padding:20px;font-family:sans-serif">Tidak ada pratinjau.</p>'}
            style={{ width: '100%', height: '100%', border: 0, background: '#fff' }}
            sandbox="allow-same-origin"
          />
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" type="button" onClick={onClose}>Tutup</button>
          <button className="btn btn-primary" type="button" onClick={() => { const f = document.querySelector('iframe[title]'); if (f && f.contentWindow) f.contentWindow.print() }}>
            <i className="fas fa-print"></i> Cetak
          </button>
        </div>
      </div>
    </div>
  )
}
