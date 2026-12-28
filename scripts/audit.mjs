/**
 * Audit otomatis SIKAP-PRO Vercel memakai Playwright + Chrome terpasang.
 *
 * Contoh:
 *   SIKAP_TEST_USER=sekdes SIKAP_TEST_PASS='...' node scripts/audit.mjs --viewport=mobile --mode=full
 *
 * Tidak menyimpan kredensial ke file; baca dari environment variable.
 * Hasil: audit/last-<viewport>.json + ringkasan di stdout.
 */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const arg = (name, def) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`))
  return hit ? hit.slice(name.length + 3) : def
}
const BASE = arg('base', 'http://localhost:5173')
const VIEWPORT = arg('viewport', 'desktop')
const MODE = arg('mode', 'quick')
const MAX_MENUS = Math.max(1, Number(arg('menus', '999')) || 999)
const EXPECT_MENUS = Number(arg('expect-menus', '28')) || 28
const STRICT = process.argv.includes('--strict') || process.env.CI === 'true'
const USER = process.env.SIKAP_TEST_USER || ''
const PASS = process.env.SIKAP_TEST_PASS || ''

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
  small: { width: 360, height: 740 },
}
const size = VIEWPORTS[VIEWPORT] || VIEWPORTS.desktop

let browser
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true })
} catch (_e) {
  // CI / mesin tanpa Google Chrome terpasang: pakai Chromium bawaan Playwright.
  browser = await chromium.launch({ headless: true })
}
const context = await browser.newContext({ viewport: size, deviceScaleFactor: 1 })
const page = await context.newPage()

const consoleErrors = []
const pageErrors = []
const badResponses = []
const slowRequests = []
const reqStart = new Map()
page.on('request', (r) => {
  if (/script\.google\.com|\/api\b/.test(r.url())) reqStart.set(r, Date.now())
})
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 240))
})
page.on('pageerror', (e) => pageErrors.push(String(e.message || e).slice(0, 240)))
page.on('response', (r) => {
  const u = r.url()
  if (!/script\.google\.com|\/api\b/.test(u)) return
  const t0 = reqStart.get(r.request())
  reqStart.delete(r.request())
  const ms = t0 ? Date.now() - t0 : 0
  if (ms >= 5000) slowRequests.push({ ms, status: r.status(), url: u.slice(0, 130) })
  if (r.status() >= 400) badResponses.push(`${r.status()} ${u.slice(0, 120)}`)
})
page.on('requestfailed', (r) => {
  const u = r.url()
  const errText = r.failure()?.errorText || ''
  if (errText.includes('ERR_ABORTED')) return // request dibatalkan browser saat pindah halaman
  if (/script\.google\.com|\/api\b/.test(u)) badResponses.push(`FAIL ${errText} ${u.slice(0, 120)}`)
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function login() {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('#u', { timeout: 30000 })
  await page.fill('#u', USER)
  await page.fill('#p', PASS)
  await page.waitForSelector('.auth-btn:not([disabled])', { timeout: 15000 })
  await page.click('.auth-btn')
  try {
    await Promise.race([
      page.waitForSelector('.menu-item', { timeout: 60000 }),
      page.waitForSelector('.err', { state: 'attached', timeout: 60000 }).then(async () => {
        const t = (await page.locator('.err').first().textContent()) || ''
        throw new Error('Login ditolak aplikasi: ' + t.trim())
      }),
    ])
  } catch (_e) {
    const info = await page.evaluate(() => ({
      err: document.querySelector('.err')?.textContent || '',
      url: location.href,
      snippet: (document.body?.innerText || '').replace(/\s+/g, ' ').slice(0, 300),
    })).catch(() => ({}))
    await mkdir(resolve('audit'), { recursive: true }).catch(() => {})
    await page.screenshot({ path: resolve(`audit/login-gagal-${VIEWPORT}.png`) }).catch(() => {})
    throw new Error(`Login gagal / menu tidak muncul. Pesan UI: "${info.err || '-'}" | URL: ${info.url || '-'} | Cuplikan: "${info.snippet || '-'}"`)
  }
  await sleep(300)
}

async function cek(label) {
  const info = await page.evaluate(() => {
    const area = document.getElementById('contentArea') || document.body
    const docOver = document.documentElement.scrollWidth > window.innerWidth + 1
    const areaScrollable = /(auto|scroll|hidden)/.test(getComputedStyle(area).overflowX)
    const areaOver = !areaScrollable && area.scrollWidth > area.clientWidth + 1
    const txt = (area.innerText || '').replace(/\s+/g, ' ').trim()
    const err = (txt.match(/.{0,45}(terjadi kesalahan|gagal memuat|tidak punya akses|modul tidak dikenali|sesi tidak ada|error:|unexpected).{0,45}/gi) || []).slice(0, 2)
    const loading = document.querySelectorAll('.skeleton, .sedang-muat').length
    const spinners = document.querySelectorAll('.fa-spinner.fa-spin').length
    let offenders = []
    if (docOver || areaOver) {
      const w = window.innerWidth
      const clippedByScroll = (el) => {
        let p = el.parentElement
        while (p && p !== document.body) {
          const st = getComputedStyle(p)
          const ox = st.overflowX
          if ((ox === 'auto' || ox === 'scroll' || ox === 'hidden') && p.scrollWidth > p.clientWidth + 1) return true
          p = p.parentElement
        }
        return false
      }
      offenders = Array.from(document.querySelectorAll('body *'))
        .filter((e) => {
          const r = e.getBoundingClientRect()
          const st = getComputedStyle(e)
          if (!(r.width > 0 && r.right > w + 2 && st.position !== 'fixed' && st.visibility !== 'hidden')) return false
          return !clippedByScroll(e)
        })
        .slice(0, 6)
        .map((e) => ({
          tag: e.tagName,
          cls: String(e.className || '').slice(0, 70),
          right: Math.round(e.getBoundingClientRect().right),
          text: (e.innerText || '').replace(/\s+/g, ' ').slice(0, 45),
        }))
    }
    return { docOver, areaOver, overflowBy: offenders, err, loading, spinners, charCount: txt.length }
  })
  const issue = {}
  if (info.docOver || info.areaOver) issue.overflow = info.overflowBy
  if (info.err.length) issue.errorText = info.err
  if (info.loading) issue.stillLoading = info.loading
  if (info.spinners) issue.slowIndicators = info.spinners
  if (info.charCount < 45) issue.nearEmpty = info.charCount
  return Object.keys(issue).length ? { label, ...issue } : null
}

async function tungguSkeleton(maxMs = 10000) {
  const t0 = Date.now()
  let tenang = 0
  while (Date.now() - t0 < maxMs) {
    const n = await page.evaluate(() => document.querySelectorAll('.skeleton, .sedang-muat').length)
    if (!n) tenang += 250
    else tenang = 0
    if (tenang >= 500) return Date.now() - t0
    await sleep(250)
  }
  return -1
}

async function jalankan() {
  await login()
  const menus = await page.$$eval('.menu-item > button.menu-link', (bs) =>
    bs.map((b) => b.innerText.replace(/\s+/g, ' ').trim()),
  )
  const qa = { viewport: VIEWPORT, size, mode: MODE, menuCount: menus.length, menuIssues: [], subIssues: [], help: [], a11y: [], latensiMenu: [], slowRequests: [] }

  const bukaSidebar = async () => {
    if (size.width <= 900) {
      const h = page.locator('#hamburgerBtn')
      if (await h.isVisible()) await h.click()
      await sleep(120)
    }
  }

  const klikMenu = async (mi, label) => {
    await page.keyboard.press('Escape')
    await bukaSidebar()
    const btn = page.locator('.menu-item > button.menu-link').nth(mi)
    try {
      await btn.click({ timeout: 12000 })
    } catch (_e) {
      // Sidebar tertutup / overlay menghalangi: tutup dialog, buka ulang sidebar, coba sekali lagi.
      await page.keyboard.press('Escape')
      await sleep(150)
      await bukaSidebar()
      await btn.click({ timeout: 15000 })
    }
    const t0 = Date.now()
    const ms = await tungguSkeleton(MODE === 'full' ? 14000 : 10000)
    qa.latensiMenu.push({ label, ms: ms < 0 ? null : Date.now() - t0 })
    await sleep(180)
  }

  for (let mi = 0; mi < Math.min(menus.length, MAX_MENUS); mi++) {
    const label = menus[mi]
    await klikMenu(mi, label)
    const m = await cek(label)
    if (m) qa.menuIssues.push(m)

    // Tombol ? bantuan kontekstual: harus tetap di halaman sama
    const before = await page.title()
    await page.click('#helpBtn')
    await sleep(180)
    const help = await page.evaluate(() => {
      const d = document.querySelector('.modal-dialog')
      return {
        judul: d?.querySelector('h3')?.textContent || '',
        bagian: d ? d.querySelectorAll('.help-bagian').length : 0,
      }
    })
    const after = await page.title()
    if (!help.bagian || before !== after) qa.help.push({ label, ...help, before, after })
    else qa.help.push({ label, judul: help.judul, bagian: help.bagian })
    if (await page.locator('.modal-dialog .modal-close').count()) {
      await page.click('.modal-dialog .modal-close')
      await sleep(100)
    } else if (await page.locator('.modal-overlay').count()) {
      await page.keyboard.press('Escape')
      await sleep(100)
    }

    if (MODE !== 'full') continue

    try {
      const grupLabels = await page.$$eval('.tab-grup-item', (bs) => bs.map((b) => b.innerText.trim()))
      for (let gi = 0; gi < (grupLabels.length || 1); gi++) {
        const g = grupLabels[gi] || ''
        if (g) {
          await page.locator('.tab-grup-item').nth(gi).click({ timeout: 8000 })
          await tungguSkeleton(8000)
          await sleep(120)
        }
        const subLabels = await page.$$eval('.sub-tab', (bs) => bs.map((b) => b.innerText.trim()))
        for (let si = 0; si < (subLabels.length || 1); si++) {
          const s = subLabels[si] || ''
          if (s) {
            await page.locator('.sub-tab').nth(si).click({ timeout: 8000 })
            await tungguSkeleton(8000)
            await sleep(100)
          }
          const m2 = await cek(`${label} > ${[g, s].filter(Boolean).join(' > ')}`)
          if (m2) qa.subIssues.push(m2)
        }
      }
    } catch (e) {
      qa.menuIssues.push({ label, navigationIssue: String(e.message || e).slice(0, 160) })
    }
  }

  // Audit aksesibilitas dasar di halaman terakhir + dashboard
  await bukaSidebar()
  await page.locator('.menu-item > button.menu-link').first().click()
  await sleep(300)
  qa.a11y = await page.evaluate(() => {
    const nameless = Array.from(document.querySelectorAll('button'))
      .filter((b) => !b.innerText.trim() && !b.getAttribute('aria-label') && !b.getAttribute('title'))
      .slice(0, 10)
      .map((b) => ({ cls: String(b.className).slice(0, 60), html: b.outerHTML.slice(0, 100) }))
    const unlabeled = Array.from(document.querySelectorAll('input:not([type=hidden]), select, textarea'))
      .filter((i) => !i.id || !document.querySelector(`label[for="${i.id}"]`))
      .filter((i) => !i.getAttribute('aria-label') && !i.getAttribute('placeholder'))
      .slice(0, 10)
      .map((i) => i.outerHTML.slice(0, 100))
    return { namelessButtons: nameless, unlabeledInputs: unlabeled }
  })

  qa.consoleErrors = [...new Set(consoleErrors)]
  qa.pageErrors = [...new Set(pageErrors)]
  qa.badResponses = [...new Set(badResponses)]
  qa.slowRequests = slowRequests.sort((a, b) => b.ms - a.ms).slice(0, 10)
  return qa
}

try {
  const out = await jalankan()
  await mkdir(resolve('audit'), { recursive: true })
  await writeFile(resolve(`audit/last-${VIEWPORT}.json`), JSON.stringify(out, null, 2))
  const helpMissing = out.help.filter((x) => !x.bagian).length
  console.log(JSON.stringify({
    viewport: VIEWPORT,
    menuCount: out.menuCount,
    menuIssues: out.menuIssues.length,
    subIssues: out.subIssues.length,
    helpMissing,
    consoleErrors: out.consoleErrors.length,
    pageErrors: out.pageErrors.length,
    badResponses: out.badResponses.length,
    consoleErrorSample: out.consoleErrors.slice(0, 5),
    a11y: {
      namelessButtons: out.a11y.namelessButtons.length,
      unlabeledInputs: out.a11y.unlabeledInputs.length,
    },
    topIssues: [...out.menuIssues, ...out.subIssues].slice(0, 12),
    slowestMenus: out.latensiMenu.filter((x) => x.ms !== null).sort((a, b) => b.ms - a.ms).slice(0, 5),
    slowRequests: out.slowRequests.slice(0, 5),
  }, null, 2))

  if (STRICT) {
    const gagal = []
    if (out.menuCount !== EXPECT_MENUS) gagal.push(`Jumlah menu ${out.menuCount}, seharusnya ${EXPECT_MENUS}`)
    if (out.pageErrors.length) gagal.push(`Page error (${out.pageErrors.length}): ${out.pageErrors.slice(0, 3).join(' | ')}`)
    if (helpMissing) gagal.push(`Bantuan '?' bermasalah di ${helpMissing} menu`)
    if (out.badResponses.length) gagal.push(`Response API gagal (${out.badResponses.length}): ${out.badResponses.slice(0, 3).join(' | ')}`)
    if (gagal.length) {
      console.error('AUDIT STRICT GAGAL:\n- ' + gagal.join('\n- '))
      process.exitCode = 1
    } else {
      console.log('AUDIT STRICT LULUS: 28 menu, bantuan ?, 0 page error, 0 response API gagal.')
    }
  }
} catch (e) {
  console.error('AUDIT GAGAL:', e.message)
  await mkdir(resolve('audit'), { recursive: true }).catch(() => {})
  await page.screenshot({ path: resolve(`audit/exception-${VIEWPORT}.png`), fullPage: true }).catch(() => {})
  process.exitCode = 1
} finally {
  await browser.close()
}
