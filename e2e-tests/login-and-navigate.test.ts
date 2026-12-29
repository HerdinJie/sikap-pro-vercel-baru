import { test, expect } from 'playwright/test'

// Kredensial SELALU dari environment variable / GitHub Secrets (jangan pernah ditulis di repo).
const USERNAME = process.env.SIKAP_TEST_USER || ''
const PASSWORD = process.env.SIKAP_TEST_PASS || ''
const HAS_CREDS = Boolean(USERNAME && PASSWORD)
const EXPECTED_MENU_COUNT = USERNAME.toLowerCase() === 'sekdes' ? 28 : null

const KADES_USER = process.env.SIKAP_TEST_USER_KADES || ''
const KADES_PASS = process.env.SIKAP_TEST_PASS_KADES || ''
const BENDAHARA_USER = process.env.SIKAP_TEST_USER_BENDAHARA || ''
const BENDAHARA_PASS = process.env.SIKAP_TEST_PASS_BENDAHARA || ''
const HAS_KADES = Boolean(KADES_USER && KADES_PASS)
const HAS_BENDAHARA = Boolean(BENDAHARA_USER && BENDAHARA_PASS)
const KAUR_KEU_USER = process.env.SIKAP_TEST_USER_KAUR_KEU || ''
const KAUR_KEU_PASS = process.env.SIKAP_TEST_PASS_KAUR_KEU || ''
const HAS_KAUR_KEU = Boolean(KAUR_KEU_USER && KAUR_KEU_PASS)
const KAUR_KEU_EXPECTED_MENUS = [
  'dashboard',
  'administrasi',
  'agenda',
  'perjadin',
  'keuangan',
  'laporan',
  'ekonomi',
  'aset_desa',
  'pembangunan',
  'bumdes',
  'panduan',
]

async function apiLogin(request: any, username: string, password: string) {
  const res = await request.post('/api', {
    data: { action: 'auth.login', username, password },
    timeout: 60000,
  })
  const json = await res.json()
  expect(json.ok, 'Login gagal: ' + JSON.stringify(json.error || json)).toBe(true)
  const token = json.data?.token
  expect(token).toBeTruthy()
  return token
}

async function login(page: any, username = USERNAME, password = PASSWORD) {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#u', { timeout: 30000 })
  await page.fill('#u', username)
  await page.fill('#p', password)
  await page.waitForSelector('.auth-btn:not([disabled])', { timeout: 15000 })
  await page.click('.auth-btn')
  await Promise.race([
    page.waitForSelector('.menu-item', { timeout: 90000 }),
    page.waitForSelector('.err', { state: 'attached', timeout: 90000 }).then(async () => {
      const msg = (await page.locator('.err').first().textContent()) || ''
      throw new Error('Login gagal (pesan UI): ' + msg.trim())
    }),
  ])
}

async function waitSkeletonGone(page: any, maxMs = 60000) {
  const start = Date.now()
  while (Date.now() - start < maxMs) {
    const n = await page.locator('#contentArea .skeleton, #contentArea .sedang-muat').count()
    if (n === 0) {
      await page.waitForTimeout(400)
      const again = await page.locator('#contentArea .skeleton, #contentArea .sedang-muat').count()
      if (again === 0) return
    }
    await page.waitForTimeout(500)
  }
}

async function expectNoRenderCrash(page: any) {
  const area = page.locator('#contentArea')
  await expect(area).toBeVisible()
  const box = await area.boundingBox()
  // Jaga regresi flex-row .app-shell: konten desktop 1440px tidak boleh menyempit
  // menjadi strip sempit karena banner/flex-item lain ikut mengambil lebar.
  expect(box?.width || 0).toBeGreaterThan(900)
  const txt = await area.innerText()
  expect(txt).not.toContain('Gagal Memuat Halaman')
  expect(txt).not.toContain('Cannot read properties')
  expect(txt).not.toContain('Modul tidak dikenali')
}

