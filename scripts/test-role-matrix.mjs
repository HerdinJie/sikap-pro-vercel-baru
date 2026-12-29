// Uji matriks peran KAUR_KEU & regresi 9 peran lama — murni lokal (Node vm, tanpa jaringan).
// Semua fungsi backend di-stub: gerbang ApiHttp diuji tanpa menyentuh sheet/DRIVE produksi.
import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const AS = path.join(ROOT, 'scripts/gas-snapshot')
const SRC = path.join(ROOT, 'src')

// Saat dijalankan dari struktur kerja lokal (di sebelah mirror apps-script/),
// pastikan salinan snapshot di repo identik byte-per-byte dengan mirror GAS.
const LOCAL_MIRROR = path.resolve(ROOT, '../apps-script')
if (fs.existsSync(path.join(LOCAL_MIRROR, 'ApiHttp.js'))) {
  for (const f of ['ApiHttp.js', 'Peran.js', 'Keuangan_Peran.js']) {
    assert.equal(
      fs.readFileSync(path.join(AS, f), 'utf8'),
      fs.readFileSync(path.join(LOCAL_MIRROR, f), 'utf8'),
      `${f} di scripts/gas-snapshot tidak sinkron dengan mirror apps-script/`,
    )
  }
}

const apiSrc = fs.readFileSync(path.join(AS, 'ApiHttp.js'), 'utf8')
const peranSrc = fs.readFileSync(path.join(AS, 'Peran.js'), 'utf8')
const sppPeranSrc = fs.readFileSync(path.join(AS, 'Keuangan_Peran.js'), 'utf8')
const modulesSrc = fs.readFileSync(path.join(SRC, 'modules.js'), 'utf8')
  .replace(/^import\s+.*$/gm, '')
  .replace(/\bexport\s+/g, '')

const SESSIONS = {
  TOKEN_SEKDES: 'SEKDES',
  TOKEN_ADMIN: 'ADMIN',
  TOKEN_KADES: 'KADES',
  TOKEN_BENDAHARA: 'BENDAHARA',
  TOKEN_KAUR_KEU: 'KAUR_KEU',
  TOKEN_OPERATOR: 'OPERATOR',
  TOKEN_USER: 'USER',
  TOKEN_KAUR_KASI: 'KAUR_KASI',
  TOKEN_BUMDES_ADMIN: 'BUMDES_ADMIN',
  TOKEN_BUMDES_PENGAWAS: 'BUMDES_PENGAWAS',
  TOKEN_WARGA: 'WARGA',
}
const backendCalls = []
const roleMissRows = []

function createEnv() {
  backendCalls.length = 0
  roleMissRows.length = 0
  const props = { PENJAGA_PERAN: 'ON' }
  const ctx = {
    console,
    JSON,
    Object,
    Array,
    String,
    Number,
    Date,
    RegExp,
    Error,
    Math,
    parseInt,
    parseFloat,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => props[k] || null,
        setProperty: (k, v) => { props[k] = v },
      }),
    },
    CacheService: { getScriptCache: () => ({ get: () => null, put: () => {} }) },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (s) => {
        const out = { getContent: () => String(s), setMimeType: () => out }
        return out
      },
    },
    verifySession: (token) => {
      const role = SESSIONS[token]
      return role ? { success: true, token, user: { username: 'uji_' + role, role, nama: 'Uji ' + role } } : { success: false, message: 'Sesi kadaluarsa' }
    },
    SpreadsheetApp: {
      openById: () => ({
        getSheetByName: (name) => name === 'ROLE_MISS' ? ({
          getLastRow: () => roleMissRows.length,
          appendRow: (row) => roleMissRows.push(row),
        }) : null,
        insertSheet: (name) => name === 'ROLE_MISS' ? ({
          getLastRow: () => roleMissRows.length,
          appendRow: (row) => roleMissRows.push(row),
        }) : null,
      }),
    },
  }
  vm.createContext(ctx)
  vm.runInContext(peranSrc, ctx, { filename: 'Peran.js' })
  vm.runInContext(apiSrc, ctx, { filename: 'ApiHttp.js' })
  vm.runInContext(sppPeranSrc, ctx, { filename: 'Keuangan_Peran.js' })
  // Stub semua fungsi backend yang terpetakan di READ_MAP / WRITE_MAP.
  const mapNames = new Set()
  for (const block of [ctx._API_MODULE_READ_MAP_, ctx._API_MODULE_WRITE_MAP_]) {
    for (const cfg of Object.values(block)) mapNames.add(cfg.fn)
  }
  for (const fn of mapNames) {
    ctx[fn] = (...args) => {
      backendCalls.push({ fn, args })
      return { success: true, message: 'STUB_OK' }
    }
  }
  return ctx
}

