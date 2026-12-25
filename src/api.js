const ENV = import.meta.env || {}

const VITE_ENDPOINT = String(ENV.VITE_API_ENDPOINT || '').trim()
const VITE_BASE = String(ENV.VITE_API_BASE_URL || '').trim()

// Default produksi: lewat proxy /api di Vercel (menghindari masalah CORS Apps Script).
// Saat `npm run dev` lokal, pakai URL /exec langsung supaya tidak perlu `vercel dev`.
// Set VITE_API_ENDPOINT ke URL /exec penuh jika ingin panggil Apps Script langsung.
const API_ENDPOINT = VITE_ENDPOINT || (ENV.DEV ? VITE_BASE : '/api')

function getToken() {
  return localStorage.getItem('sikap_token') || ''
}

function setToken(token) {
  _cacheBersih_() // jangan pernah membawa data user lama ke sesi berikutnya
  if (token) localStorage.setItem('sikap_token', token)
  else localStorage.removeItem('sikap_token')
}

// ---- Cache baca modul (5 menit) ----
// Menu yang dibuka ulang memakai hasil ini; setiap aksi tulis mengosongkannya
// supaya data tidak basi setelah ada perubahan.
const _CACHE_TTL_ = 5 * 60 * 1000
const _CACHE_FRESH_ = 60 * 1000 // di atas ini: tampilkan cache, lalu segarkan diam-diam
const _CACHE_MAX_ = 25
const _cacheBaca_ = new Map()
const _cacheInFlight_ = new Map()

function _cacheKey_(module, filter) {
  return module + '|' + JSON.stringify(filter || {})
}
const _STARTUP_KEY_ = 'sikap_startup_cache'
const _STARTUP_TTL_ = 3 * 60 * 1000

function _cacheBersih_() {
  _cacheBaca_.clear()
  try { sessionStorage.removeItem(_STARTUP_KEY_) } catch (e) {}
}
function _cacheAmbil_(key) {
  const hit = _cacheBaca_.get(key)
  if (!hit) return null
  if (Date.now() - hit.waktu > _CACHE_TTL_) { _cacheBaca_.delete(key); return null }
  // sentuh ulang supaya menjadi yang terakhir dibuang (LRU sederhana)
  _cacheBaca_.delete(key)
  _cacheBaca_.set(key, hit)
  return hit
}
// Ambil versi terbaru di latar belakang tanpa menahan tampilan.
function _cacheSegarkan_(key, module, filter, onRefresh) {
  if (_cacheInFlight_.has(key)) return
  const p = apiPost('module.read', { module, filter }, { requireAuth: true, retry: true })
    .then((data) => {
      _cacheSimpan_(key, data)
      if (typeof onRefresh === 'function') { try { onRefresh(data) } catch (e) {} }
      return data
    })
    .catch(() => {})
    .finally(() => _cacheInFlight_.delete(key))
  _cacheInFlight_.set(key, p)
}
function _cacheSimpan_(key, data) {
  if (_cacheBaca_.size >= _CACHE_MAX_) {
    _cacheBaca_.delete(_cacheBaca_.keys().next().value)
  }
  _cacheBaca_.set(key, { waktu: Date.now(), data })
}

// ---- Penggabung request ----
// Semua module.read yang terjadi dalam satu tick dikirim sebagai satu batch.read.
let _batchAntre_ = []
let _batchTimer_ = null
const _BATCH_MAKS_ = 8

function _batchJadwal_() {
  if (_batchTimer_) return
  _batchTimer_ = setTimeout(() => {
    _batchTimer_ = null
    const antre = _batchAntre_
    _batchAntre_ = []
    _kirimBatch_(antre)
  }, 30)
}

function _kirimBatch_(antre) {
  if (!antre.length) return
  if (antre.length === 1) {
    const x = antre[0]
    apiPost('module.read', { module: x.module, filter: x.filter }, { requireAuth: true, retry: true }).then(x.resolve).catch(x.reject)
    return
  }
  apiPost('batch.read', { items: antre.map((x) => ({ module: x.module, filter: x.filter })) }, { requireAuth: true, retry: true })
    .then((res) => {
      const hasil = (res && res.items) || []
      antre.forEach((x, k) => {
        const d = hasil[k]
        x.resolve(d && d.ok ? { module: x.module, result: d.result } : { module: x.module, result: null })
      })
    })
    .catch(() => {
      // Deployment lama belum punya batch.read: jatuhkan ke request masing-masing.
      antre.forEach((x) => {
        apiPost('module.read', { module: x.module, filter: x.filter }, { requireAuth: true, retry: true }).then(x.resolve).catch(x.reject)
      })
    })
}

