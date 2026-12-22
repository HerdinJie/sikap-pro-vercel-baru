import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Halaman gagal dirender:', error, info)
  }

  render() {
    if (this.state.error) {
      const pesan = String((this.state.error && this.state.error.message) || this.state.error)
      // Chunk basi setelah deploy baru: coba lagi tidak akan berhasil, harus muat ulang.
      const chunkBasi = /Failed to fetch dynamically imported module|Importing a module script failed/i.test(pesan)
      return (
        <div className="card">
          <div className="empty-state">
            <i className="fas fa-triangle-exclamation" style={{ color: 'var(--danger)' }}></i>
            <span className="state-title">{chunkBasi ? 'Versi aplikasi sudah diperbarui.' : 'Halaman ini gagal dimuat.'}</span>
            <p className="muted" style={{ fontSize: '0.8rem', maxWidth: 520 }}>
              {chunkBasi ? 'Muat ulang halaman untuk memakai versi terbaru.' : pesan}
            </p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => { if (chunkBasi) window.location.reload(); else this.setState({ error: null }) }}
            >
              <i className="fas fa-sync-alt"></i> {chunkBasi ? 'Muat ulang' : 'Coba lagi'}
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
