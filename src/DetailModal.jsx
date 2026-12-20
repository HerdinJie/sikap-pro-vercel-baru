import { useModalEsc } from './ui.jsx'
export default function DetailModal({ title, loading, error, sections = [], onClose }) {
  useModalEsc(typeof onClose === 'function' ? onClose : undefined)
  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-dialog" style={{ maxWidth: 900 }}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button type="button" className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {loading && (
            <>
              <div className="skeleton skeleton-card"></div>
              <div className="skeleton skeleton-card"></div>
            </>
          )}
          {!loading && error && (
            <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>
          )}
          {!loading && !error && sections.map((s) => (
            <div className="card" key={s.label} style={{ marginBottom: 'var(--s-md)' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <i className="fas fa-circle-dot" style={{ fontSize: '0.6rem', color: 'var(--accent)' }}></i>
                {s.label}
              </h3>
              {s.error && <p className="err">{s.error}</p>}
              {!s.error && s.table && (
                <div className="table-wrapper" style={{ margin: 0 }}>
                  <table className="data-table">
                    <thead>
                      <tr>{s.table.cols.map((c) => <th key={c}>{c.replace(/_/g, ' ')}</th>)}</tr>
                    </thead>
                    <tbody>
                      {s.table.rows.map((row, i) => (
                        <tr key={i}>
                          {s.table.cols.map((c) => (
                            <td key={c}>{row[c] === null || row[c] === undefined || row[c] === '' ? '—' : String(row[c])}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {!s.error && s.rows && (
                <div>
                  {s.rows.map(([k, v]) => (
                    <div className="kv" key={k}>
                      <span>{String(k).replace(/_/g, ' ')}</span>
                      <strong>{v === null || v === undefined || v === '' ? '—' : String(v)}</strong>
                    </div>
                  ))}
                </div>
              )}
              {!s.error && !s.table && !s.rows && <p className="muted">Tidak ada data.</p>}
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Tutup</button>
        </div>
      </div>
    </div>
  )
}