// ---------------------------------------------------------------------------
// Tes API tanpa login UI (selalu dijalankan di CI)
// ---------------------------------------------------------------------------
test.describe('API hardening & kontrak dasar', () => {
  test('Request tanpa token ke fungsi _wajib_ ditolak', async ({ request }) => {
    const res = await request.post('/api', {
      data: { action: 'module.read', module: 'dashboardAnalytics', filter: {} },
      timeout: 60000,
    })
    const json = await res.json()
    expect(json.ok).toBe(false)
    expect(['AUTH_MISSING', 'AUTH_INVALID']).toContain(json.error?.code)
  })

  test('Proxy /api tidak membuka CORS wildcard untuk situs lain', async ({ request }) => {
    const same = await request.post('/api', {
      headers: { Origin: 'http://localhost:4173' },
      data: { action: 'public.appInfo' },
      timeout: 60000,
    })
    expect(same.ok()).toBe(true)
    expect(same.headers()['access-control-allow-origin']).toBe('http://localhost:4173')
    expect(same.headers()['vary']).toContain('Origin')

    const asing = await request.post('/api', {
      headers: { Origin: 'https://situs-lain.example' },
      data: { action: 'public.appInfo' },
      timeout: 60000,
    })
    const acao = asing.headers()['access-control-allow-origin']
    expect(acao === undefined || acao === '' || acao === 'null').toBe(true)
  })

  test('Endpoint AI Economic Advisor menolak request tanpa token', async ({ request }) => {
    for (const module of ['aiAdvisor', 'aiAdvisorSuggestions']) {
      const res = await request.post('/api', {
        data: { action: 'module.read', module, filter: {} },
        timeout: 60000,
      })
      const json = await res.json()
      expect(json.ok).toBe(false)
      expect(['AUTH_MISSING', 'AUTH_INVALID']).toContain(json.error?.code)
    }
  })

  test.describe('Dengan token sekdes', () => {
    test.skip(!HAS_CREDS, 'SIKAP_TEST_USER / SIKAP_TEST_PASS belum di-set')

    test('Modul baca yang memakai fungsi _wajib_ tetap bisa dibaca setelah login', async ({ request }) => {
      const loginRes = await request.post('/api', {
        data: { action: 'auth.login', username: USERNAME, password: PASSWORD },
        timeout: 60000,
      })
      const loginJson = await loginRes.json()
      expect(loginJson.ok).toBe(true)
      const token = loginJson.data?.token
      expect(token).toBeTruthy()

      const modules = ['dashboardAnalytics', 'inactiveCount', 'lapIndeks', 'sdgsGoal1', 'dpaLog', 'bkuStatus']
      const b = await (await request.post('/api', {
        data: {
          action: 'batch.read',
          token,
          items: modules.map((module) => ({ module, filter: { tahun: 2026 } })),
        },
        timeout: 120000,
      })).json()
      expect(b.ok).toBe(true)
      for (const item of b.data.items) {
        expect(item.ok, `Modul ${item.module} gagal: ${item.error || ''}`).toBe(true)
        expect(JSON.stringify(item)).not.toMatch(/sesi tidak valid/i)
      }
    })

    test('AI Economic Advisor terhubung ke fungsi backend GAS (non-destruktif, tanpa panggil kuota AI)', async ({ request }) => {
      const token = await apiLogin(request, USERNAME, PASSWORD)

      // 1. Saran pertanyaan harus berasal dari getAIAdvisorSuggestedQuestions() di server
      const s = await (await request.post('/api', {
        data: { action: 'module.read', module: 'aiAdvisorSuggestions', filter: {}, token },
        timeout: 60000,
      })).json()
      expect(s.ok, 'aiAdvisorSuggestions gagal: ' + JSON.stringify(s.error || s)).toBe(true)
      expect(s.data?.result?.success).toBe(true)
      expect(Array.isArray(s.data?.result?.questions)).toBe(true)
      expect(s.data.result.questions.length).toBeGreaterThan(0)

      // 2. Pertanyaan < 3 karakter membuktikan askAIAdvisor ada, _auth_ & _roleFromToken_ lolos,
      //    lalu berhenti di validasi panjang (TIDAK pernah memanggil API Groq).
      const a = await (await request.post('/api', {
        data: {
          action: 'module.read',
          module: 'aiAdvisor',
          filter: { question: 'a', historyJson: '[]' },
          token,
        },
        timeout: 60000,
      })).json()
      expect(a.ok, 'askAIAdvisor tidak ditemukan/gagal jalan: ' + JSON.stringify(a.error || a)).toBe(true)
      expect(a.data?.result?.success).toBe(false)
      expect(a.data?.result?.message).toBe('Pertanyaan terlalu pendek (min 3 karakter).')
    })

    test('Penulisan yang butuh peran KADES tetap FORBIDDEN untuk SEKDES', async ({ request }) => {
      const loginJson = await (await request.post('/api', {
        data: { action: 'auth.login', username: USERNAME, password: PASSWORD },
        timeout: 60000,
      })).json()
      const token = loginJson.data?.token
      expect(token).toBeTruthy()

      const w = await (await request.post('/api', {
        data: { action: 'module.write', module: 'setujuiDPA', token, payload: { id: '', catatan: 'uji e2e' } },
        timeout: 60000,
      })).json()
      expect(w.ok).toBe(false)
      expect(JSON.stringify(w.error || w)).toMatch(/FORBIDDEN|akses|ditolak|peran|role|403/i)
    })
  })
})

