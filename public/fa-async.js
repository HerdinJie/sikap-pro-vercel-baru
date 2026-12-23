// Mengaktifkan stylesheet FontAwesome setelah preload selesai/di-parse.
// Dipisah dari index.html agar tidak memakai inline handler (ramah CSP).
(function () {
  function aktifkan() {
    var l = document.getElementById('faStyle')
    if (l && l.rel === 'preload') l.rel = 'stylesheet'
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aktifkan)
  else aktifkan()
})()
