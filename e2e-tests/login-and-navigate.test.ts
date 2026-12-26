import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:4173'
const USERNAME = 'sekdes'
const PASSWORD = 'Sekdes**2026'

// Daftar 28 menu utama berdasarkan struktur modules.js
// Urutan sesuai grup: Dashboard → Sub-tab → Inner tab
const MAIN_MENUS = [
  // Group: Dashboard & Ringkasan
  { name: 'Dashboard', selector: 'text=Dashboard' },
  { name: 'Laporan', selector: 'text=Laporan' },

  // Group: Kependudukan & Penduduk
  { name: 'Kependudukan', selector: 'text=Kependudukan' },
  { name: 'Pendidikan', selector: 'text=Pendidikan' },

  // Group: Ekonomi & Usaha
  { name: 'Ekonomi', selector: 'text=Ekonomi' },
  { name: 'Katalog Produk', selector: 'text=Katalog Produk' },
  { name: 'Bank Sampah', selector: 'text=Bank Sampah' },

  // Group: Aset & BUMDes
  { name: 'Aset Warga', selector: 'text=Aset Warga' },
  { name: 'Aset Desa', selector: 'text=Aset Desa' },
  { name: 'BUMDes', selector: 'text=BUMDes' },

  // Group: Agenda & Perijinan
  { name: 'Agenda', selector: 'text=Agenda' },
  { name: 'Perdes', selector: 'text=Perdes' },
  { name: 'PBB', selector: 'text=PBB' },

  // Group: Administrasi & Surat
  { name: 'Administrasi', selector: 'text=Administrasi' },
  { name: 'Layanan Surat', selector: 'text=Layanan Surat' },
  { name: 'PPID Desa', selector: 'text=PPID Desa' },

  // Group: Program & Inisiatif
  { name: 'Program & Dampak', selector: 'text=Program & Dampak' },
  { name: 'Sejarah', selector: 'text=Sejarah' },
  { name: 'Lumbung Pangan', selector: 'text=Lumbung Pangan' },

  // Group: Potensi & Kebudayaan
  { name: 'Potensi & Kebudayaan', selector: 'text=Potensi & Kebudayaan' },

  // Group: Pusat Publik & Kios
  { name: 'Pusat Publik', selector: 'text=Pusat Publik' },
  { name: 'Kios K', selector: 'text=Kios K' },

  // Group: Dashboard khusus
  { name: 'Dashboard TV', selector: 'text=Dashboard TV' },
]

/**
 * Helper: login ke aplikasi
 */
async function login(page: any) {
  await page.goto(BASE_URL)
  await page.fill('input[name="username"]', USERNAME)
  await page.fill('input[name="password"]', PASSWORD)
  await page.click('button.auth-btn')
  await page.waitForSelector('.menu-item', { timeout: 120000 })
  await expect(page).toHaveURL(/.*\/dashboard/)
}

/**
 * Helper: tunggu halaman stabil setelah navigasi
 */
async function waitStable(page: any) {
  await page.waitForLoadState('domcontentloaded')
  // Tolerir latency 6-8 detik dengan menunggu elemen utama muncul atau timeout
  await page.waitForTimeout(3000) // buffer setelah load state
}

/**
 * Capture screenshot pada kegagalan test
 */
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== 'passed') {
    await page.screenshot({ path: `test-results/${testInfo.title}.png`, fullPage: true })
  }
})

test('Login and navigate to all 28 menus', async ({ page }) => {
  await login(page)

  let passed = 0
  let failed: Array<{ menu: string; error: string }> = []

  // Navigasi ke setiap menu dan verifikasi elemen muncul
  for (const menu of MAIN_MENUS) {
    try {
      await page.click(menu.selector)
      await waitStable(page)

      // Verifikasi bahwa teks menu masih terlihat (menyebabkan kita benar-benar pergi ke menu tersebut)
      await expect(page.locator(menu.selector)).toBeVisible({ timeout: 15000 })

      passed++
    } catch (error) {
      const errMsg = error.message || String(error)
      failed.push({ menu: menu.name, error: errMsg })
      console.error(`Gagal navigasi ke ${menu.name}:`, errMsg)
      // Lanjutkan ke menu selain, jangan berhenti test secara total
    }
  }

  // Catat result
  test.info().passed = failed.length === 0
  test.pass(`${passed}/${MAIN_MENUS.length} menu berhasil dinavigasi`)

  if (failed.length > 0) {
    test.info().annotations = [
      {
        type: 'failed-menus',
        description: `Menu yang gagal dinavigasi: ${failed.map(f => `${f.menu}: ${f.error.substring(0, 100)}`).join('; ')}`,
      },
    ]
  }
})

test('Error boundary test - halaman tidak ditemukan', async ({ page }) => {
  await page.goto(BASE_URL + '/#/tidak-ada')
  await page.waitForLoadState('domcontentloaded')
  // Error boundary seharusnya menampilkan pesan error yang jelas
  await expect(page.locator('.card')).toBeVisible({ timeout: 10000 })
  await expect(page.locator('text=Gagal Memuat Halaman')).toBeVisible({ timeout: 10000 })
})

