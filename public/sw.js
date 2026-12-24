/* SIKAP-PRO Service Worker
 * - HTML: network-first (deploy baru langsung aktif), fallback ke shell saat luring.
 * - Aset statis ber-hash (/assets, fontawesome, ikon): cache-first, aman lintas deploy.
 * - /api dan semua permintaan POST: selalu jaringan, TIDAK pernah di-cache.
 */
const SHELL_CACHE = 'sikap-pro-shell-v1'
const ASSET_CACHE = 'sikap-pro-assets-v1'
const MAX_ASSET = 80

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const nama = await caches.keys()
    await Promise.all(
      nama.filter((k) => k !== SHELL_CACHE && k !== ASSET_CACHE).map((k) => caches.delete(k)),
    )
    await self.clients.claim()
  })())
})

async function simpanAset(cache, req, res) {
  await cache.put(req, res.clone())
  const keys = await cache.keys()
  if (keys.length > MAX_ASSET) {
    await Promise.all(keys.slice(0, keys.length - MAX_ASSET).map((k) => cache.delete(k)))
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.startsWith('/api/')) return

  const asetStatis =
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/fontawesome/') ||
    url.pathname === '/icon.svg' ||
    url.pathname === '/fa-async.js'

  if (asetStatis) {
    event.respondWith((async () => {
      const cache = await caches.open(ASSET_CACHE)
      const hit = await cache.match(req)
      if (hit) return hit
      const res = await fetch(req)
      if (res.ok) await simpanAset(cache, req, res)
      return res
    })())
    return
  }

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE)
      try {
        const res = await fetch(req)
        if (res.ok) await cache.put('/offline-shell', res.clone())
        return res
      } catch (_e) {
        return (await cache.match('/offline-shell')) || (await cache.match('/')) || Response.error()
      }
    })())
  }
})