// ---------------------------------------------------------------------------
// Tes UI Playwright (butuh kredensial; dilewati otomatis bila secrets kosong)
// ---------------------------------------------------------------------------
test.describe('SIKAP-PRO UI', () => {
  test.skip(!HAS_CREDS, 'SIKAP_TEST_USER / SIKAP_TEST_PASS belum di-set')

  test('Login menampilkan menu sesuai peran dan tanpa grup "Lainnya"', async ({ page }) => {
    await login(page)
    const labels = await page.locator('.sidebar-section-label').allInnerTexts()
    expect(labels.map((s) => s.trim())).not.toContain('Lainnya')

    if (EXPECTED_MENU_COUNT !== null) {
      await expect(page.locator('.menu-item')).toHaveCount(EXPECTED_MENU_COUNT)
    }
    const count = await page.locator('.menu-item').count()
    expect(count).toBeGreaterThanOrEqual(20)

    // Dashboard adalah halaman awal aktif
    await expect(page.locator('.menu-item[data-page="dashboard"] > button.menu-link')).toHaveAttribute('aria-current', 'page')

    // Banner latensi (tampil di sesi pertama) tidak boleh memeras kolom konten utama
    if (await page.locator('.latency-banner').count()) {
      await expect(page.locator('.latency-banner')).toHaveCSS('position', 'fixed')
      await expectNoRenderCrash(page)
      await page.locator('.latency-banner .btn-ghost').click()
      await expect(page.locator('.latency-banner')).toHaveCount(0)
    }
  })

  test('Navigasi semua menu utama: konten tampil, tombol ? bantuan berfungsi, tanpa page error', async ({ page }) => {
    test.setTimeout(900000)
    const errorsByMenu: Array<{ menu: string; message: string }> = []
    let currentMenu = 'awal'
    page.on('pageerror', (e: any) => {
      errorsByMenu.push({ menu: currentMenu, message: String(e?.message || e) })
    })

    await login(page)
    const keys: string[] = await page.$$eval('li.menu-item', (els) =>
      els.map((e) => e.getAttribute('data-page')).filter(Boolean) as string[],
    )
    if (EXPECTED_MENU_COUNT !== null) expect(keys.length).toBe(EXPECTED_MENU_COUNT)

    for (const key of keys) {
      currentMenu = key
      const btn = page.locator(`.menu-item[data-page="${key}"] > button.menu-link`)
      await btn.click({ timeout: 20000 })
      await expect(btn).toHaveAttribute('aria-current', 'page', { timeout: 15000 })
      await waitSkeletonGone(page, key === 'sdgs' || key === 'indeksdesa' ? 90000 : 60000)
      await expectNoRenderCrash(page)

      // Tombol bantuan "?" di topbar harus membuka panduan kontekstual dan menutup kembali
      await page.locator('#helpBtn').click()
      const dialog = page.locator('.modal-dialog').first()
      await expect(dialog).toBeVisible({ timeout: 10000 })
      await expect(dialog.locator('.help-bagian').first()).toBeVisible({ timeout: 10000 })
      if (await dialog.locator('.modal-close').count()) {
        await dialog.locator('.modal-close').first().click()
      } else {
        await page.keyboard.press('Escape')
      }
      await expect(dialog).toBeHidden({ timeout: 10000 })
    }

    expect(errorsByMenu).toEqual([])
  })

  test('Keuangan > Pertanggungjawaban > Alur & Verifikasi: 6 sub-tab bebas error', async ({ page }) => {
    test.setTimeout(360000)
    const pageErrors: string[] = []
    page.on('pageerror', (e: any) => pageErrors.push(String(e?.message || e)))

    await login(page)
    await page.locator('.menu-item[data-page="keuangan"] > button.menu-link').click()
    await page.locator('.tab-grup-item', { hasText: 'Pertanggungjawaban' }).first().click({ timeout: 30000 })
    await page.locator('.sub-tab', { hasText: 'Alur & Verifikasi' }).first().click({ timeout: 30000 })
    await page.locator('text=Ringkasan Alur & Kewajiban').first().waitFor({ timeout: 90000 })

    const panelCard = page.locator('.card', { has: page.locator('input[type="number"]') }).first()
    const subTabs = ['Ringkasan', 'DPA & Pagu', 'Alur SPP & PJ', 'BKU & Pembantu', 'LPJ / Semester', 'Penarikan RKK']
    for (const label of subTabs) {
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const btn = panelCard.locator('button.btn', { hasText: new RegExp('^\\s*' + escaped + '\\s*$') }).first()
      await btn.click({ timeout: 30000 })
      await expect(btn).toHaveClass(/btn-primary/, { timeout: 15000 })
      await waitSkeletonGone(page, 60000)
      await expectNoRenderCrash(page)
    }

    expect(pageErrors).toEqual([])
  })

  test('Keluar dari dropdown akun menghapus token sesi dan kembali ke halaman login', async ({ page }) => {
    test.setTimeout(120000)
    await login(page)
    const tokenBefore = await page.evaluate(() => localStorage.getItem('sikap_token'))
    expect(tokenBefore).toBeTruthy()

    await page.locator('.topbar-user').click()
    await page.locator('button.user-dropdown-item.danger').click()

    await page.waitForSelector('#u', { timeout: 60000 })
    const tokenAfter = await page.evaluate(() => localStorage.getItem('sikap_token'))
    expect(tokenAfter).toBeFalsy()
  })
})

