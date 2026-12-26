import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null, message: '' }
  }

  static getDerivedStateFromError(error) {
    const msg = String(error && error.message ? error.message : error)
    return { error, message: msg.substring(0, 120) }
  }

  componentDidCatch(error, info) {
    console.error('Halaman gagal dirender (ErrorBoundary):', error, info)
    // Catat ke localStorage untuk debug (hanya di environment development)
    if (process.env.NODE_ENV !== 'production') {
      try {
        const logs = JSON.parse(localStorage.getItem('errorLogs') || '[]')
        logs.push({ time: new Date().toISOString(), error: String(error.message).substring(0, 200) })
        localStorage.setItem('errorLogs', JSON.stringify(logs.slice(-20)))
      } catch (_) {}
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="card">
          <div className="empty-state">
            <i className="fas fa-triangle-exclamation" style={{ color: 'var(--danger)' }}></i>
            <span className="state-title">Gagal Memuat Halaman</span>
            <p className="muted" style={{ fontSize: '0.85rem', lineHeight: 1.5, maxWidth: 520 }}>
              {this.state.message}
            </p>
            <button
              className="btn btn-primary"
              style={{ width: '100%' }}
              type="button"
              onClick={() => window.location.reload()}
            >
              <i className="fas fa-sync-alt"></i> Muat Ulang Halaman
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
