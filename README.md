# SIKAP-PRO Web — frontend aplikasi kedua (Vercel)

Frontend Vite + React untuk **aplikasi kedua**: backend tetap di Google Apps Script (akun/Drive baru), frontend di GitHub → Vercel. Aplikasi lama tidak diubah.

Panduan lengkap: lihat [`../PANDUAN_APLIKASI_BARU.md`](../PANDUAN_APLIKASI_BARU.md).

## Fitur Fase A (saat ini)
- `public.appInfo` → info kampung + versi.
- `auth.login` → simpan token di `localStorage`.
- `auth.verifyOtp` → form OTP 6 digit bila 2FA aktif (`need_2fa: true`).
- `app.startup` → dashboard MVP + restore sesi saat refresh.
- `auth.logout` → hapus token.
- `api/index.js` → proxy serverless Vercel ke `/exec` (menghindari CORS Apps Script).

## Variabel environment

### Di Vercel (Production)
| Name | Contoh |
|---|---|
| `API_BASE_URL` | `https://script.google.com/macros/s/AKfycb.../exec` |
| `ALLOWED_ORIGIN` | `https://sikap-pro-vercel-baru.vercel.app` (opsional; default same-origin, wildcard `*` diabaikan) |
| `VITE_API_ENDPOINT` | `/api` |

### Lokal (`npm run dev`)
```bash
cp .env.example .env
# VITE_API_ENDPOINT = URL /exec langsung (proxy /api tidak jalan di vite dev biasa)
npm install
npm run dev
```

## Perilaku endpoint
- `VITE_API_ENDPOINT=/api` → browser memanggil same-origin, Vercel yang memanggil Apps Script. **Disarankan di produksi.**
- `VITE_API_ENDPOINT` berisi URL penuh → panggil Apps Script langsung (dipakai saat dev lokal).
- Kosong + mode dev → fallback ke `VITE_API_BASE_URL`.
- Kosong + produksi → default `/api`.

Token dikirim lewat **field `token` di body JSON** (Apps Script Web App umumnya tidak meneruskan header `Authorization` ke `doPost()`), dengan header Bearer tetap dikirim best-effort.

## Build
```bash
npm run build
```
Output: `dist/`.

## Catatan deploy backend
Setiap perubahan file `.gs` (khususnya `ApiHttp.gs`) wajib diikuti **Deploy → Manage deployments → New version**. Tanpa itu URL `/exec` masih memakai kode lama.
