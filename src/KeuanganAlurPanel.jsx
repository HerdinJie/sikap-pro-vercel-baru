import { useCallback, useEffect, useState } from 'react'
import { api } from './api.js'
import { confirmDialog, promptDialog, toastError, toastSuccess } from './ui.jsx'

const SUBTABS = [
  { id: 'ringkasan', label: 'Ringkasan', icon: 'fas fa-gauge-high' },
  { id: 'dpa', label: 'DPA & Pagu', icon: 'fas fa-file-invoice-dollar' },
  { id: 'spp', label: 'Alur SPP & PJ', icon: 'fas fa-money-check-dollar' },
  { id: 'bku', label: 'BKU & Pembantu', icon: 'fas fa-book' },
  { id: 'lpj', label: 'LPJ / Semester', icon: 'fas fa-file-signature' },
  { id: 'rkk', label: 'Penarikan RKK', icon: 'fas fa-hand-holding-dollar' },
]

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')
const arr = (v) => (Array.isArray(v) ? v : Array.isArray(v?.data) ? v.data : [])
const tahunSekarang = new Date().getFullYear()

function StatusBadge({ status }) {
  const s = String(status || 'Belum')
  const cls = /ditolak|terlambat|masalah/i.test(s) ? 'red' : /disetujui|selesai|lengkap|sudah/i.test(s) ? 'green' : /diajukan|dilaporkan|diverifikasi|ditutup/i.test(s) ? 'gold' : ''
  return <span className={'badge-soft ' + cls}>{s}</span>
}

