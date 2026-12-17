/**
 * Vercel serverless proxy → Apps Script Web App (/exec).
 *
 * Kenapa perlu proxy: Apps Script Web App tidak bisa mengirim header CORS
 * sewenang-wenang. Dengan proxy, browser hanya bicara ke domain Vercel sendiri
 * (/api), lalu server Vercel yang memanggil /exec.
 *
 * Environment variables di Vercel:
 *   API_BASE_URL    = https://script.google.com/macros/s/..../exec   (wajib)
 *   ALLOWED_ORIGIN  = * atau https://nama-project.vercel.app          (opsional)
 */

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*'

function json(res, status, obj) {
  res.status(status)
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.send(JSON.stringify(obj))
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN)
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.status(204).end()
    return
  }
  if (req.method !== 'POST') {
    json(res, 405, { ok: false, error: { code: 'METHOD_NOT_ALLOWED', message: 'Gunakan POST.' } })
    return
  }

  const target = String(process.env.API_BASE_URL || process.env.VITE_API_BASE_URL || '').trim()
  if (!target) {
    json(res, 500, {
      ok: false,
      error: { code: 'CONFIG_MISSING', message: 'API_BASE_URL belum di-set di Environment Variables Vercel.' },
    })
    return
  }

  let payload = req.body
  if (typeof payload === 'string') {
    try {
      payload = JSON.parse(payload)
    } catch {
      json(res, 400, { ok: false, error: { code: 'BAD_REQUEST', message: 'Body bukan JSON valid.' } })
      return
    }
  }
  if (!payload || typeof payload !== 'object' || !payload.action) {
    json(res, 400, { ok: false, error: { code: 'BAD_REQUEST', message: 'Field action wajib diisi.' } })
    return
  }

  const headers = { 'Content-Type': 'text/plain;charset=utf-8' }
  if (req.headers.authorization) headers.Authorization = req.headers.authorization

  try {
    const upstream = await fetch(target, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      redirect: 'follow',
    })
    const text = await upstream.text()
    let data
    try {
      data = JSON.parse(text)
    } catch {
      json(res, 502, {
        ok: false,
        error: {
          code: 'BAD_UPSTREAM',
          message: 'Apps Script mengembalikan response bukan JSON: ' + text.slice(0, 200),
        },
      })
      return
    }
    // Response Apps Script sudah berbentuk {ok, data} / {ok:false, error}.
    // Teruskan apa adanya dengan status 200 supaya frontend bisa parse seragam.
    json(res, 200, data)
  } catch (e) {
    json(res, 502, {
      ok: false,
      error: { code: 'UPSTREAM_ERROR', message: String(e && e.message ? e.message : e) },
    })
  }
}
