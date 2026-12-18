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
  if (token) localStorage.setItem('sikap_token', token)
  else localStorage.removeItem('sikap_token')
}

async function apiPost(action, body = {}, { requireAuth = false, injectToken = true } = {}) {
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

  const res = await fetch(API_ENDPOINT, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    redirect: 'follow',
  })

  const text = await res.text()
  let json
  try {
    json = JSON.parse(text)
  } catch {
    throw new Error('Response bukan JSON: ' + text.slice(0, 200))
  }
  if (!json.ok) {
    const msg = (json.error && json.error.message) || 'Request gagal'
    const code = (json.error && json.error.code) || 'SERVER_ERROR'
    const e = new Error(msg)
    e.code = code
    throw e
  }
  return json.data
}

export const api = {
  getToken,
  setToken,
  clearToken() {
    setToken('')
  },
  endpoint: API_ENDPOINT,
  publicAppInfo() {
    return apiPost('public.appInfo', {}, { requireAuth: false })
  },
  publicRead(module, filter = {}) {
    return apiPost('public.read', { module, filter }, { requireAuth: false })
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
    return apiPost('auth.me', {}, { requireAuth: true })
  },
  startup() {
    return apiPost('app.startup', {}, { requireAuth: true })
  },
  moduleRead(module, filter = {}) {
    return apiPost('module.read', { module, filter }, { requireAuth: true })
  },
  moduleWrite(module, payload = {}, filter = {}) {
    return apiPost('module.write', { module, payload, filter }, { requireAuth: true })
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
    return apiPost('warga.read', { module, token, filter }, { injectToken: false })
  },
  wargaWrite(module, token, payload = {}, filter = {}) {
    return apiPost('warga.write', { module, token, payload, filter }, { injectToken: false })
  },
  logout() {
    return apiPost('auth.logout', {}, { requireAuth: true }).catch(() => ({}))
  },
}
