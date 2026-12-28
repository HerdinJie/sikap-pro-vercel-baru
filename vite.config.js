import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import apiHandler from './api/index.js'

// URL /exec project GAS baru (bukan rahasia; sama dengan yang dipakai frontend).
const DEFAULT_GAS_EXEC = 'https://script.google.com/macros/s/AKfycbzKxl36MD2Z6c71QqL9qjYdhJO00yWP4mnWXY48qR_wjIzn7CLFZ5j00IFmQHgOBu2a/exec'

/**
 * Jalankan fungsi serverless Vercel `api/index.js` langsung sebagai middleware
 * Vite (dev maupun `vite preview`), supaya build produksi yang diuji lewat
 * `vite preview` tetap memakai proxy same-origin `/api` persis seperti di Vercel.
 */
function vercelApiProxy(target) {
  process.env.API_BASE_URL = target

  const middleware = (req, res) => {
    if (req.method === 'GET' || req.method === 'HEAD') {
      // `vite preview` kadang menerima GET /api dari healthcheck; biarkan handler menjawab 405 JSON.
    }
    let raw = ''
    req.setEncoding('utf8')
    req.on('data', (chunk) => { raw += chunk })
    req.on('end', () => {
      req.body = raw
      res.status = (code) => { res.statusCode = code; return res }
      res.send = (body) => { res.end(body); return res }
      Promise.resolve(apiHandler(req, res)).catch((err) => {
        if (!res.writableEnded) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ ok: false, error: { code: 'PROXY_ERROR', message: String(err && err.message ? err.message : err) } }))
        }
      })
    })
    req.on('error', () => {
      if (!res.writableEnded) {
        res.statusCode = 400
        res.end(JSON.stringify({ ok: false, error: { code: 'BAD_REQUEST', message: 'Gagal membaca body request.' } }))
      }
    })
  }

  return {
    name: 'vercel-gas-api-proxy',
    configureServer(server) {
      server.middlewares.use('/api', middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api', middleware)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const gasTarget =
    process.env.API_BASE_URL ||
    process.env.VITE_API_BASE_URL ||
    env.API_BASE_URL ||
    env.VITE_API_BASE_URL ||
    env.VITE_API_ENDPOINT ||
    DEFAULT_GAS_EXEC

  return {
    plugins: [react(), vercelApiProxy(gasTarget)],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            peta: ['leaflet', 'leaflet.markercluster', 'leaflet-draw'],
          },
        },
      },
    },
  }
})
