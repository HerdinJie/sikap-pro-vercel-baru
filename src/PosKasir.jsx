import { useEffect, useMemo, useRef, useState } from 'react'
import { api } from './api.js'
import { cetakStruk } from './struk.js'
import { promptDialog } from './ui.jsx'

const fmtRp = (n) => 'Rp ' + (Number(n) || 0).toLocaleString('id-ID')

export default function PosKasir() {
  const [katalog, setKatalog] = useState([])
  const [sesi, setSesi] = useState(null)
  const [units, setUnits] = useState([])
  const [cart, setCart] = useState([])
  const [cari, setCari] = useState('')
  const [metode, setMetode] = useState('Tunai')
  const [catatan, setCatatan] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [hasil, setHasil] = useState(null)
  const [unitPilih, setUnitPilih] = useState('')
  const [tutupOpen, setTutupOpen] = useState(false)
  const [uangFisik, setUangFisik] = useState('')
  const [bukti, setBukti] = useState(null)
  const [waBusy, setWaBusy] = useState(false)
  const [scanBusy, setScanBusy] = useState(false)
  const fileProdukRef = useRef(null)
  const fileStrukRef = useRef(null)

  async function muat() {
    setLoading(true)
    setError('')
    try {
      const [k, s, u] = await Promise.all([
        api.moduleRead('katalog'),
        api.moduleRead('sesiKasirAktif'),
        api.moduleRead('bumdesUnit', { limit: 999 }),
      ])
      const kList = Array.isArray(k.result) ? k.result : k.result?.data || []
      setKatalog(kList.filter((p) => String(p.STATUS || 'Aktif').toLowerCase() === 'aktif'))
      const sr = s.result || {}
      const ses = sr.data || sr.sesi || (sr.ID ? sr : null)
      setSesi(ses && ses.ID ? ses : null)
      const uList = Array.isArray(u.result) ? u.result : u.result?.data || []
      setUnits(uList)
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    muat()
  }, [])

  const produkTampil = useMemo(() => {
    const q = cari.toLowerCase().trim()
    if (!q) return katalog
    return katalog.filter((p) => String(p.NAMA_PRODUK || '').toLowerCase().includes(q))
  }, [katalog, cari])

  const total = cart.reduce((s, c) => s + c.harga * c.qty, 0)

  function tambah(p) {
    const stok = Number(p.STOK) || 0
    if (stok <= 0) return
    setCart((c) => {
      const ada = c.find((x) => String(x.id) === String(p.ID))
      if (ada) {
        if (ada.qty >= stok) return c
        return c.map((x) => (x.id === ada.id ? { ...x, qty: x.qty + 1 } : x))
      }
      return [...c, { id: p.ID, nama: p.NAMA_PRODUK, harga: Number(p.HARGA) || 0, qty: 1, stok }]
    })
  }

  function ubahQty(id, delta) {
    setCart((c) =>
      c
        .map((x) => (x.id === id ? { ...x, qty: Math.min(x.stok, Math.max(0, x.qty + delta)) } : x))
        .filter((x) => x.qty > 0),
    )
  }

  async function bukaSesi() {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('bukaKasir', { unitId: unitPilih })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal membuka sesi')
      setNotice(r.message || 'Sesi kasir dibuka.')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function tutupSesi() {
    if (!sesi) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('tutupKasir', {
        sessionId: sesi.ID,
        uangFisikAktual: Number(uangFisik) || 0,
        catatan: '',
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menutup sesi')
      setNotice(r.message || 'Sesi kasir ditutup.')
      setTutupOpen(false)
      setUangFisik('')
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  async function bayar() {
    if (!cart.length) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const payload = {
        items: cart.map((c) => ({ id: c.id, nama: c.nama, harga: c.harga, qty: c.qty })),
        metode,
        catatan,
      }
      if (bukti?.base64) {
        payload.buktiBayarBase64 = bukti.base64
        payload.buktiBayarName = bukti.name
        payload.buktiBayarMime = bukti.mime
      }
      const res = await api.moduleWrite('transaksiKasir', { payload })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Transaksi gagal')
      setHasil(r)
      setCart([])
      setCatatan('')
      setBukti(null)
      await muat()
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setBusy(false)
    }
  }

  function pilihBukti(ev) {
    const file = ev.target.files?.[0]
    ev.target.value = ''
    if (!file) return
    if (file.size > 1024 * 1024) {
      setError('Bukti bayar maksimal 1 MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = String(reader.result || '')
      setBukti({ base64: dataUrl.split(',')[1], name: file.name, mime: file.type || 'image/jpeg' })
      setError('')
    }
    reader.readAsDataURL(file)
  }

  async function scan(mode, file) {
    if (!file) return
    setScanBusy(true)
    setError('')
    setNotice('')
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const fr = new FileReader()
        fr.onload = () => resolve(String(fr.result || ''))
        fr.onerror = () => reject(new Error('Gagal membaca file'))
        fr.readAsDataURL(file)
      })
      const res = await api.moduleWrite(mode === 'produk' ? 'scanProdukPOS' : 'scanStrukPOS', {
        base64Data: dataUrl.split(',')[1],
        mimeType: file.type || 'image/jpeg',
      })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'AI gagal membaca gambar')
      const cocok = (nm) => {
        const q = String(nm || '').toLowerCase().trim()
        if (!q) return null
        return katalog.find((p) => {
          const pn = String(p.NAMA_PRODUK || '').toLowerCase()
          return pn.includes(q) || q.includes(pn)
        }) || null
      }
      if (mode === 'produk') {
        const nama = r.nama || r.nama_produk || ''
        const found = cocok(nama)
        if (found) {
          tambah(found)
          setNotice(`Produk dikenali: ${found.NAMA_PRODUK} → masuk keranjang.`)
        } else {
          setNotice(`Produk terdeteksi: ${nama || '-'} (tidak ada di katalog).`)
        }
      } else {
        const items = Array.isArray(r.items) ? r.items : Array.isArray(r.data) ? r.data : []
        let n = 0
        items.forEach((it) => {
          const found = cocok(it.nama || it.NAMA)
          if (!found) return
          const qty = Math.max(1, Number(it.qty) || 1)
          for (let i = 0; i < qty; i++) tambah(found)
          n++
        })
        setNotice(`${n} item dari struk dimasukkan ke keranjang.`)
      }
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setScanBusy(false)
    }
  }

  async function perintahSuara() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setError('Browser ini tidak mendukung pengenalan suara.')
      return
    }
    const rec = new SR()
    rec.lang = 'id-ID'
    rec.interimResults = false
    rec.maxAlternatives = 1
    setScanBusy(true)
    setError('')
    setNotice('')
    rec.onresult = async (ev) => {
      const teks = String(ev.results?.[0]?.[0]?.transcript || '').trim()
      try {
        const res = await api.moduleWrite('perintahSuara', { teks })
        const r = res.result || {}
        if (r.success === false) throw new Error(r.message || 'Perintah tidak dikenali')
        const prod = r.produk || {}
        const cocok =
          katalog.find((x) => String(x.ID) === String(prod.id || prod.ID)) ||
          katalog.find((x) => String(x.NAMA_PRODUK).toLowerCase() === String(prod.nama || '').toLowerCase())
        if (!cocok) throw new Error(`Produk "${prod.nama || '-'}" tidak ditemukan di katalog halaman ini.`)
        const qty = Math.max(1, Number(r.qty) || 1)
        for (let i = 0; i < qty; i++) tambah(cocok)
        setNotice(`"${teks}" → ${qty}× ${cocok.NAMA_PRODUK}`)
      } catch (e) {
        setError(e.message || String(e))
      } finally {
        setScanBusy(false)
      }
    }
    rec.onerror = () => { setScanBusy(false); setError('Gagal mendengar suara. Coba lagi.') }
    rec.onend = () => setScanBusy(false)
    rec.start()
  }

  async function cetakHasil() {
    const trxId = hasil?.trxId || hasil?.ID
    if (!trxId) return
    try {
      const res = await api.moduleRead('detailKasir', { id: trxId })
      const r = res.result || {}
      cetakStruk(r.header || { ID_TRANSAKSI: trxId, TOTAL: hasil?.total }, r.items || [])
    } catch (e) {
      setError('Gagal memuat detail struk: ' + (e.message || e))
    }
  }

  async function kirimStrukWA() {
    const trxId = hasil?.trxId || hasil?.ID
    if (!trxId) return
    const nomor = await promptDialog({ title: 'Kirim Struk WhatsApp', label: 'Nomor WhatsApp tujuan', placeholder: '08xxxxxxxxxx' })
    if (!nomor || !nomor.trim()) return
    setWaBusy(true)
    setError('')
    setNotice('')
    try {
      const res = await api.moduleWrite('kirimStrukWA', { id: trxId, noWaTujuan: nomor.trim() })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal mengirim struk')
      setNotice(r.message || 'Struk dikirim ke WhatsApp.')
    } catch (e) {
      setError(e.message || String(e))
    } finally {
      setWaBusy(false)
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

  return (
    <div className="pos-shell">
      {error && <div className="alert-box err"><i className="fas fa-triangle-exclamation"></i> {error}</div>}
      {notice && <div className="alert-box info"><i className="fas fa-circle-check"></i> {notice}</div>}

      {hasil && (
        <div className="card" style={{ borderLeft: '4px solid var(--success)', marginBottom: 'var(--s-md)' }}>
          <h3><i className="fas fa-check-circle" style={{ color: 'var(--success)' }}></i> Transaksi Berhasil</h3>
          <div className="kv"><span>ID Transaksi</span><strong>{hasil.trxId || hasil.ID || '-'}</strong></div>
          <div className="kv"><span>Total</span><strong>{fmtRp(hasil.total)}</strong></div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" type="button" onClick={cetakHasil}>
              <i className="fas fa-print"></i> Cetak Struk
            </button>
            <button className="btn btn-ghost" type="button" onClick={kirimStrukWA} disabled={waBusy}>
              {waBusy ? <><i className="fas fa-spinner fa-spin"></i> Mengirim…</> : <><i className="fab fa-whatsapp"></i> Kirim WA</>}
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => setHasil(null)}>Tutup</button>
          </div>
        </div>
      )}

      {!sesi ? (
        <div className="card">
          <h3><i className="fas fa-cash-register"></i> Buka Sesi Kasir</h3>
          <p className="muted">Kasir harus dibuka sebelum transaksi. Pilih unit BUMDes, atau kosongkan untuk Mode Warung Umum.</p>
          <div className="form-grid">
            <div className="form-field full">
              <label>Unit Usaha (opsional)</label>
              <select value={unitPilih} onChange={(e) => setUnitPilih(e.target.value)}>
                <option value="">Warung Umum (tanpa unit)</option>
                {units.map((u) => <option key={u.ID} value={u.ID}>{u.NAMA_UNIT}</option>)}
              </select>
            </div>
          </div>
          <button className="btn btn-primary" type="button" onClick={bukaSesi} disabled={busy} style={{ marginTop: 12 }}>
            {busy ? <><i className="fas fa-spinner fa-spin"></i> Membuka…</> : <><i className="fas fa-play"></i> Buka Sesi</>}
          </button>
        </div>
      ) : (
        <>
          <div className="pos-session-bar">
            <div>
              <strong><i className="fas fa-circle" style={{ color: 'var(--success)', fontSize: '0.6rem' }}></i> Sesi Kasir Aktif</strong>
              <div className="muted" style={{ fontSize: '0.75rem' }}>
                {sesi.KASIR || '-'} · {sesi.UNIT_ID ? `Unit ${sesi.UNIT_ID}` : 'Warung Umum'} · {sesi.JAM_BUKA ? String(sesi.JAM_BUKA).slice(0, 16) : ''}
              </div>
            </div>
            <button className="btn btn-ghost" type="button" onClick={() => setTutupOpen(true)}>
              <i className="fas fa-lock"></i> Tutup Kasir
            </button>
          </div>

          <div className="pos-grid">
            <div className="card">
              <div className="filter-bar" style={{ marginBottom: 12 }}>
                <div className="filter-group grow">
                  <label className="filter-label">Cari Produk</label>
                  <input className="filter-input" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Nama produk…" />
                </div>
                <div className="filter-actions" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-ghost" type="button" disabled={scanBusy} onClick={() => fileProdukRef.current && fileProdukRef.current.click()}>
                    <i className={`fas ${scanBusy ? 'fa-spinner fa-spin' : 'fa-camera'} `}></i> Scan Produk
                  </button>
                  <button className="btn btn-ghost" type="button" disabled={scanBusy} onClick={perintahSuara}>
                    <i className={`fas ${scanBusy ? 'fa-spinner fa-spin' : 'fa-microphone'}`}></i> Perintah Suara
                  </button>
                  <button className="btn btn-ghost" type="button" disabled={scanBusy} onClick={() => fileStrukRef.current && fileStrukRef.current.click()}>
                    <i className={`fas ${scanBusy ? 'fa-spinner fa-spin' : 'fa-receipt'} `}></i> Scan Struk
                  </button>
                  <input ref={fileProdukRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { scan('produk', e.target.files?.[0]); e.target.value = '' }} />
                  <input ref={fileStrukRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { scan('struk', e.target.files?.[0]); e.target.value = '' }} />
                </div>
              </div>
              <div className="pos-produk-grid">
                {!produkTampil.length && <p className="muted">Tidak ada produk aktif.</p>}
                {produkTampil.map((p) => {
                  const stok = Number(p.STOK) || 0
                  return (
                    <button
                      key={p.ID}
                      type="button"
                      className={`pos-produk ${stok <= 0 ? 'habis' : ''}`}
                      disabled={stok <= 0}
                      onClick={() => tambah(p)}
                    >
                      <span className="pos-produk-nama">{p.NAMA_PRODUK}</span>
                      <span className="pos-produk-harga">{fmtRp(p.HARGA)}</span>
                      <span className={`badge-soft ${stok <= 0 ? 'red' : stok <= 5 ? 'gold' : 'green'}`}>
                        {stok <= 0 ? 'HABIS' : `Stok ${stok}`}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="card pos-keranjang">
              <h3><i className="fas fa-basket-shopping"></i> Keranjang</h3>
              {!cart.length && <p className="muted">Belum ada item. Klik produk di kiri.</p>}
              {cart.map((c) => (
                <div className="pos-item" key={c.id}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="pos-item-nama">{c.nama}</div>
                    <div className="muted" style={{ fontSize: '0.72rem' }}>{fmtRp(c.harga)} × {c.qty}</div>
                  </div>
                  <div className="pos-qty">
                    <button type="button" onClick={() => ubahQty(c.id, -1)}>−</button>
                    <span>{c.qty}</span>
                    <button type="button" onClick={() => ubahQty(c.id, 1)}>+</button>
                  </div>
                  <strong style={{ minWidth: 84, textAlign: 'right' }}>{fmtRp(c.harga * c.qty)}</strong>
                </div>
              ))}

              <div className="pos-total">
                <span>Total</span>
                <strong>{fmtRp(total)}</strong>
              </div>

              <div className="form-grid" style={{ marginTop: 10 }}>
                <div className="form-field">
                  <label>Metode Bayar</label>
                  <select value={metode} onChange={(e) => setMetode(e.target.value)}>
                    <option>Tunai</option>
                    <option>QRIS</option>
                    <option>Transfer</option>
                  </select>
                </div>
                <div className="form-field">
                  <label>Catatan</label>
                  <input value={catatan} onChange={(e) => setCatatan(e.target.value)} placeholder="Opsional" />
                </div>
              </div>

              {metode === 'QRIS' && (
                <div className="form-field" style={{ marginTop: 10 }}>
                  <label>Bukti Bayar QRIS (opsional, maks 1 MB)</label>
                  <input type="file" accept="image/*" onChange={pilihBukti} />
                  {bukti && (
                    <div className="muted" style={{ fontSize: '0.72rem', display: 'flex', gap: 8, alignItems: 'center' }}>
                      {bukti.name}
                      <button className="btn btn-ghost" type="button" style={{ padding: '1px 6px', minHeight: 22 }} onClick={() => setBukti(null)}>
                        hapus
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button className="btn btn-primary" type="button" onClick={bayar} disabled={busy || !cart.length} style={{ marginTop: 12, width: '100%' }}>
                {busy ? <><i className="fas fa-spinner fa-spin"></i> Memproses…</> : <><i className="fas fa-money-bill-wave"></i> Proses Pembayaran</>}
              </button>
            </div>
          </div>
        </>
      )}

      {tutupOpen && sesi && (
        <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && setTutupOpen(false)}>
          <div className="modal-dialog">
            <div className="modal-header">
              <h3>Tutup Sesi Kasir</h3>
              <button type="button" className="modal-close" onClick={() => setTutupOpen(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="alert-box info">
                Masukkan uang fisik yang ada di kasir. Selisih terhadap total tunai sistem akan dicatat.
              </div>
              <div className="form-field">
                <label>Uang Fisik (Rp)</label>
                <input type="number" value={uangFisik} onChange={(e) => setUangFisik(e.target.value)} placeholder="0" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" type="button" onClick={() => setTutupOpen(false)} disabled={busy}>Batal</button>
              <button className="btn btn-primary" type="button" onClick={tutupSesi} disabled={busy}>
                {busy ? <><i className="fas fa-spinner fa-spin"></i> Menutup…</> : <><i className="fas fa-lock"></i> Tutup Sesi</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