const jeda = (ms) => new Promise((r) => setTimeout(r, ms))

async function apiPost(action, body = {}, { requireAuth = false, injectToken = true, retry = false } = {}) {
  if (!API_ENDPOINT) {
    throw new Error('Endpoint API belum di-set. Isi VITE_API_ENDPOINT atau VITE_API_BASE_URL di .env')
  }
  const token = injectToken ? getToken() : ''
  if (requireAuth && !token) {
    const err = new Error('Sesi tidak ada')
    err.code = 'AUTH_MISSING'
    throw err
  }

  // Token dikirim di body ("token") karena Apps Script Web App umumnya tidak
  // meneruskan header Authorization ke doPost(). Header tetap dikirim best-effort.
  const payload = { action, ...body }
  if (token) payload.token = token

  const lewatProxy = API_ENDPOINT.startsWith('/')
  const headers = {
    'Content-Type': lewatProxy ? 'application/json' : 'text/plain;charset=utf-8',
  }
  // Hanya kirim header Authorization saat lewat proxy (/api) yang bisa menjawab
  // preflight OPTIONS. Untuk /exec langsung, header ini memicu preflight yang
  // tidak didukung Apps Script → browser gagal dengan "Load failed".
  // Token sudah dikirim di body, jadi backend tetap menerimanya.
  if (token && lewatProxy) headers.Authorization = `Bearer ${token}`

  // Hanya aksi baca (idempoten) yang diulang sekali saat gangguan jaringan,
  // timeout, atau error server sementara. Aksi tulis TIDAK pernah diulang
  // agar tidak terjadi dobel simpan/hapus.
  const maksPercobaan = retry ? 2 : 1
  for (let percobaan = 1; ; percobaan++) {
    // Batas waktu 60 dtk: mencegah skeleton berputar selamanya bila koneksi menggantung.
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 60000)
    let res
    try {
      res = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        redirect: 'follow',
        signal: ctrl.signal,
      })
    } catch (e) {
      if (percobaan < maksPercobaan) { await jeda(700 * percobaan); continue }
      if (e.name === 'AbortError') {
        const err = new Error('Permintaan terlalu lama (60 detik). Periksa koneksi lalu coba lagi.')
        err.code = 'TIMEOUT'
        throw err
      }
      throw e
    } finally {
      clearTimeout(timer)
    }

    const text = await res.text()
    let json
    try {
      json = JSON.parse(text)
    } catch {
      if (percobaan < maksPercobaan && res.status >= 500) { await jeda(700 * percobaan); continue }
      throw new Error('Response bukan JSON: ' + text.slice(0, 200))
    }
    if (!json.ok) {
      const msg = (json.error && json.error.message) || 'Request gagal'
      const code = (json.error && json.error.code) || 'SERVER_ERROR'
      const e = new Error(msg)
      e.code = code
      const sementara = res.status >= 500 || /^(TIMEOUT|RATE_LIMIT|SERVER_BUSY|EXPIRED_TOKEN)$/.test(code)
      if (percobaan < maksPercobaan && sementara) { await jeda(700 * percobaan); continue }
      throw e
    }
    return json.data
  }
}

