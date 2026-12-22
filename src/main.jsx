import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { UiHost } from './ui.jsx'
import './styles.css'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet-draw/dist/leaflet.draw.css'

// Tab lama bisa meminta chunk JS dari deployment sebelumnya yang sudah tidak ada.
// Vite memicu event ini; muat ulang sekali (dengan jeda agar tidak berulang).
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  try {
    const kunci = 'sidak-chunk-reload'
    const terakhir = Number(sessionStorage.getItem(kunci) || 0)
    if (Date.now() - terakhir < 60000) return
    sessionStorage.setItem(kunci, String(Date.now()))
  } catch (e) {}
  window.location.reload()
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <UiHost />
  </React.StrictMode>,
)