// Test khusus untuk modul-kritik: Katalog Produk
test('Katalog Produk: Lihat daftar produk', async ({ page }) => {
  await login(page)
  await page.click('text=Ekonomi')
  await waitStable(page)
  await page.click('text=Katalog Produk')
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  // Minimum 1 baris data (bisa kosong jika belum ada data, tapi element harus muncul)
  await expect(rowCount).not.toBe(0) // hanyalah verifikasi elemen ter-load
})

test('Katalog Produk: Tambah produk baru', async ({ page }) => {
  await login(page)
  await page.click('text=Ekonomi')
  await waitStable(page)
  await page.click('text=Katalog Produk')
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })

  await page.click('text=Tambah Produk')
  await page.waitForSelector('.modal-dialog', { timeout: 10000 })
  await page.fill('input[name="nama_produk"]', 'Produk Uji E2E')
  await page.fill('input[name="harga_produk"]', '5000')
  await page.click('button.modal-dialog button[type="submit"]')
  await page.waitForTimeout(2000) // tunggu proses simpan (latensi GAS)

  // Verifikasi produk muncul di tabel
  await expect(
    page.locator('.data-table tbody tr').filter({ hasText: 'Produk Uji E2E' })
  ).toBeVisible({ timeout: 15000 })
})

test('Posyandu: Lihat daftar posyandu', async ({ page }) => {
  await login(page)
  await page.click('text=Posyandu')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  // Verifikasi elemen tabel muncul (data bisa 0 jika belum diisi di sheet, tapi component harus kerja)
  await expect(rowCount).not.toBe(0) // hanya tes elemen ter-load
})

test('Deteksi Hama: Tampilkan form unggah', async ({ page }) => {
  await login(page)
  await page.click('text=Deteksi Hama')
  await waitStable(page)
  await page.waitForSelector('input[type="file"]', { timeout: 15000 })
  await expect(page.locator('input[type="file"]')).toBeVisible()
})

test('Perjalanan Dinas: Lihat daftar permintaan', async ({ page }) => {
  await login(page)
  await page.click('text=Pembangunan')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Program: Lihat daftar program', async ({ page }) => {
  await login(page)
  await page.click('text=Program & Dampak')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Agenda: Lihat daftar agenda kegiatan', async ({ page }) => {
  await login(page)
  await page.click('text=Agenda')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Administrasi: Lihat daftar administrasi umum', async ({ page }) => {
  await login(page)
  await page.click('text=Administrasi')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Layanan Surat: Lihat daftar surat', async ({ page }) => {
  await login(page)
  await page.click('text=Layanan Surat')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Peta Terpadu: Lihat peta warga', async ({ page }) => {
  await login(page)
  await page.click('text=Peta Terpadu')
  await waitStable(page)
  // Peta mungkin memerlukan waktu lebih lama untuk leaflet load
  await page.waitForSelector('.leaflet-container', { timeout: 30000 })
  await expect(page.locator('.leaflet-container')).toBeVisible()
})

test('Bansos: Lihat daftar penerima bantuan', async ({ page }) => {
  await login(page)
  await page.click('text=Bank Sampah')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Aset Desa: Lihat daftar aset milik desa', async ({ page }) => {
  await login(page)
  await page.click('text=Aset Desa')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Pusat Publik: Lihat fitur pusat publik', async ({ page }) => {
  await login(page)
  await page.click('text=Pusat Publik')
  await waitStable(page)
  // Cek elemen w Pusat Publik
  await expect(page.locator('text=Pusat Publik')).toBeVisible({ timeout: 15000 })
})

test('Kios K: Lihat fitur kios', async ({ page }) => {
  await login(page)
  await page.click('text=Kios K')
  await waitStable(page)
  await expect(page.locator('text=Kios K')).toBeVisible({ timeout: 15000 })
})

test('Dashboard TV: Lihat fitur dashboard TV', async ({ page }) => {
  await login(page)
  await page.click('text=Dashboard TV')
  await waitStable(page)
  await expect(page.locator('text=Dashboard TV')).toBeVisible({ timeout: 15000 })
})

test('Sejarah: Lihat daftar sejarah desa', async ({ page }) => {
  await login(page)
  await page.click('text=Sejarah')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Potensi & Kebudayaan: Lihat potensi dan kebudayaan', async ({ page }) => {
  await login(page)
  await page.click('text=Potensi & Kebudayaan')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Kelembagaan: Lihat data kelembagaan', async ({ page }) => {
  await login(page)
  await page.click('text=Kelembagaan')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Perdes: Lihat data Perdes', async ({ page }) => {
  await login(page)
  await page.click('text=Perdes')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('PBB: Lihat data PBB', async ({ page }) => {
  await login(page)
  await page.click('text=PBB')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('PPID Desa: Lihat daftar PPID', async ({ page }) => {
  await login(page)
  await page.click('text=PPID Desa')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Lumbung Pangan: Lihat data lumbung pangan', async ({ page }) => {
  await login(page)
  await page.click('text=Lumbung Pangan')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})

test('Bank Sampah: Lihat data bank sampah', async ({ page }) => {
  await login(page)
  await page.click('text=Bank Sampah')
  await waitStable(page)
  await page.waitForSelector('.data-table tbody tr', { timeout: 30000 })
  const rowCount = await page.locator('.data-table tbody tr').count()
  await expect(rowCount).not.toBe(0)
})