function call(ctx, body) {
  const res = ctx.doPost({ postData: { contents: JSON.stringify(body), type: 'text/plain' } })
  return JSON.parse(res.getContent())
}

function readKeys(ctx) { return Object.keys(ctx._API_MODULE_READ_MAP_) }
function writeKeys(ctx) { return Object.keys(ctx._API_MODULE_WRITE_MAP_) }
function rolesOfWrite(ctx, key) { return ctx._API_MODULE_WRITE_MAP_[key].roles || [] }
function isReadAllowed(ctx, role, module) {
  const cfg = ctx._API_MODULE_READ_MAP_[module]
  const token = Object.keys(SESSIONS).find((k) => SESSIONS[k] === role)
  return ctx._apiBisaBacaModul_({ role }, cfg, module) && Boolean(token)
}

const ctx = createEnv()
let checks = 0
function ok(cond, msg) {
  checks++
  assert.ok(cond, msg)
}
function eq(actual, expected, msg) {
  checks++
  assert.deepEqual(actual, expected, msg)
}

// ------------------------------------------------------------
// 1. KAUR_KEU: baca modul yang dibutuhkan menu (positif, gate-level)
// ------------------------------------------------------------
const allowedReads = Object.keys(ctx._API_KAUR_KEU_READ_)
eq(ctx._API_STAFF_ROLES_.length, 9, '_API_STAFF_ROLES_ tidak diperluas (tetap 9 peran lama)')
eq(ctx._API_STAFF_ROLES_.includes('KAUR_KEU'), false, 'KAUR_KEU tidak masuk _API_STAFF_ROLES_')
ok(allowedReads.length >= 140, `allowlist baca KAUR_KEU lengkap (${allowedReads.length} modul)`)
for (const m of ['serapanAnggaran', 'keuangan', 'spp', 'bkuStatus', 'bukuPembantu', 'lapKeuBulanan', 'ringkasanHariIni', 'penarikanRKK', 'laporan', 'trendDashboard']) {
  ok(allowedReads.includes(m), `allowlist memuat ${m}`)
  const res = call(ctx, { action: 'module.read', module: m, token: 'TOKEN_KAUR_KEU' })
  ok(res.ok === true, `KAUR_KEU boleh module.read ${m}: ${JSON.stringify(res.error || '')}`)
}
const batch = call(ctx, {
  action: 'batch.read', token: 'TOKEN_KAUR_KEU',
  items: [{ module: 'serapanAnggaran' }, { module: 'keuangan' }, { module: 'penduduk' }],
})
eq(batch.ok, true, 'batch.read KAUR_KEU lolos gerbang')
eq(batch.data.items.map((r) => r.ok), [true, true, false], 'batch.read menolak PII di item ke-3')

// ------------------------------------------------------------
// 2. KAUR_KEU: PII & modul sensitif tetap tertutup
// ------------------------------------------------------------
const deniedReads = [
  ...ctx._API_PII_ROLES_ && [
    'penduduk', 'pendudukByNik', 'pendudukEkstensi', 'dokumenPenduduk',
    'asetByNik', 'profilWarga', 'kartuKeluarga', 'kkDetail', 'bansosMatching',
  ],
  'cariGlobal', 'users', 'usersV2', 'userLog', 'auditTrail', 'settings',
  'backupStatus', 'backupList', 'triggerLapWA', 'triggerOverBudget',
  'deteksiHama', 'simpanBenchmark', 'pdfRingkasEksekutif',
]
for (const m of deniedReads) {
  ok(readKeys(ctx).includes(m), `READ_MAP memuat ${m}`)
  const res = call(ctx, { action: 'module.read', module: m, token: 'TOKEN_KAUR_KEU' })
  eq(res.error?.code, 'FORBIDDEN', `KAUR_KEU ditolak baca ${m}`)
}

