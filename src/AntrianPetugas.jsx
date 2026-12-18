import { useEffect, useState } from 'react'
import { api } from './api.js'
import FormModal from './FormModal.jsx'
import { confirmDialog, toastError, toastSuccess } from './ui.jsx'

const st = (e) => String(e?.STATUS || '').toUpperCase()

const EVENT_FIELDS = [
  { key: 'nama_event', label: 'Nama Event', required: true, full: true },
  { key: 'jenis_event', label: 'Jenis', type: 'select', options: ['Pelayanan Umum', 'Bansos', 'BLT', 'PKH', 'Rapat', 'Lainnya'] },
  { key: 'tanggal', label: 'Tanggal', type: 'date' },
  { key: 'prefix', label: 'Prefix (1–2 huruf)', placeholder: 'A' },
  { key: 'loket_aktif', label: 'Jumlah Loket', type: 'number', default: '1' },
  { key: 'deskripsi_bantuan', label: 'Deskripsi Bantuan', full: true },
  { key: 'nilai_per_penerima', label: 'Nilai per Penerima (Rp)', type: 'number' },
  { key: 'jumlah_target', label: 'Jumlah Target', type: 'number' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]

export default function AntrianPetugas() {
  const [events, setEvents] = useState([])
  const [tunggu, setTunggu] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [formErr, setFormErr] = useState('')
  const [loket, setLoket] = useState('1')
  const [laporan, setLaporan] = useState(null)
  const [lapLoading, setLapLoading] = useState(false)

  const aktif = events.find((e) => st(e) === 'AKTIF')
  const draft = events.filter((e) => st(e) === 'DRAFT')
  const lain = events.filter((e) => !['AKTIF', 'DRAFT'].includes(st(e)))

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('antrianEvents', { status: 'all' })
      const r = res.result || {}
      const list = Array.isArray(r) ? r : r.data || []
      setEvents(list)
    } catch (e) {
      setError(e.message || String(e))
      setEvents([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  useEffect(() => {
    if (!aktif?.ID) {
      setTunggu([])
      return
    }
    let cancelled = false
    async function muatTunggu() {
      try {
        const res = await api.moduleRead('antrianTunggu', { eventId: aktif.ID })
        if (cancelled) return
        const r = res.result || {}
        setTunggu(Array.isArray(r) ? r : r.data || [])
      } catch (_e) {
        if (!cancelled) setTunggu([])
      }
    }
    muatTunggu()
    const t = setInterval(muatTunggu, 5000)
    return () => {
      cancelled = true
      clearInterval(t)
    }
  }, [aktif?.ID])

  async function bukaLaporan(ev) {
    setLaporan({ event: ev })
    setLapLoading(true)
    try {
      const res = await api.moduleRead('antrianLaporan', { eventId: ev.ID })
      const r = res.result || {}
      setLaporan({ event: ev, data: r })
    } catch (e) {
      setLaporan({ event: ev, data: { success: false, message: e.message || String(e) } })
    } finally {
      setLapLoading(false)
    }
  }

  async function jalankan(fn, payload, pesan) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite(fn, payload)
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Aksi gagal')
      setNotice(r.message || pesan || 'Berhasil.')
      toastSuccess(r.message || pesan || 'Berhasil.')
      await muat()
      return true
    } catch (e) {
      setError(e.message || String(e))
      toastError(e.message || String(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  const dipanggil = tunggu.filter((x) => String(x.STATUS || '') === 'Dipanggil')
  const menunggu = tunggu.filter((x) => String(x.STATUS || '') === 'Menunggu')
  const dilewati = tunggu.filter((x) => String(x.STATUS || '') === 'Lewati')

  return (
    <div>
      <div className="filter-bar">
        <div className="filter-group">
          <label className="filter-label">Loket Saya</label>
          <select className="filter-select" value={loket} onChange={(e) => setLoket(e.target.value)}>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>Loket {n}</option>)}
          </select>
        </div>
        <div className="filter-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" type="button" onClick={() => { setFormErr(''); setFormOpen(true) }}>
            <i className="fas fa-plus"></i> Buat Event
          </button>
          <button className="btn btn-ghost" type="button" onClick={muat} disabled={loading || busy}>
            <i className={`fas ${loading ? 'fa-spinner fa-spin' : 'fa-sync-alt'}`}></i> Muat ulang
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => window.open(window.location.origin + window.location.pathname + '#/display', '_blank', 'noopener')}>
            <i className="fas fa-tv"></i> Buka Display
          </button>
        </div>
      </div>

      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      {loading && <div className="skeleton skeleton-card"></div>}

      {!loading && aktif && (
        <div className="card" style={{ marginBottom: 'var(--s-md)', borderLeft: '4px solid var(--success)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            <div>
              <span className="badge-soft green">AKTIF</span>
              <h3 style={{ margin: '6px 0 2px' }}>{aktif.NAMA_EVENT}</h3>
              <div className="muted" style={{ fontSize: '0.78rem' }}>
                {String(aktif.TANGGAL || '').slice(0, 10)} · Prefix {aktif.PREFIX || '-'} · {aktif.LOKET_AKTIF || 1} loket
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-ghost" type="button" onClick={() => bukaLaporan(aktif)}>
                <i className="fas fa-chart-bar"></i> Laporan
              </button>
              <button className="btn btn-ghost" type="button" disabled={busy} onClick={async () => {
                if (await confirmDialog({ title: 'Selesaikan Event', message: 'Selesaikan event antrian ini?', type: 'warning', confirmText: 'Ya, Selesaikan' })) {
                  jalankan('antrianSelesaiEvent', { id: aktif.ID })
                }
              }}>
                <i className="fas fa-flag-checkered"></i> Selesaikan Event
              </button>
            </div>
          </div>

          <div className="antrian-aksi">
            <button className="antrian-btn panggil" type="button" disabled={busy} onClick={() => jalankan('antrianPanggil', { eventId: aktif.ID, loket: Number(loket) || 1 })}>
              <i className="fas fa-bullhorn"></i><span>Panggil Selanjutnya</span>
            </button>
            <button className="antrian-btn" type="button" disabled={busy} onClick={() => jalankan('antrianAksi', { eventId: aktif.ID, aksi: 'panggil_ulang' })}>
              <i className="fas fa-rotate"></i><span>Panggil Ulang</span>
            </button>
            <button className="antrian-btn sukses" type="button" disabled={busy} onClick={() => jalankan('antrianAksi', { eventId: aktif.ID, aksi: 'selesai' })}>
              <i className="fas fa-check"></i><span>Selesai</span>
            </button>
            <button className="antrian-btn bahaya" type="button" disabled={busy} onClick={() => jalankan('antrianAksi', { eventId: aktif.ID, aksi: 'lewati' })}>
              <i className="fas fa-forward"></i><span>Lewati</span>
            </button>
          </div>

          <div className="stat-grid" style={{ marginTop: 'var(--s-md)' }}>
            <div className="card stat-card"><span className="stat-label">Dipanggil</span><strong>{dipanggil.length}</strong></div>
            <div className="card stat-card"><span className="stat-label">Menunggu</span><strong>{menunggu.length}</strong></div>
            <div className="card stat-card"><span className="stat-label">Dilewati</span><strong>{dilewati.length}</strong></div>
            <div className="card stat-card"><span className="stat-label">Total</span><strong>{tunggu.length}</strong></div>
          </div>

          {dipanggil.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: '0.9rem' }}>Sedang Dipanggil</h3>
              {dipanggil.map((x) => (
                <div className="activity" key={x.ID}>
                  <strong style={{ fontSize: '1.1rem' }}>{x.NOMOR}</strong> · {x.NAMA || '-'} · Loket {x.LOKET || '-'}
                </div>
              ))}
            </div>
          )}

          <div style={{ marginTop: 12 }}>
            <h3 style={{ fontSize: '0.9rem' }}>Daftar Menunggu</h3>
            {!menunggu.length && <p className="muted">Belum ada antrian menunggu.</p>}
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {menunggu.map((x) => (
                <div className="activity" key={x.ID} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div><strong>{x.NOMOR}</strong> · {x.NAMA || '-'}</div>
                  <button className="btn btn-ghost" type="button" style={{ padding: '2px 8px', minHeight: 26, fontSize: '0.72rem' }} disabled={busy} onClick={() => jalankan('antrianLewati', { id: x.ID })}>
                    Lewati
                  </button>
                </div>
              ))}
            </div>
          </div>

          {dilewati.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <h3 style={{ fontSize: '0.9rem' }}>Dilewati</h3>
              {dilewati.map((x) => (
                <div className="activity" key={x.ID} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div><strong>{x.NOMOR}</strong> · {x.NAMA || '-'}</div>
                  <button className="btn btn-ghost" type="button" style={{ padding: '2px 8px', minHeight: 26, fontSize: '0.72rem' }} disabled={busy} onClick={() => jalankan('antrianPanggilKembali', { id: x.ID })}>
                    Panggil Kembali
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!loading && !aktif && (
        <div className="alert-box info"><i className="fas fa-info-circle"></i> Tidak ada event antrian aktif. Aktifkan salah satu event draft di bawah.</div>
      )}

      {!loading && draft.length > 0 && (
        <div className="card" style={{ marginBottom: 'var(--s-md)' }}>
          <h3><i className="fas fa-hourglass-half"></i> Event Draft</h3>
          {draft.map((e) => (
            <div className="activity" key={e.ID} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div>
                <strong>{e.NAMA_EVENT}</strong>
                <div className="muted" style={{ fontSize: '0.75rem' }}>{String(e.TANGGAL || '').slice(0, 10)} · Prefix {e.PREFIX || '-'} · {e.LOKET_AKTIF || 1} loket</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-primary" type="button" style={{ padding: '4px 10px', minHeight: 30, fontSize: '0.75rem' }} disabled={busy} onClick={async () => {
                  if (await confirmDialog({ title: 'Aktifkan Event', message: `Aktifkan "${e.NAMA_EVENT}"? Event aktif lain akan diselesaikan otomatis.`, type: 'info', confirmText: 'Ya, Aktifkan' })) {
                    jalankan('antrianAktif', { id: e.ID })
                  }
                }}>
                  <i className="fas fa-play"></i> Aktifkan
                </button>
                <button className="btn btn-ghost" type="button" style={{ padding: '4px 10px', minHeight: 30, fontSize: '0.75rem' }} disabled={busy} onClick={async () => {
                  if (await confirmDialog({ title: 'Hapus Event', message: `Hapus event draft "${e.NAMA_EVENT}"?`, type: 'danger', confirmText: 'Ya, Hapus' })) {
                    jalankan('antrianHapus', { id: e.ID })
                  }
                }}>
                  <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && lain.length > 0 && (
        <div className="card">
          <h3><i className="fas fa-clock-rotate-left"></i> Event Selesai / Lainnya</h3>
          {lain.map((e) => (
            <div className="activity" key={e.ID} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <div>
                <strong>{e.NAMA_EVENT}</strong>
                <div className="muted" style={{ fontSize: '0.75rem' }}>{String(e.TANGGAL || '').slice(0, 10)} · {e.STATUS}</div>
              </div>
              <button className="btn btn-ghost btn-icon-only" type="button" title="Laporan" onClick={() => bukaLaporan(e)}>
                <i className="fas fa-chart-bar"></i>
              </button>
              <button className="btn btn-ghost btn-icon-only" type="button" disabled={busy} onClick={async () => {
                if (await confirmDialog({ title: 'Hapus Event', message: `Hapus event "${e.NAMA_EVENT}"?`, type: 'danger', confirmText: 'Ya, Hapus' })) {
                  jalankan('antrianHapus', { id: e.ID })
                }
              }}>
                <i className="fas fa-trash" style={{ color: 'var(--danger)' }}></i>
              </button>
            </div>
          ))}
        </div>
      )}

      {laporan && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setLaporan(null)}>
          <div className="modal-dialog" style={{ maxWidth: 760 }}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0 }}>Laporan Event</h3>
                <div className="muted" style={{ fontSize: '0.75rem' }}>{laporan.event?.NAMA_EVENT} · {String(laporan.event?.TANGGAL || '').slice(0, 10)}</div>
              </div>
              <button type="button" className="modal-close" onClick={() => setLaporan(null)}>&times;</button>
            </div>
            <div className="modal-body">
              {lapLoading && <div className="skeleton skeleton-card"></div>}
              {!lapLoading && laporan.data && laporan.data.success === false && <div className="alert-box err">{laporan.data.message}</div>}
              {!lapLoading && laporan.data && laporan.data.ringkasan && (
                <>
                  <div className="stat-grid" style={{ marginBottom: 10 }}>
                    <div className="card stat-card"><span className="stat-label">Total Diambil</span><strong>{Number(laporan.data.ringkasan.total_diambil || 0).toLocaleString('id-ID')}</strong></div>
                    <div className="card stat-card"><span className="stat-label">Hadir</span><strong style={{ color: 'var(--success)' }}>{Number(laporan.data.ringkasan.hadir || 0).toLocaleString('id-ID')}</strong></div>
                    <div className="card stat-card"><span className="stat-label">Belum Terlayani</span><strong style={{ color: 'var(--warning)' }}>{Number(laporan.data.ringkasan.belum_terlayani || 0).toLocaleString('id-ID')}</strong></div>
                    <div className="card stat-card"><span className="stat-label">Kehadiran</span><strong>{Number(laporan.data.ringkasan.persen_kehadiran || 0)}%</strong></div>
                  </div>
                  <div className="kv"><span>Rata-rata tunggu</span><strong>{Math.round(Number(laporan.data.ringkasan.rata_tunggu_detik || 0))} detik</strong></div>
                  <div className="kv"><span>Rata-rata layan</span><strong>{Math.round(Number(laporan.data.ringkasan.rata_layan_detik || 0))} detik</strong></div>
                </>
              )}
              {!lapLoading && Array.isArray(laporan.data?.peserta) && laporan.data.peserta.length > 0 && (
                <div className="table-wrapper" style={{ marginTop: 10 }}>
                  <table className="data-table">
                    <thead><tr><th>Nomor</th><th>Nama</th><th>Status</th><th>Loket</th></tr></thead>
                    <tbody>
                      {laporan.data.peserta.slice(0, 100).map((x, i) => (
                        <tr key={i}><td>{x.NOMOR}</td><td>{x.NAMA || '-'}</td><td>{x.STATUS || '-'}</td><td>{x.LOKET || '-'}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setLaporan(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      {formOpen && (
        <FormModal
          title="Buat Event Antrian"
          fields={EVENT_FIELDS}
          busy={busy}
          error={formErr}
          submitLabel="Simpan Event"
          onSubmit={async (v) => {
            setFormErr('')
            const ok = await jalankan('antrianBuat', { data: v })
            if (ok) setFormOpen(false)
            else setFormErr('Gagal menyimpan event.')
          }}
          onClose={() => setFormOpen(false)}
        />
      )}
    </div>
  )
}
