// Lightweight error tracking - hanya untuk development/debugging
// Data disimpan di localStorage, tidak teririm ke server eksternal

const ERROR_LOG_KEY = 'sikap_error_logs'

export function trackError(error: string, context: string = 'unknown') {
  if (process.env.NODE_ENV === 'production') return
  
  try {
    const logs = JSON.parse(localStorage.getItem(ERROR_LOG_KEY) || '[]')
    const newEntry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      error: error.substring(0, 200),
      context: context.substring(0, 100)
    }
    
    // Batasi ke 50 entry terakhir
    const updatedLogs = [newEntry, ...logs].filter((_, i) => i < 50)
    localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(updatedLogs))
  } catch (_) {}
}