// ------------------------------------------------------------
// 3. KAUR_KEU: aksi tulis yang diizinkan (hanya gerbang; backend di-stub)
// ------------------------------------------------------------
const allowedWrites = [
  'tambahBKU', 'editBKU', 'hapusBKU', 'finalBKU',
  'tambahSPP', 'editSPP', 'ajukanSPP', 'aturPelaksanaanSPP', 'pertanggungjawabkanSPP', 'cairkanSPP',
  'ajukanDPA', 'revisiDPA',
  'laporBKUBulanan', 'catatSetoranPajak', 'catatPengembalianPanjar',
  'ajukanPenarikanRKK', 'catatPencairanRKK',
  'generateSnapshotBulanW', 'generateSnapshotTahunW', 'tutupBuku',
]
for (const m of allowedWrites) {
  ok(rolesOfWrite(ctx, m).includes('KAUR_KEU'), `WRITE_MAP.${m} mengizinkan KAUR_KEU`)
  const before = backendCalls.length
  const res = call(ctx, { action: 'module.write', module: m, token: 'TOKEN_KAUR_KEU', payload: {} })
  ok(res.ok === true, `KAUR_KEU lolos gerbang module.write ${m}: ${JSON.stringify(res.error || '')}`)
  eq(backendCalls.length, before + 1, `${m} meneruskan ke 1 fungsi backend (stub)`)
}

// ------------------------------------------------------------
// 4. KAUR_KEU: aksi tulis di luar kewenangan (FORBIDDEN sebelum backend)
// ------------------------------------------------------------
const deniedWrites = [
  'verifikasiSPP', 'setujuiSPP', 'hapusSPP',
  'verifikasiBKUBulanan', 'setujuiBKUBulanan',
  'verifikasiDPA', 'setujuiDPA', 'tolakDPA', 'periksaPJSPP',
  'verifikasiPendamping', 'setujuiPenarikanCamat', 'simpanCaLK',
  'backupNow', 'jalankanArsip', 'simpanSetting',
]
for (const m of deniedWrites) {
  ok(writeKeys(ctx).includes(m), `WRITE_MAP memuat ${m}`)
  const before = backendCalls.length
  const res = call(ctx, { action: 'module.write', module: m, token: 'TOKEN_KAUR_KEU', payload: {} })
  eq(res.error?.code, 'FORBIDDEN', `KAUR_KEU ditolak tulis ${m}`)
  eq(backendCalls.length, before, `${m} tidak memanggil backend sama sekali`)
}

// ------------------------------------------------------------
// 5. PERAN_SPP_IZIN sinkron dengan WRITE_MAP & tanpa ROLE_MISS
// ------------------------------------------------------------
const sppPairs = [['ajukan', 'ajukanSPP'], ['verifikasi', 'verifikasiSPP'], ['setujui', 'setujuiSPP'], ['cairkan', 'cairkanSPP']]
for (const [aksi, key] of sppPairs) {
  eq([...ctx.PERAN_SPP_IZIN[aksi]].sort(), [...rolesOfWrite(ctx, key)].sort(),
    `PERAN_SPP_IZIN.${aksi} === WRITE_MAP.${key}.roles`)
}
for (const aksi of ['ajukan', 'verifikasi', 'setujui', 'cairkan']) {
  for (const role of ctx.PERAN_SPP_IZIN[aksi]) {
    const token = Object.keys(SESSIONS).find((k) => SESSIONS[k] === role)
    ok(ctx._jagaPeran_(token, aksi, 'TEST') === true, `_jagaPeran_ mengizinkan ${role} untuk ${aksi}`)
  }
}
eq(roleMissRows.length, 0, 'tidak ada baris ROLE_MISS untuk kombinasi peran yang sah')