function Tabel({ columns, rows, empty = 'Belum ada data.' }) {
  if (!rows.length) return <p className="muted">{empty}</p>
  return (
    <div className="table-wrapper">
      <table>
        <thead><tr>{columns.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.ID || row.id || i}>
              {columns.map(([key, , render]) => (
                <td key={key}>{render ? render(row) : String(row[key] ?? '—')}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function KeuanganAlurPanel({ role = '' }) {
  const [sub, setSub] = useState('ringkasan')
  const [tahun, setTahun] = useState(tahunSekarang)
  const [loading, setLoading] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [state, setState] = useState({})

  const bisa = (...roles) => Boolean(role) && (role === 'ADMIN' || roles.includes(role))

  const muat = useCallback(async (target = sub, thn = tahun, skipCache = false) => {
    setLoading(true)
    setError('')
    setNotice('')
    try {
      const f = { tahun: thn }
      const opsi = skipCache ? { skipCache: true } : {}
      const R = async (k, filter = f) => {
        try { return (await api.moduleRead(k, filter, opsi)).result } catch (_e) { return null }
      }
      if (target === 'ringkasan') {
        const [bku, jatuh, akhir, lpj, sem, rkk, info, pajak] = await Promise.all([
          R('bkuStatus'), R('sppJatuhTempo'), R('laporanAkhirStatus'),
          R('lpjAkhir'), R('laporanSemester'), R('penarikanRKK'), R('infoPublik'), R('statusPajak'),
        ])
        setState((s) => ({ ...s, bku, jatuh, akhir, lpj, sem, rkk, info, pajak }))
      } else if (target === 'dpa') {
        // rabKegiatan (map lama) memuat SEMUA status DPA, bukan hanya yang sudah Disetujui seperti kegiatanSPP.
        const keg = await R('rabKegiatan', { tahun: thn, limit: 100 })
        const daftar = arr(keg).map((k) => ({
          id: k.ID, kode: k.KODE_KEGIATAN, nama: k.NAMA_KEGIATAN, status: k.STATUS,
        }))
        setState((s) => ({ ...s, keg: daftar, dpaInfo: null, dpaLog: [] }))
      } else if (target === 'spp') {
        const [spp, jatuh, akhir] = await Promise.all([R('spp', { tahun: thn, limit: 100 }), R('sppJatuhTempo'), R('laporanAkhirStatus')])
        setState((s) => ({ ...s, spp: arr(spp), jatuh, akhir, pemeriksaan: null }))
      } else if (target === 'bku') {
        const [bku, pembantu] = await Promise.all([R('bkuStatus'), R('bukuPembantu', { jenis: 'bank', tahun: thn })])
        setState((s) => ({ ...s, bku, pembantu }))
      } else if (target === 'lpj') {
        const [lpj, sem, info, lapPub] = await Promise.all([R('lpjAkhir'), R('laporanSemester'), R('infoPublik'), R('infoPublikLaporan')])
        setState((s) => ({ ...s, lpj, sem, info, lapPub }))
      } else if (target === 'rkk') {
        const rkk = await R('penarikanRKK')
        setState((s) => ({ ...s, rkk }))
      }
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sub, tahun])

  useEffect(() => { muat(sub, tahun) }, [muat, sub, tahun])

  async function jalankan(module, payload, pesan = 'Perubahan tersimpan.') {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = (await api.moduleWrite(module, payload)).result || {}
      if (res.success === false) throw new Error(res.message || 'Aksi ditolak backend')
      const msg = res.message || pesan
      setNotice(msg)
      toastSuccess(msg, 'Alur Keuangan')
      await muat(sub, tahun, true)
    } catch (e) {
      const msg = e.message || String(e)
      setError(msg)
      toastError(msg, 'Alur Keuangan')
    } finally {
      setBusy(false)
    }
  }

  async function pilihDpa(id) {
    setLoading(true)
    setError('')
    try {
      const [info, log] = await Promise.all([
        api.moduleRead('dpaInfo', { id, tahun }),
        api.moduleRead('dpaLog', { id, tahun }),
      ])
      setState((s) => ({ ...s, dpaPilih: id, dpaInfo: info.result, dpaLog: arr(log.result) }))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  async function pilihSpp(id) {
    setLoading(true)
    setError('')
    try {
      const res = await api.moduleRead('sppPemeriksaan', { id, tahun })
      setState((s) => ({ ...s, sppPilih: id, pemeriksaan: res.result }))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  async function gantiJenisPembantu(jenis) {
    setState((s) => ({ ...s, jenisPembantu: jenis }))
    setLoading(true)
    try {
      const res = await api.moduleRead('bukuPembantu', { jenis, tahun, bulan: Number(state.bulanPembantu || new Date().getMonth() + 1) })
      setState((s) => ({ ...s, pembantu: res.result }))
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  const dpaInfo = state.dpaInfo || {}
  const pemeriksaan = state.pemeriksaan || {}
  const statusDpa = String(dpaInfo.status || '')
  const bkuRows = arr(state.bku)
  const jatuhRows = arr(state.jatuh)
  const akhirRows = arr(state.akhir)
  const rkkRows = arr(state.rkk)

  return (
    <div style={{ display: 'grid', gap: 'var(--s-md)' }}>
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {SUBTABS.map((t) => (
            <button key={t.id} type="button" className={'btn ' + (sub === t.id ? 'btn-primary' : 'btn-secondary')} onClick={() => { setLoading(true); setSub(t.id) }}>
              <i className={t.icon}></i> {t.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Tahun</label>
          <input type="number" value={tahun} min="2020" max="2100" onChange={(e) => { setLoading(true); setTahun(Number(e.target.value) || tahunSekarang) }} style={{ width: 100 }} />
          <button type="button" className="btn btn-secondary" disabled={loading || busy} onClick={() => muat(sub, tahun, true)}>
            <i className="fas fa-rotate-right"></i> Muat ulang
          </button>
        </div>
      </div>

      {error && <div className="alert-box err" role="alert">{error}</div>}
      {notice && <div className="alert-box info" role="status">{notice}</div>}
      {loading && <div className="skeleton skeleton-card" aria-label="Memuat data keuangan" />}

      {!loading && sub === 'ringkasan' && (
        <>
          <div className="card">
            <h3>Ringkasan Alur &amp; Kewajiban Pelaporan {tahun}</h3>
            <p className="muted" style={{ fontSize: '0.85rem' }}>Status dihitung langsung dari data DPA, SPP, BKU, LPJ dan RKK di backend. Aksi tertentu memerlukan peran Kades atau Bendahara.</p>
            <div style={{ display: 'grid', gap: 10, gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}>
              {[
                ['Laporan BKU', `${bkuRows.filter((x) => x.terlambat).length} terlambat / ${bkuRows.length} bulan`, 'bku'],
                ['SPP Jatuh Tempo', `${jatuhRows.length} PJ belum selesai`, 'spp'],
                ['Laporan Akhir Kegiatan', `${akhirRows.length} kegiatan belum lapor`, 'spp'],
                ['LPJ Akhir Tahun', state.lpj?.success === false ? state.lpj.message : state.lpj ? 'Tersedia' : 'Belum ada', 'lpj'],
                ['Laporan Semester', state.sem?.success === false ? state.sem.message : state.sem ? 'Tersedia' : 'Belum ada', 'lpj'],
                ['Penarikan RKK', `${rkkRows.length} pengajuan`, 'rkk'],
                ['Info Publik', state.info?.success === false ? state.info.message : state.info ? 'TerKonfigurasi' : 'Belum diatur', 'lpj'],
                ['Mode Pajak SPP', state.pajak ? String(state.pajak.raw || state.pajak.mode || state.pajak.status || (typeof state.pajak === 'string' ? state.pajak : 'Aktif')) : '—', 'spp'],
              ].map(([label, nilai, target]) => (
                <button type="button" key={label} className="btn btn-ghost" style={{ justifyContent: 'space-between', textAlign: 'left', padding: 12 }} onClick={() => setSub(target)}>
                  <span><strong>{label}</strong><br /><span className="muted" style={{ fontSize: '0.82rem' }}>{nilai}</span></span>
                  <i className="fas fa-chevron-right"></i>
                </button>
              ))}
            </div>
          </div>
        </>
      )}

      {!loading && sub === 'dpa' && (
        <>
          <div className="card">
            <h3>Pilih Kegiatan (DPA) — {tahun}</h3>
            <select value={state.dpaPilih || ''} onChange={(e) => e.target.value && pilihDpa(e.target.value)} style={{ minWidth: 280, maxWidth: '100%' }}>
              <option value="">-- Pilih kegiatan --</option>
              {arr(state.keg).map((k) => <option key={k.id} value={k.id}>{k.kode} — {k.nama} ({k.status || 'Draft'})</option>)}
            </select>
            {!state.keg.length && <p className="muted">Belum ada kegiatan dengan DPA. Buat kegiatan di tab APBKam / RAB terlebih dahulu.</p>}
          </div>
          {dpaInfo.success && (
            <div className="card" style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
                <h3 style={{ margin: 0 }}>DPA ·Versi {dpaInfo.versi || 0}</h3>
                <StatusBadge status={statusDpa} />
                <span className="muted">Total {fmtRp(dpaInfo.total_dpa)} · Terpakai {fmtRp(dpaInfo.total_terpakai)} · Sisa {fmtRp(dpaInfo.total_sisa)}</span>
              </div>
              {Array.isArray(dpaInfo.masalah) && dpaInfo.masalah.length > 0 && (
                <div className="alert-box info">Validasi DPA: {dpaInfo.masalah.join(' | ')}</div>
              )}
              <Tabel
                columns={[['kode_rekening', 'Rekening'], ['dpa', 'Pagu DPA', (r) => fmtRp(r.dpa)], ['terpakai', 'Terpakai', (r) => fmtRp(r.terpakai)], ['sisa', 'Sisa', (r) => fmtRp(r.sisa)]]}
                rows={arr(dpaInfo.rekening)}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {bisa('OPERATOR', 'KAUR_KASI', 'SEKDES') && ['Draft', 'Ditolak'].includes(statusDpa) && (
                  <button className="btn btn-primary" disabled={busy} onClick={() => jalankan('ajukanDPA', { id: state.dpaPilih })}>Ajukan DPA</button>
                )}
                {bisa('SEKDES') && statusDpa === 'Diajukan' && (
                  <button className="btn btn-primary" disabled={busy} onClick={async () => {
                    const catatan = await promptDialog({ title: 'Verifikasi DPA', label: 'Catatan verifikasi', multiline: true })
                    if (catatan === null) return
                    jalankan('verifikasiDPA', { id: state.dpaPilih, catatan })
                  }}>Verifikasi (Sekdes)</button>
                )}
                {bisa('KADES') && statusDpa === 'Diverifikasi' && (
                  <button className="btn btn-primary" disabled={busy} onClick={async () => {
                    const catatan = await promptDialog({ title: 'Setujui DPA', label: 'Catatan persetujuan', multiline: true })
                    if (catatan === null) return
                    jalankan('setujuiDPA', { id: state.dpaPilih, catatan })
                  }}>Setujui (Kades)</button>
                )}
                {bisa('SEKDES', 'KADES') && ['Diajukan', 'Diverifikasi'].includes(statusDpa) && (
                  <button className="btn btn-danger" disabled={busy} onClick={async () => {
                    const catatan = await promptDialog({ title: 'Tolak DPA', label: 'Alasan penolakan (wajib)', multiline: true })
                    if (catatan === null) return
                    jalankan('tolakDPA', { id: state.dpaPilih, catatan })
                  }}>Tolak</button>
                )}
                {bisa('OPERATOR', 'KAUR_KASI', 'SEKDES') && statusDpa === 'Disetujui' && (
                  <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                    const alasan = await promptDialog({ title: 'Revisi DPA (DPPA)', label: 'Alasan revisi (wajib)', multiline: true })
                    if (alasan === null) return
                    jalankan('revisiDPA', { id: state.dpaPilih, alasan })
                  }}>Revisi (DPPA)</button>
                )}
                {bisa('OPERATOR', 'KAUR_KASI', 'SEKDES') && statusDpa === 'Disetujui' && (
                  <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                    const tglSelesai = await promptDialog({ title: 'Tandai Kegiatan Selesai', label: 'Tanggal selesai (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
                    if (tglSelesai === null) return
                    jalankan('selesaikanKegiatan', { id: state.dpaPilih, tglSelesai })
                  }}>Tandai Selesai</button>
                )}
                {statusDpa === 'Disetujui' && (
                  <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                    const tglLapor = await promptDialog({ title: 'Laporan Akhir Kegiatan', label: 'Tanggal lapor (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
                    if (tglLapor === null) return
                    const catatan = await promptDialog({ title: 'Laporan Akhir Kegiatan', label: 'Catatan', multiline: true })
                    if (catatan === null) return
                    jalankan('laporAkhirKegiatan', { id: state.dpaPilih, tglLapor, catatan })
                  }}>Lapor Akhir</button>
                )}
              </div>
              {!bisa('KADES') && statusDpa === 'Diverifikasi' && <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>Persetujuan akhir memerlukan peran KADES.</p>}
              <h4>Riwayat DPA</h4>
              <Tabel columns={[['waktu', 'Waktu'], ['aksi', 'Aksi'], ['user', 'Pelaku'], ['catatan', 'Catatan']]} rows={state.dpaLog} empty="Belum ada riwayat." />
            </div>
          )}
          {dpaInfo.success === false && <div className="alert-box err">{dpaInfo.message}</div>}
        </>
      )}

      {!loading && sub === 'spp' && (
        <>
          <div className="card">
            <h3>Pemeriksaan SPP &amp; Pertanggungjawaban</h3>
            <select value={state.sppPilih || ''} onChange={(e) => e.target.value && pilihSpp(e.target.value)} style={{ minWidth: 280, maxWidth: '100%' }}>
              <option value="">-- Pilih SPP --</option>
              {arr(state.spp).map((s) => <option key={s.ID || s.id} value={s.ID || s.id}>{s.NO_SPP || s.ID} — {s.URAIAN || ''} ({s.STATUS || ''})</option>)}
            </select>
            {pemeriksaan.success && (
              <div style={{ marginTop: 12 }}>
                <StatusBadge status={pemeriksaan.lengkap ? 'Lengkap' : `${pemeriksaan.jumlah_masalah} masalah`} />
                <Tabel
                  columns={[['pesan', 'Pemeriksaan'], ['solusi', 'Solusi']]}
                  rows={arr(pemeriksaan.daftar).map((x, i) => ({ ...x, solusi: x.ok ? '—' : x.solusi || '—' }))}
                  empty="Tidak ada daftar pemeriksaan."
                />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                  {bisa('OPERATOR', 'KAUR_KASI', 'SEKDES') && (
                    <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                      const jenis = await promptDialog({ title: 'Atur Pelaksanaan SPP', label: 'Jenis pengadaan: Swakelola atau Penyedia', defaultValue: 'Swakelola' })
                      if (jenis === null) return
                      if (!['Swakelola', 'Penyedia'].includes(jenis.trim())) {
                        setError('Jenis pengadaan harus Swakelola atau Penyedia.')
                        return
                      }
                      const laporan = await promptDialog({ title: 'Atur Pelaksanaan SPP', label: 'Laporan pelaksanaan', multiline: true })
                      if (laporan === null) return
                      jalankan('aturPelaksanaanSPP', { id: state.sppPilih, jenis, laporan })
                    }}>Atur Pelaksanaan</button>
                  )}
                  {bisa('OPERATOR', 'KAUR_KASI', 'SEKDES') && (
                    <button className="btn btn-primary" disabled={busy} onClick={async () => {
                      const realisasi = await promptDialog({ title: 'Pertanggungjawabkan SPP', label: 'Nominal realisasi (angka)' })
                      if (realisasi === null) return
                      const tglBukti = await promptDialog({ title: 'Pertanggungjawabkan SPP', label: 'Tanggal bukti (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
                      if (tglBukti === null) return
                      const catatan = await promptDialog({ title: 'Pertanggungjawabkan SPP', label: 'Catatan', multiline: true })
                      if (catatan === null) return
                      jalankan('pertanggungjawabkanSPP', { id: state.sppPilih, realisasi, tglBukti, catatan })
                    }}>Pertanggungjawabkan</button>
                  )}
                  {bisa('SEKDES') && (
                    <button className="btn btn-primary" disabled={busy} onClick={async () => {
                      const setuju = await confirmDialog({ title: 'Periksa PJ SPP', message: 'Setujui pertanggungjawaban SPP ini?', confirmText: 'Setujui' })
                      if (!setuju) return
                      const catatan = await promptDialog({ title: 'Periksa PJ SPP', label: 'Catatan pemeriksaan', multiline: true })
                      if (catatan === null) return
                      jalankan('periksaPJSPP', { id: state.sppPilih, setuju: true, catatan })
                    }}>Periksa &amp; Setujui PJ</button>
                  )}
                </div>
              </div>
            )}
            {pemeriksaan.success === false && <div className="alert-box err" style={{ marginTop: 12 }}>{pemeriksaan.message}</div>}
          </div>
          <div className="card">
            <h3>SPP Jatuh Tempo Pertanggungjawaban</h3>
            <Tabel
              columns={[['no_spp', 'No SPP'], ['uraian', 'Uraian'], ['nominal', 'Nominal', (r) => fmtRp(r.nominal)], ['batas', 'Batas'], ['sisa_hari_kerja', 'Sisa hari kerja', (r) => <StatusBadge status={r.terlambat ? 'Terlambat' : String(r.sisa_hari_kerja ?? '—')} />]]}
              rows={jatuhRows}
            />
          </div>
          <div className="card">
            <h3>Laporan Akhir Kegiatan Belum Disampaikan</h3>
            <Tabel columns={[['nama', 'Kegiatan'], ['selesai', 'Selesai'], ['batas', 'Batas'], ['sisa_hari', 'Sisa hari', (r) => <StatusBadge status={r.terlambat ? 'Terlambat' : String(r.sisa_hari ?? '—')} />]]} rows={akhirRows} />
          </div>
        </>
      )}

      {!loading && sub === 'bku' && (
        <>
          <div className="card">
            <h3>Status Laporan BKU Bulanan {tahun}</h3>
            <Tabel
              columns={[
                ['nama', 'Bulan'],
                ['status', 'Status', (r) => <StatusBadge status={r.status} />],
                ['batas_lapor', 'Batas lapor'],
                ['saldo_akhir', 'Saldo akhir', (r) => r.saldo_akhir === '' ? '—' : fmtRp(r.saldo_akhir)],
                ['aksi', 'Aksi', (r) => {
                  const bln = r.bulan
                  return (
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      {bisa('BENDAHARA', 'KAUR_KEU') && ['Belum', 'Dikembalikan'].includes(r.status) && r.buku_ditutup && (
                        <button className="btn btn-secondary" disabled={busy} onClick={() => jalankan('laporBKUBulanan', { tahun, bulan: bln, catatan: '' })}>Laporkan</button>
                      )}
                      {bisa('SEKDES') && r.status === 'Dilaporkan' && (
                        <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                          const catatan = await promptDialog({ title: 'Verifikasi BKU', label: 'Catatan', multiline: true })
                          if (catatan === null) return
                          jalankan('verifikasiBKUBulanan', { tahun, bulan: bln, setuju: true, catatan })
                        }}>Verifikasi</button>
                      )}
                      {bisa('KADES') && r.status === 'Diverifikasi' && (
                        <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                          const catatan = await promptDialog({ title: 'Setujui BKU', label: 'Catatan', multiline: true })
                          if (catatan === null) return
                          jalankan('setujuiBKUBulanan', { tahun, bulan: bln, setuju: true, catatan })
                        }}>Setujui</button>
                      )}
                    </div>
                  )
                }],
              ]}
              rows={bkuRows}
            />
          </div>
          <div className="card">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>{state.pembantu?.judul || 'Buku Pembantu'}</h3>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {[['bank', 'Bank'], ['sumber', 'Sumber Dana'], ['panjar', 'Panjar']].map(([k, label]) => (
                  <button key={k} type="button" className={'btn ' + ((state.jenisPembantu || 'bank') === k ? 'btn-primary' : 'btn-secondary')} onClick={() => gantiJenisPembantu(k)}>{label}</button>
                ))}
                <select value={state.bulanPembantu || new Date().getMonth() + 1} onChange={(e) => {
                  const bulan = Number(e.target.value)
                  setState((s) => ({ ...s, bulanPembantu: bulan }))
                  api.moduleRead('bukuPembantu', { jenis: state.jenisPembantu || 'bank', tahun, bulan }).then((r) => setState((s) => ({ ...s, pembantu: r.result }))).catch((err) => setError(err.message))
                }}>
                  {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][i]}</option>)}
                </select>
              </div>
            </div>
            <Tabel
              columns={[
                ['tanggal', 'Tanggal'], ['no_bukti', 'No Bukti'], ['uraian', 'Uraian'],
                ['penerimaan', 'Penerimaan', (r) => r.penerimaan !== undefined ? fmtRp(r.penerimaan) : '—'],
                ['pengeluaran', 'Pengeluaran', (r) => r.pengeluaran !== undefined ? fmtRp(r.pengeluaran) : '—'],
                ['saldo', 'Saldo', (r) => r.saldo !== undefined ? fmtRp(r.saldo) : '—'],
              ]}
              rows={arr(state.pembantu?.baris)}
            />
            {state.pembantu?.total && (
              <p className="muted">Total penerimaan {fmtRp(state.pembantu.total.penerimaan)} · pengeluaran {fmtRp(state.pembantu.total.pengeluaran)} · saldo {fmtRp(state.pembantu.total.saldo)}</p>
            )}
            {bisa('BENDAHARA', 'KAUR_KEU') && (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
                <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                  const jenis_pajak = await promptDialog({ title: 'Setoran Pajak', label: 'Jenis pajak (PPN / PPh 22 / PPh 23 / PPh 4(2))', defaultValue: 'PPN' })
                  if (jenis_pajak === null) return
                  const nominal = await promptDialog({ title: 'Setoran Pajak', label: 'Nominal setor (angka)' })
                  if (nominal === null) return
                  const ntpn = await promptDialog({ title: 'Setoran Pajak', label: 'NTPN / nomor bukti setor (wajib)' })
                  if (ntpn === null) return
                  const tanggal = await promptDialog({ title: 'Setoran Pajak', label: 'Tanggal setor (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
                  if (tanggal === null) return
                  const keterangan = await promptDialog({ title: 'Setoran Pajak', label: 'Keterangan (opsional)' })
                  if (keterangan === null) return
                  jalankan('catatSetoranPajak', { jenis_pajak, nominal, ntpn, tanggal, keterangan })
                }}>Catat Setoran Pajak</button>
                <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                  const id = await promptDialog({ title: 'Pengembalian Panjar', label: 'ID SPP swakelola' })
                  if (id === null || !id.trim()) return
                  const tanggal = await promptDialog({ title: 'Pengembalian Panjar', label: 'Tanggal kembali (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
                  if (tanggal === null) return
                  jalankan('catatPengembalianPanjar', { id, tanggal })
                }}>Catat Pengembalian Panjar</button>
              </div>
            )}
          </div>
        </>
      )}

      {!loading && sub === 'lpj' && (
        <>
          <div className="card">
            <h3>LPJ Akhir Tahun &amp; Laporan Semester {tahun}</h3>
            <p className="muted">LPJ: {state.lpj?.batas || '—'} · Semester: {state.sem?.batas || '—'}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {bisa('SEKDES') && (
                <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                  const teks = await promptDialog({ title: 'Catatan Laporan Keuangan (CaLK)', label: 'Isi CaLK', multiline: true })
                  if (teks === null) return
                  jalankan('simpanCaLK', { tahun, teks })
                }}>Simpan CaLK</button>
              )}
              {bisa('SEKDES', 'KADES') && (
                <button className="btn btn-primary" disabled={busy} onClick={async () => {
                  const no_surat = await promptDialog({ title: 'Penyampaian LPJ', label: 'Nomor surat pengantar ke Camat (wajib)' })
                  if (no_surat === null) return
                  const no_perkam = await promptDialog({ title: 'Penyampaian LPJ', label: 'Nomor Peraturan Kampung LPJ (wajib)' })
                  if (no_perkam === null) return
                  const tanggal = await promptDialog({ title: 'Penyampaian LPJ', label: `Tanggal surat setelah 31 Des ${tahun} (YYYY-MM-DD)`, defaultValue: `${tahun + 1}-01-15` })
                  if (tanggal === null) return
                  const catatan = await promptDialog({ title: 'Penyampaian LPJ', label: 'Catatan (opsional)', multiline: true })
                  if (catatan === null) return
                  jalankan('catatPenyampaianLPJ', { tahun, no_surat, no_perkam, tanggal, catatan })
                }}>Catat Penyampaian LPJ</button>
              )}
              {bisa('SEKDES', 'KADES') && (
                <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                  const no_surat = await promptDialog({ title: 'Penyampaian Semester', label: 'Nomor surat pengantar ke Camat (wajib)' })
                  if (no_surat === null) return
                  const tanggal = await promptDialog({ title: 'Penyampaian Semester', label: 'Tanggal surat setelah 30 Juni (YYYY-MM-DD)', defaultValue: `${tahun}-07-05` })
                  if (tanggal === null) return
                  const catatan = await promptDialog({ title: 'Penyampaian Semester', label: 'Catatan (opsional)', multiline: true })
                  if (catatan === null) return
                  jalankan('catatPenyampaianSemester', { tahun, no_surat, tanggal, catatan })
                }}>Catat Penyampaian Semester</button>
              )}
              {bisa('SEKDES', 'KADES') && (
                <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                  const semester = await confirmDialog({ title: 'Info Publik', message: `Terbitkan laporan semester I ${tahun} ke info publik?`, confirmText: 'Ya, terbitkan' })
                  const lpj = await confirmDialog({ title: 'Info Publik', message: `Terbitkan LPJ ${tahun} ke info publik?`, confirmText: 'Ya, terbitkan' })
                  const alamat_pengaduan = (semester || lpj)
                    ? await promptDialog({ title: 'Info Publik', label: 'Alamat pengaduan masyarakat (wajib bila ada laporan diterbitkan)', multiline: true })
                    : ''
                  if ((semester || lpj) && alamat_pengaduan === null) return
                  jalankan('aturInfoPublik', { tahun, semester, lpj, alamat_pengaduan })
                }}>Atur Info Publik</button>
              )}
            </div>
            {state.info && <p className="muted" style={{ marginTop: 10 }}>
              Info publik {tahun}: {state.info.terbit?.semester ? 'Semester I' : ''}{state.info.terbit?.semester && state.info.terbit?.lpj ? ' + ' : ''}{state.info.terbit?.lpj ? 'LPJ' : ''}{!state.info.terbit?.semester && !state.info.terbit?.lpj ? 'belum diterbitkan' : ''}
              {state.info.catatan?.length ? ' · ' + state.info.catatan.join(' ') : ''}
            </p>}
            {state.lapPub && <p className="muted">{String(state.lapPub.message || state.lapPub.status || '')}</p>}
          </div>
        </>
      )}

      {!loading && sub === 'rkk' && (
        <div className="card">
          <h3>Penarikan RKK {tahun}</h3>
          <Tabel
            columns={[
              ['id', 'ID'], ['status', 'Status', (r) => <StatusBadge status={r.status} />],
              ['tanggal', 'Tanggal'], ['nominal', 'Nominal', (r) => r.nominal !== undefined ? fmtRp(r.nominal) : '—'],
              ['aksi', 'Aksi', (r) => (
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                  {bisa('SEKDES') && r.status === 'Diajukan' && (
                    <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                      const pendamping = await promptDialog({ title: 'Verifikasi Pendamping', label: 'Nama Pendamping Kecamatan (wajib)' })
                      if (pendamping === null) return
                      const no_surat = await promptDialog({ title: 'Verifikasi Pendamping', label: 'Nomor surat/berita acara verifikasi (wajib)' })
                      if (no_surat === null) return
                      const catatan = await promptDialog({ title: 'Verifikasi Pendamping', label: 'Catatan (opsional)', multiline: true })
                      if (catatan === null) return
                      jalankan('verifikasiPendamping', { id: r.id || r.ID, setuju: true, pendamping, no_surat, catatan })
                    }}>Verifikasi Pendamping</button>
                  )}
                  {bisa('SEKDES') && r.status === 'Diverifikasi Pendamping' && (
                    <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                      const nama_camat = await promptDialog({ title: 'Persetujuan Camat', label: 'Nama Camat (wajib)' })
                      if (nama_camat === null) return
                      const no_surat = await promptDialog({ title: 'Persetujuan Camat', label: 'Nomor surat persetujuan Camat (wajib)' })
                      if (no_surat === null) return
                      const catatan = await promptDialog({ title: 'Persetujuan Camat', label: 'Catatan (opsional)', multiline: true })
                      if (catatan === null) return
                      jalankan('setujuiPenarikanCamat', { id: r.id || r.ID, setuju: true, nama_camat, no_surat, catatan })
                    }}>Setujui Camat</button>
                  )}
                  {bisa('BENDAHARA', 'KAUR_KEU') && (
                    <button className="btn btn-secondary" disabled={busy} onClick={async () => {
                      const tanggal = await promptDialog({ title: 'Pencairan RKK', label: 'Tanggal cair (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
                      if (tanggal === null) return
                      jalankan('catatPencairanRKK', { id: r.id || r.ID, tanggal })
                    }}>Catat Cair</button>
                  )}
                </div>
              )],
            ]}
            rows={rkkRows}
          />
          {bisa('BENDAHARA', 'KAUR_KEU') && (
            <button className="btn btn-primary" style={{ marginTop: 10 }} disabled={busy} onClick={async () => {
              const nominal = await promptDialog({ title: 'Ajukan Penarikan RKK', label: 'Nominal penarikan (angka)' })
              if (nominal === null) return
              const uraian = await promptDialog({ title: 'Ajukan Penarikan RKK', label: 'Tujuan penarikan / uraian (wajib)', multiline: true })
              if (uraian === null) return
              const tanggal = await promptDialog({ title: 'Ajukan Penarikan RKK', label: 'Tanggal pengajuan (YYYY-MM-DD)', defaultValue: new Date().toISOString().slice(0, 10) })
              if (tanggal === null) return
              jalankan('ajukanPenarikanRKK', { nominal, uraian, tanggal })
            }}>Ajukan Penarikan RKK</button>
          )}
        </div>
      )}
    </div>
  )
}