// ---------------------------------------------------------------------------
// Matriks peran KADES & BENDAHARA (non-destruktif; butuh 4 secrets tambahan)
// Hanya menguji aksi tulis yang memang DITOLAK oleh role → tidak ada data berubah.
// ---------------------------------------------------------------------------
test.describe('Matriks peran KADES & BENDAHARA', () => {
  async function ujiPeran(request: any, page: any, opts: {
    username: string
    password: string
    expectedMenus: number
    forbiddenWrites: string[]
  }) {
    // 1) API: token sah, baca modul dasar OK, aksi lintas peran ditolak FORBIDDEN
    const token = await apiLogin(request, opts.username, opts.password)
    const read = await (await request.post('/api', {
      data: { action: 'module.read', module: 'dashboardAnalytics', filter: {}, token },
      timeout: 60000,
    })).json()
    expect(read.ok, `Baca dashboardAnalytics gagal untuk ${opts.username}`).toBe(true)

    for (const module of opts.forbiddenWrites) {
      const w = await (await request.post('/api', {
        data: { action: 'module.write', module, token, payload: { id: '', catatan: 'uji e2e' } },
        timeout: 60000,
      })).json()
      expect(w.ok, `${opts.username} seharusnya tidak bisa ${module}`).toBe(false)
      expect(JSON.stringify(w.error || w), `${opts.username} / ${module}`).toMatch(/FORBIDDEN/i)
    }

    // 2) UI: jumlah menu sesuai peran, tanpa grup "Lainnya", bantuan ?, tanpa page error
    const pageErrors: string[] = []
    page.on('pageerror', (e: any) => pageErrors.push(String(e?.message || e)))
    await login(page, opts.username, opts.password)

    const labels = await page.locator('.sidebar-section-label').allInnerTexts()
    expect(labels.map((s: string) => s.trim())).not.toContain('Lainnya')
    await expect(page.locator('.menu-item')).toHaveCount(opts.expectedMenus)

    if (await page.locator('.latency-banner').count()) {
      await expect(page.locator('.latency-banner')).toHaveCSS('position', 'fixed')
      await page.locator('.latency-banner .btn-ghost').click()
    }

    const keys: string[] = await page.$$eval('li.menu-item', (els: any[]) =>
      els.map((e) => e.getAttribute('data-page')).filter(Boolean) as string[],
    )
    for (const key of keys.slice(0, 3)) {
      const btn = page.locator(`.menu-item[data-page="${key}"] > button.menu-link`)
      await btn.click({ timeout: 20000 })
      await expect(btn).toHaveAttribute('aria-current', 'page', { timeout: 15000 })
      await waitSkeletonGone(page, 60000)
      await expectNoRenderCrash(page)
    }

    await page.locator('#helpBtn').click()
    const dialog = page.locator('.modal-dialog').first()
    await expect(dialog).toBeVisible({ timeout: 10000 })
    await expect(dialog.locator('.help-bagian').first()).toBeVisible({ timeout: 10000 })
    expect(pageErrors).toEqual([])
  }

  test('Peran KADES: 25 menu, baca OK, aksi OPERATOR/BENDAHARA FORBIDDEN', async ({ request, page }) => {
    test.skip(!HAS_KADES, 'SIKAP_TEST_USER_KADES / PASS belum di-set')
    test.setTimeout(360000)
    await ujiPeran(request, page, {
      username: KADES_USER,
      password: KADES_PASS,
      expectedMenus: 25,
      forbiddenWrites: ['ajukanSPP', 'verifikasiSPP', 'cairkanSPP'],
    })
  })

  test('Peran BENDAHARA: 3 menu, baca OK, aksi KADES/OPERATOR FORBIDDEN', async ({ request, page }) => {
    test.skip(!HAS_BENDAHARA, 'SIKAP_TEST_USER_BENDAHARA / PASS belum di-set')
    test.setTimeout(360000)
    await ujiPeran(request, page, {
      username: BENDAHARA_USER,
      password: BENDAHARA_PASS,
      expectedMenus: 3,
      forbiddenWrites: ['ajukanSPP', 'verifikasiSPP', 'setujuiSPP', 'setujuiDPA'],
    })
  })
})

