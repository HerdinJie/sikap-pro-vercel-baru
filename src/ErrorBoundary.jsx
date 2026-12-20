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
      return (
        <div className="card">
          <div className="empty-state">
            <i className="fas fa-triangle-exclamation" style={{ color: 'var(--danger)' }}></i>
            <span className="state-title">Halaman ini gagal dimuat.</span>
            <p className="muted" style={{ fontSize: '0.8rem', maxWidth: 520 }}>
              {String((this.state.error && this.state.error.message) || this.state.error)}
            </p>
            <button className="btn btn-primary" type="button" onClick={() => this.setState({ error: null })}>
              <i className="fas fa-sync-alt"></i> Coba lagi
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
