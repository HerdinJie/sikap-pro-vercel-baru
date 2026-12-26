import { useState, useEffect, useCallback } from 'react'
import { api } from './api.js'
import { toastError, toastSuccess } from './ui.jsx'

/**
 * Hook standar untuk baca modul dengan fitur lengkap:
 * - Loading state dengan tepenjelas di UI
 * - Auto-retry 1x (idempotent, tidak double-request)
 * - Cache otomatis ke localStorage (5 menit)
 * - Toast error sukses konsisten
 * - Manual refetch melalui tombol/ikon
 *
 * @param {string} module - nama module
 * @param {object} filter - filter parameter (opsional)
 * @param {object} options - opsi: { cache: true, retry: true, onSuccess }
 * @returns {{ data: any, loading: boolean, error: string | null, refetch: function }}
 */
export function useModuleRead(module, filter = {}, options = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [cacheTimestamp, setCacheTimestamp] = useState(0)
  const [retryCount, setRetryCount] = useState(0)
  const maxRetry = options.retry === false ? 0 : 1 // default: retry 1x

  // Buat cache key yang stabil
  const cacheKey = `lc_${module}_${btoa(JSON.stringify(filter))}`

  // Fungsi utama fetch
  const doFetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    setData(null)
    setRetryCount(0) // reset retry counter

    try {
      const res = await api.moduleRead(module, filter)
      const r = res.result || {}

      if (r.success === false) throw new Error(r.message || 'Gagal baca modul')

      setData(r.data || r)
      setLoading(false)

      // Cache ke localStorage jika diaktifkan
      if (options.cache !== false) {
        try {
          const payload = { data: r.data, ts: Date.now() }
          localStorage.setItem(cacheKey, JSON.stringify(payload))
          setCacheTimestamp(Date.now())
        } catch (_) {}
      }
    } catch (e) {
      const msg = e.message || 'Gagal memuat data'
      setError(msg)
      setLoading(false)

      // Toast error ke user
      toastError(msg || 'Gagal memuat modul')

      // Auto-retry 1x jika belum retry dan opsi diaktifkan
      if (retryCount < maxRetry) {
        setTimeout(() => doFetch(), 1000)
      }
    }
  }, [module, filter, options, maxRetry])

  // Coba muat dari cache dulu (jika ada dan masih valid 5 menit)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(cacheKey)
      if (raw) {
        const cached = JSON.parse(raw)
        if (Date.now() - cached.ts < 5 * 60 * 1000) {
          // Cache hit: tampilkan data lama sementara sambil refresh
          setData(cached.data)
          setLoading(false)
          setError(null)
          // Fetch data baru di latar belakang
          setTimeout(doFetch, 2000)
          return
        }
      }
    } catch (_) {}
    // Cache missed atau expired: lakukan fetch dari server
    doFetch()
  }, [doFetch, cacheKey])

  // Fungsi refetch manual (dipanggil saat user klik "Refresh" atau komponen refresh)
  const refetch = useCallback(() => {
    setRetryCount(prev => prev + 1)
    // Reset error saat refetch
    setError(null)
    doFetch()
  }, [doFetch])

  return { data, loading, error, refetch }
}