// ---------------------------------------------------------------------------
// Paritas KAUR_KEU — E2E HTTP non-destruktif (gerbang ApiHttp di /exec baru).
// Aturan keselamatan: hanya menguji request yang PASTI ditolak di gerbang
// (AUTH_MISSING / FORBIDDEN sebelum fungsi backend dipanggil) atau baca aman.
// Jangan memanggil key KAUR_KEU dengan token BENDAHARA/KAUR_KEU karena lolos gerbang.
// ---------------------------------------------------------------------------
const KAUR_KEU_BKU_WRITE = [
  'laporBKUBulanan',
  'catatSetoranPajak',
  'catatPengembalianPanjar',
  'ajukanPenarikanRKK',
  'catatPencairanRKK',
]

test.describe('Paritas KAUR_KEU & gerbang BKU (HTTP non-destruktif)', () => {
  test('Tanpa token: 5 aksi alur BKU/RKK KAUR_KEU ditolak AUTH_MISSING', async ({ request }) => {
    for (const module of KAUR_KEU_BKU_WRITE) {
      const w = await (await request.post('/api', {
        data: { action: 'module.write', module, payload: { id: '', bulan: 0 } },
        timeout: 60000,
      })).json()
      expect(w.ok, `${module} tanpa token harus gagal`).toBe(false)
      expect(w.error?.code, module).toBe('AUTH_MISSING')
    }
  })

  test('Peran KADES/SEKDES tetap FORBIDDEN di gerbang untuk 5 aksi alur BKU/RKK KAUR_KEU', async ({ request }) => {
    const pasangan = [
      { user: KADES_USER, pass: KADES_PASS, has: HAS_KADES },
      { user: USERNAME, pass: PASSWORD, has: HAS_CREDS },
    ].filter((x) => x.has)
    test.skip(pasangan.length === 0, 'Secrets kredensial belum di-set')

    for (const akun of pasangan) {
      const token = await apiLogin(request, akun.user, akun.pass)
      for (const module of KAUR_KEU_BKU_WRITE) {
        const w = await (await request.post('/api', {
          data: { action: 'module.write', module, token, payload: { id: '', bulan: 0 } },
          timeout: 60000,
        })).json()
        expect(w.ok, `${akun.user} seharusnya FORBIDDEN untuk ${module}`).toBe(false)
        expect(w.error?.code, `${akun.user} / ${module}`).toBe('FORBIDDEN')
      }
    }
  })

  test('BENDAHARA: baca serapanAnggaran OK, baca PII penduduk tetap FORBIDDEN di gerbang', async ({ request }) => {
    test.skip(!HAS_BENDAHARA, 'SIKAP_TEST_USER_BENDAHARA / PASS belum di-set')
    const token = await apiLogin(request, BENDAHARA_USER, BENDAHARA_PASS)

    const okRead = await (await request.post('/api', {
      data: { action: 'module.read', module: 'serapanAnggaran', filter: { tahun: new Date().getFullYear() }, token },
      timeout: 60000,
    })).json()
    expect(okRead.ok, 'BENDAHARA baca serapanAnggaran: ' + JSON.stringify(okRead.error || '')).toBe(true)

    for (const module of ['penduduk', 'kartuKeluarga']) {
      const r = await (await request.post('/api', {
        data: { action: 'module.read', module, filter: {}, token },
        timeout: 60000,
      })).json()
      expect(r.ok).toBe(false)
      expect(r.error?.code, module).toBe('FORBIDDEN')
    }
  })
})