// ------------------------------------------------------------
// 6. Baca tulis 9 peran lama tidak berubah (regresi)
// ------------------------------------------------------------
const legacy = ctx._API_STAFF_ROLES_
for (const role of legacy) {
  const token = Object.keys(SESSIONS).find((k) => SESSIONS[k] === role)
  for (const m of readKeys(ctx)) {
    const cfg = ctx._API_MODULE_READ_MAP_[m]
    const expected = !(Array.isArray(cfg.roles) && cfg.roles.length) || cfg.roles.includes(role)
    eq(isReadAllowed(ctx, role, m), expected, `regresi baca: ${role} / ${m}`)
  }
  const res = call(ctx, { action: 'module.read', module: 'serapanAnggaran', token })
  eq(res.ok, true, `${role} tetap bisa baca serapanAnggaran lewat gerbang`)
}
const deniedWriteForLegacy = call(ctx, { action: 'module.write', module: 'catatSetoranPajak', token: 'TOKEN_SEKDES', payload: {} })
eq(deniedWriteForLegacy.error?.code, 'FORBIDDEN', 'SEKDES tetap ditolak catatSetoranPajak')
const deniedWriteForKades = call(ctx, { action: 'module.write', module: 'catatSetoranPajak', token: 'TOKEN_KADES', payload: {} })
eq(deniedWriteForKades.error?.code, 'FORBIDDEN', 'KADES tetap ditolak catatSetoranPajak')
const deniedBendahara = call(ctx, { action: 'module.read', module: 'penduduk', token: 'TOKEN_BENDAHARA' })
eq(deniedBendahara.error?.code, 'FORBIDDEN', 'BENDAHARA tetap ditolak baca PII penduduk')

// Non-staf, PII untuk peran terbatas, & tanpa token
for (const role of ['WARGA', 'TAK_DIKENAL']) {
  for (const m of ['keuangan', 'serapanAnggaran', 'spp']) {
    eq(isReadAllowed(ctx, role, m), false, `non-staf ${role} ditolak baca ${m}`)
  }
}
for (const role of ['BUMDES_ADMIN', 'BUMDES_PENGAWAS', 'BENDAHARA']) {
  eq(isReadAllowed(ctx, role, 'penduduk'), false, `${role} tetap ditolak baca PII penduduk`)
}
eq(call(ctx, { action: 'module.write', module: 'laporBKUBulanan', payload: {} }).error?.code, 'AUTH_MISSING', 'tanpa token → AUTH_MISSING')
eq(call(ctx, { action: 'module.read', module: 'serapanAnggaran', token: 'INVALID' }).error?.code, 'AUTH_EXPIRED', 'token invalid → AUTH_EXPIRED')

// ------------------------------------------------------------
// 7. Menu React: 28 SEKDES, 25 KADES, 3 BENDAHARA, 11 KAUR_KEU
// ------------------------------------------------------------
const menuCtx = { api: { moduleRead: () => Promise.resolve({}), moduleWrite: () => Promise.resolve({}) }, PANDUAN_SECTIONS: [], console }
vm.createContext(menuCtx)
vm.runInContext(modulesSrc + '\n;this.__M = MENU_CONFIG;', menuCtx)
const menus = (role) => menuCtx.__M.filter((m) => m.roles.includes(role)).map((m) => m.key)
eq(menus('SEKDES').length, 28, 'SEKDES tetap 28 menu')
eq(menus('KADES').length, 25, 'KADES tetap 25 menu')
eq(menus('BENDAHARA').length, 3, 'BENDAHARA tetap 3 menu')
const kk = [...menus('KAUR_KEU')]
eq(kk.length, 11, 'KAUR_KEU mendapat 11 menu (12 asli dikurangi penduduk/PII)')
eq(kk, ['dashboard', 'administrasi', 'agenda', 'perjadin', 'keuangan', 'laporan', 'ekonomi', 'aset_desa', 'pembangunan', 'bumdes', 'panduan'], 'daftar menu KAUR_KEU sesuai MENU_ACCESS asli tanpa PII')
for (const key of kk) ok(!['user', 'audit', 'pengaturan', 'penduduk', 'pusatpublik'].includes(key), `KAUR_KEU tidak mendapat menu terlarang ${key}`)

console.log(`OK: ${checks} aserksi matriks peran lulus (KAUR_KEU: ${allowedReads.length} baca, ${allowedWrites.length} tulis; 9 peran lama tanpa regresi).`)