export const api = {
  getToken,
  setToken,
  clearToken() {
    setToken('')
  },
  endpoint: API_ENDPOINT,
  publicAppInfo() {
    // Info publik jarang berubah: cache 30 menit agar tidak menahan boot.
    const KEY = 'sikap_appinfo_cache'
    try {
      const raw = sessionStorage.getItem(KEY)
      if (raw) {
        const c = JSON.parse(raw)
        if (c && c.waktu && Date.now() - c.waktu < 30 * 60 * 1000) return Promise.resolve(c.data)
      }
    } catch (e) {}
    return apiPost('public.appInfo', {}, { requireAuth: false, retry: true }).then((data) => {
      try { sessionStorage.setItem(KEY, JSON.stringify({ waktu: Date.now(), data: data })) } catch (e) {}
      return data
    })
  },
  publicRead(module, filter = {}) {
    return apiPost('public.read', { module, filter }, { requireAuth: false, retry: true })
  },
  publicWrite(module, payload = {}) {
    return apiPost('public.write', { module, payload }, { requireAuth: false })
  },
  login(username, password) {
    return apiPost('auth.login', { username, password }, { requireAuth: false })
  },
  verifyOtp(sessionTemp, kode) {
    return apiPost('auth.verifyOtp', { session_temp: sessionTemp, kode }, { requireAuth: false })
  },
  me() {
    return apiPost('auth.me', {}, { requireAuth: true, retry: true })
  },
  startup() {
    // Payload startup berat (~5-8 dtk di GAS). Cache singkat di sessionStorage
    // agar buka-ulang aplikasi di tab yang sama langsung tampil.
    try {
      const raw = sessionStorage.getItem(_STARTUP_KEY_)
      if (raw) {
        const c = JSON.parse(raw)
        if (c && c.waktu && Date.now() - c.waktu < _STARTUP_TTL_) return Promise.resolve(c.data)
      }
    } catch (e) {}
    return apiPost('app.startup', {}, { requireAuth: true, retry: true }).then((data) => {
      try { sessionStorage.setItem(_STARTUP_KEY_, JSON.stringify({ waktu: Date.now(), data: data })) } catch (e) {}
      return data
    })
  },
  moduleRead(module, filter = {}, opsi = {}) {
    // skipCache: untuk request berat sekali pakai (mis. scan dokumen base64)
    if (opsi.skipCache) {
      return apiPost('module.read', { module, filter }, { requireAuth: true, retry: true })
    }
    const key = _cacheKey_(module, filter)
    if (!opsi.force) {
      const hit = _cacheAmbil_(key)
      if (hit) {
        // Stale-while-revalidate: cache tampil dulu, versi terbaru menyusul.
        if (Date.now() - hit.waktu > _CACHE_FRESH_) _cacheSegarkan_(key, module, filter, opsi.onRefresh)
        return Promise.resolve(hit.data)
      }
      // Request yang sama sedang berjalan (mis. StrictMode memanggil effect 2x) → ikut yang itu.
      if (_cacheInFlight_.has(key)) return _cacheInFlight_.get(key)
    }
    const p = (opsi.batch === false
      ? apiPost('module.read', { module, filter }, { requireAuth: true, retry: true })
      : new Promise((resolve, reject) => {
          _batchAntre_.push({ module: module, filter: filter, resolve: resolve, reject: reject })
          _batchJadwal_()
        }))
      .then((data) => { _cacheSimpan_(key, data); return data })
      .finally(() => _cacheInFlight_.delete(key))
    _cacheInFlight_.set(key, p)
    return p
  },
  moduleWrite(module, payload = {}, filter = {}) {
    return apiPost('module.write', { module, payload, filter }, { requireAuth: true })
      .then((data) => { _cacheBersih_(); return data })
  },
  clearReadCache() {
    _cacheBersih_()
  },
  // Baca cepat dari cache memori tanpa memicu request (untuk saran instan saat mengetik).
  peekCache(module, filter = {}) {
    try {
      const hit = _cacheAmbil_(_cacheKey_(module, filter))
      return hit ? hit.data : null
    } catch (_e) { return null }
  },
  // Ambil data cache terbaru dari modul apa pun filternya (mis. variasi search/page).
  peekCacheAny(module) {
    try {
      const prefix = module + '|'
      let terbaik = null
      for (const [key, hit] of _cacheBaca_) {
        if (!key.startsWith(prefix)) continue
        if (Date.now() - hit.waktu > _CACHE_TTL_) continue
        if (!terbaik || hit.waktu > terbaik.waktu) terbaik = hit
      }
      return terbaik ? terbaik.data : null
    } catch (_e) { return null }
  },
  // Portal Warga: token warga sendiri, jangan pernah menimpa dengan token petugas.
  wargaLogin(payload) {
    return apiPost('warga.login', { payload }, { injectToken: false })
  },
  wargaRegister(payload) {
    return apiPost('warga.register', { payload }, { injectToken: false })
  },
  wargaVerify(token) {
    return apiPost('warga.verify', { token }, { injectToken: false })
  },
  wargaLogout(token) {
    return apiPost('warga.logout', { token }, { injectToken: false }).catch(() => ({}))
  },
  wargaRead(module, token, filter = {}) {
    return apiPost('warga.read', { module, token, filter }, { injectToken: false, retry: true })
  },
  wargaWrite(module, token, payload = {}, filter = {}) {
    return apiPost('warga.write', { module, token, payload, filter }, { injectToken: false })
  },
  logout() {
    return apiPost('auth.logout', {}, { requireAuth: true }).catch(() => ({}))
  },
}