// ---------------------------------------------------------------------------
// Paritas KAUR_KEU — login positif akun uji + 11 menu UI + gerbang non-destruktif.
// Kredensial dari SIKAP_TEST_USER_KAUR_KEU / SIKAP_TEST_PASS_KAUR_KEU (GitHub Secrets).
// Keselamatan: aksi tulis yang diuji hanya yang roles-nya TIDAK memuat KAUR_KEU
// (ditolak di gerbang ApiHttp sebelum fungsi backend dipanggil). Tidak pernah
// memanggil 5 key BKU/RKK dengan token KAUR_KEU.
// ---------------------------------------------------------------------------
test.describe('Paritas KAUR_KEU — login positif akun uji & UI 11 menu', () => {
  test('HTTP: login KAUR_KEU OK, baca modul keuangan OK, PII/users/cariGlobal & tulis persetujuan FORBIDDEN di gerbang', async ({ request }) => {
    test.skip(!HAS_KAUR_KEU, 'SIKAP_TEST_USER_KAUR_KEU / SIKAP_TEST_PASS_KAUR_KEU belum di-set')

    const token = await apiLogin(request, KAUR_KEU_USER, KAUR_KEU_PASS)
    expect(token).toBeTruthy()

    // Baca yang memang diizinkan untuk KAUR_KEU (sudah terverifikasi non-mutasi)
    for (const module of ['countBadges', 'bkuStatus']) {
      const r = await (await request.post('/api', {
        data: { action: 'module.read', module, filter: { tahun: new Date().getFullYear() }, token },
        timeout: 60000,
      })).json()
      expect(r.ok, `KAUR_KEU baca ${module}: ` + JSON.stringify(r.error || '')).toBe(true)
    }

    // Modul yang ADA di READ_MAP tetapi di luar allowlist KAUR_KEU / berisi PII & akun → FORBIDDEN di gerbang
    for (const module of ['penduduk', 'kartuKeluarga', 'users', 'cariGlobal']) {
      const r = await (await request.post('/api', {
        data: { action: 'module.read', module, filter: {}, token },
        timeout: 60000,
      })).json()
      expect(r.ok, `${module} harus ditolak untuk KAUR_KEU`).toBe(false)
      expect(r.error?.code, module).toBe('FORBIDDEN')
    }

    // Aksi tulis persetujuan/verifikasi milik peran lain (roles eksplisit tanpa KAUR_KEU) → FORBIDDEN di gerbang
    for (const module of ['approveSuratKades', 'approveSuratSekdes', 'setujuiSPP', 'verifikasiSPP']) {
      const w = await (await request.post('/api', {
        data: { action: 'module.write', module, payload: { id: '' }, token },
        timeout: 60000,
      })).json()
      expect(w.ok, `${module} harus FORBIDDEN di gerbang untuk KAUR_KEU`).toBe(false)
      expect(w.error?.code, module).toBe('FORBIDDEN')
    }
  })

  test('UI: login KAUR_KEU menampilkan tepat 11 menu (tanpa penduduk & Lainnya), navigasi & bantuan ? bebas error', async ({ page }) => {
    test.skip(!HAS_KAUR_KEU, 'SIKAP_TEST_USER_KAUR_KEU / SIKAP_TEST_PASS_KAUR_KEU belum di-set')
    test.setTimeout(360000)

    const pageErrors: string[] = []
    page.on('pageerror', (e: any) => pageErrors.push(String(e?.message || e)))

    await login(page, KAUR_KEU_USER, KAUR_KEU_PASS)

    const labels = await page.locator('.sidebar-section-label').allInnerTexts()
    expect(labels.map((s: string) => s.trim())).not.toContain('Lainnya')

    await expect(page.locator('.menu-item')).toHaveCount(11)
    const keys: string[] = await page.$$eval('li.menu-item', (els: any[]) =>
      els.map((e) => e.getAttribute('data-page')).filter(Boolean) as string[],
    )
    expect([...keys].sort()).toEqual([...KAUR_KEU_EXPECTED_MENUS].sort())
    expect(keys).not.toContain('penduduk')
    await expect(page.locator('.menu-item[data-page="penduduk"]')).toHaveCount(0)
    await expect(page.locator('.menu-item[data-page="dashboard"] > button.menu-link')).toHaveAttribute('aria-current', 'page')

    if (await page.locator('.latency-banner').count()) {
      await expect(page.locator('.latency-banner')).toHaveCSS('position', 'fixed')
      await page.locator('.latency-banner .btn-ghost').click()
      await expect(page.locator('.latency-banner')).toHaveCount(0)
    }

    // Buka 3 menu pertama dan pastikan konten tampil tanpa crash
    for (const key of keys.slice(0, 3)) {
      const btn = page.locator(`.menu-item[data-page="${key}"] > button.menu-link`)
      await btn.click({ timeout: 20000 })
      await expect(btn).toHaveAttribute('aria-current', 'page', { timeout: 15000 })
      await waitSkeletonGone(page, 60000)
      await expectNoRenderCrash(page)
    }

    // Pastikan modul keuangan juga dapat dibuka tanpa crash render
    const keuBtn = page.locator('.menu-item[data-page="keuangan"] > button.menu-link')
    await keuBtn.click({ timeout: 20000 })
    await expect(keuBtn).toHaveAttribute('aria-current', 'page', { timeout: 15000 })
    await waitSkeletonGone(page, 60000)
    await expectNoRenderCrash(page)

    // Bantuan ? di topbar membuka panduan kontekstual
    await page.locator('#helpBtn').click()
    const dialog = page.locator('.modal-dialog').first()
    await expect(dialog).toBeVisible({ timeout: 10000 })
    await expect(dialog.locator('.help-bagian').first()).toBeVisible({ timeout: 10000 })

    expect(pageErrors).toEqual([])
  })
})
