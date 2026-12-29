/**
 * ApiHttp.gs
 * HTTP API layer untuk migrasi frontend ke Vercel (Fase A).
 * Backend tetap di Apps Script + Spreadsheet/Drive.
 *
 * PENTING:
 * - Setelah ubah file ini, deploy ulang Web App (versi baru) agar URL /exec terpakai.
 * - Router membaca action dari: query e.parameter.action ATAU JSON body { "action": "..." }.
 * - Response selalu JSON: { ok, data } atau { ok:false, error:{code,message} }.
 */

var API_HTTP_CORS_ORIGIN = '*'; // TODO: ganti ke domain Vercel produksi jika perlu (mis. 'https://...vercel.app')

/**
 * Whitelist modul yang boleh dibaca lewat action=module.read.
 * Hanya fungsi baca (read-only) yang boleh masuk daftar ini.
 */
/**
 * module.read / batch.read adalah endpoint staf.
 * Sesi WARGA mengakses data sendiri lewat action=warga.*, bukan module.read.
 */
var _API_STAFF_ROLES_ = ['SEKDES','ADMIN','OPERATOR','USER','KADES','BENDAHARA','KAUR_KASI','BUMDES_ADMIN','BUMDES_PENGAWAS'];
var _API_PII_ROLES_   = ['SEKDES','ADMIN','OPERATOR','USER','KADES'];
// KAUR_KEU: daftar baca eksplisit (menu sesuai MENU_ACCESS asli tanpa PII & modul sensitif).
// Tidak menambah KAUR_KEU ke _API_STAFF_ROLES_ agar 9 peran lama tidak berubah dan
// modul tanpa roles (users/settings/backup/trigger/cariGlobal) tetap tertutup untuk KAUR_KEU.
var _API_KAUR_KEU_READ_ = {
  absensi: 1, absensiLaporan: 1, agenda: 1, agendaBulan: 1, aiFinancialHealth: 1,
  aiLegalitas: 1, aiMaksudPerjadin: 1, aiPengumuman: 1, apbKam: 1, apbMaster: 1,
  aset: 1, asetById: 1, asetDesaPeta: 1, asetDesaStats: 1, asetDisposal: 1,
  asetMaintenance: 1, asetMutasi: 1, asetMutasiAset: 1, asetPeminjamanAset: 1,
  awasNara: 1, bkuStatus: 1, bukuPembantu: 1, bukuTamu: 1, bumdesAset: 1,
  bumdesDash: 1, bumdesKas: 1, bumdesPiutang: 1, bumdesProfil: 1, bumdesRestock: 1,
  bumdesUnit: 1, bumdesUtang: 1, cockpitEkonomi: 1, countBadges: 1,
  dashboardAnalytics: 1, dpaInfo: 1, dpaLog: 1, ekonomiIkhtisar: 1,
  ekonomiInsight: 1, ekonomiPriceAlert: 1, ekspedisi: 1, infoPublik: 1,
  infoPublikLaporan: 1, inventaris: 1, katalog: 1, keuangan: 1, kubById: 1,
  kubList: 1, lapAnomali: 1, lapBenchmark: 1, lapCashFlow: 1, lapDemografi: 1,
  lapEkonomi: 1, lapEksekutif: 1, lapFraud: 1, lapHealth: 1, lapIndeks: 1,
  lapInklusi: 1, lapInsight: 1, lapKepatuhan: 1, lapKeuBulanan: 1, lapKorelasi: 1,
  lapKualitas: 1, lapLRA: 1, lapPrediktif: 1, lapSmart: 1, lapTimeMachine: 1,
  lapTren: 1, laporan: 1, laporanAkhirStatus: 1, laporanSemester: 1, lpjAkhir: 1,
  masterBidang: 1, masterKodeAset: 1, masterKomoditas: 1, masterPegawai: 1,
  masterSumberHarga: 1, modulTersedia: 1, narasiBulanan: 1, nelayanById: 1,
  nelayanList: 1, pembangunan: 1, pembangunanAI: 1, pemerintahan: 1,
  pemerintahanBpd: 1, pemerintahanSejarah: 1, penarikanRKK: 1, pengumuman: 1,
  pengumumanAktif: 1, perjadinSpt: 1, peternakById: 1, peternakList: 1,
  pkStatus: 1, pokdakanById: 1, pokdakanList: 1, pokdarwisById: 1,
  pokdarwisList: 1, poktanById: 1, poktanList: 1, ppidList: 1, prediksiHarga: 1,
  previewAsetDok: 1, previewDisposal: 1, previewKir: 1, previewSemester: 1,
  produkHukum: 1, rabItem: 1, rabKegiatan: 1, rabRealisasi: 1, registerLKD: 1,
  ringkasanHariIni: 1, riwayatHarga: 1, sakArusKas: 1, sakEkuitas: 1,
  sakLabaRugi: 1, sakNeraca: 1, sampahDash: 1, saranHargaProduk: 1,
  seasonalEkonomi: 1, sektorKampung: 1, serapanAnggaran: 1, sinergiKelompok: 1,
  snapshotList: 1, spjBySpp: 1, spjChecklist: 1, spp: 1, sppById: 1,
  sppItems: 1, sppJatuhTempo: 1, sppPemeriksaan: 1, sppStats: 1, sptById: 1,
  statistikKeuangan: 1, statusPajak: 1, sumberDana: 1, suratAgenda: 1,
  suratCounter: 1, trendDashboard: 1, umkmById: 1, umkmHealth: 1, umkmList: 1
};

function _apiBisaBacaModul_(user, cfg, module) {
  var role = String((user && user.role) || '').toUpperCase();
  if (role === 'KAUR_KEU') {
    if (!_API_KAUR_KEU_READ_[String(module || '')]) return false;
    if (cfg && Array.isArray(cfg.roles) && cfg.roles.length && cfg.roles.indexOf(role) === -1) return false;
    return true;
  }
  if (_API_STAFF_ROLES_.indexOf(role) === -1) return false;
  if (cfg && Array.isArray(cfg.roles) && cfg.roles.length && cfg.roles.indexOf(role) === -1) return false;
  return true;
}

var _API_MODULE_READ_MAP_ = {
  // --- Inti ---
  penduduk:  { fn: 'getDataPendudukLengkap', args: ['filter'], roles: _API_PII_ROLES_ },
  surat:     { fn: 'getSuratArsip',          args: ['filter', 'token'] },
  suratTpl:  { fn: 'getTemplateSuratList',   args: ['token'] },
  suratTplById: { fn: 'getTemplateSuratByKode', args: ['kode'] },
  suratCounter: { fn: 'getSuratCounterList', args: ['tahun'] },
  statusPembersihanDraft: { fn: 'getStatusCleanupDrafts', args: [] },
  cariWarga: { fn: 'cariWarga',               args: ['keyword'] },
  pengaduanById: { fn: 'getPengaduanById', args: ['id'] },
  bansosById:    { fn: 'getBansosById',    args: ['id'] },
  umkmById:      { fn: 'getUMKMById',      args: ['id'] },
  nelayanById:   { fn: 'getKelompokNelayanById', args: ['id'] },
  kubById:       { fn: 'getKUBById',       args: ['id'] },
  poktanById:    { fn: 'getPoktanById',    args: ['id'] },
  pokdakanById:  { fn: 'getPokdakanById',  args: ['id'] },
  peternakById:  { fn: 'getPeternakById',  args: ['id'] },
  pokdarwisById: { fn: 'getPokdarwisById', args: ['id'] },
  prediksiPenduduk: { fn: 'getPrediksiPenduduk', args: [] },
  umkmHealth:    { fn: 'getUMKMHealthScore',  args: ['id'] },
  saranHargaProduk: { fn: 'getSaranHargaProduk', args: ['id'] },
  aiAdvisorSuggestions: { fn: 'getAIAdvisorSuggestedQuestions', args: [] },
  pendudukByNik: { fn: 'getPendudukByNIK',    args: ['nik'], roles: _API_PII_ROLES_ },
  pendudukEkstensi: { fn: 'getPendudukEkstensi', args: ['nik'], roles: _API_PII_ROLES_ },
  dokumenPenduduk:  { fn: 'ambilDokumenPenduduk', args: ['fileId', 'token'], roles: _API_PII_ROLES_ },
  asetByNik:     { fn: 'getAsetByNIK',        args: ['nik'], roles: _API_PII_ROLES_ },
  profilWarga:   { fn: 'getProfilWargaLengkap', args: ['nik'], roles: _API_PII_ROLES_ },
  kartuKeluarga: { fn: 'getAllKartuKeluargaV3', args: [], roles: _API_PII_ROLES_ },
  kkDetail:      { fn: 'getKkDataDetail',       args: ['nomorKK'], roles: _API_PII_ROLES_ },
  peristiwa:     { fn: 'getPeristiwa',          args: ['filter', 'token'] },
  kiaList:       { fn: 'getKIAList',            args: ['filter', 'token'] },
  kiaBelum:      { fn: 'getAnakBelumKIA',       args: ['filter', 'token'] },
  bansosMatching: { fn: 'cekKelayakanBansos',   args: ['nik', 'token'], roles: _API_PII_ROLES_ },
  aiKategoriPengaduan: { fn: 'aiKategorisasiPengaduan', args: ['isi'] },
  aiLegalitas: { fn: 'aiCekLegalitasSK', args: ['token', 'jenisSK', 'teksMengingat'] },
  aiEkstrakHukum: { fn: 'aiEkstrakProdukHukum', args: ['token', 'base64Data', 'mimeType'] },
  aiEkstrakSK:     { fn: 'ekstrakDataSK',      args: ['base64Data', 'mimeType'] },
  aiEkstrakSKUsaha:{ fn: 'ekstrakDataSKUsaha', args: ['base64Data', 'mimeType'] },
  aiDeskripsiProduk: { fn: 'generateProductDescription', args: ['base64Image', 'mimeType'] },
  bacaDaftarHadir: { fn: 'bacaDaftarHadirAI', args: ['base64Data', 'mimeType', 'token'] },
  aiEkstrakUndangan: { fn: 'aiEkstrakSuratUndangan', args: ['token', 'base64Data', 'mimeType', 'originalName'] },
  aiScanDasarUndangan: { fn: 'ekstrakDasarUndangan', args: ['token', 'base64Data', 'mimeType'] },
  aiMaksudPerjadin:  { fn: 'aiDraftMaksudPerjadin',  args: ['token', 'teksSingkat', 'tujuan'] },
  aiLaporanPerjadin: { fn: 'aiGenerateLaporanPerjadin', args: ['token', 'sptData', 'catatanKasar'] },
  aiSk: { fn: 'aiGenerateSK', args: ['token', 'jenisSK', 'detailInput'] },
  pendudukStats: { fn: 'getPendudukStats',      args: [] },
  aiPenduduk:    { fn: 'aiSmartQueryPenduduk', args: ['token', 'question'] },
  aiPendudukChat:{ fn: 'askAIPenduduk',          args: ['pertanyaan'] },
  aiAdvisor:     { fn: 'askAIAdvisor',          args: ['token', 'question', 'historyJson'] },
  deteksiHama:   { fn: 'deteksiHamaTanaman',    args: ['base64Data', 'mimeType'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  kualitasBadge: { fn: 'getDataQualityBadges',  args: [] },
  keuangan:  { fn: 'getBukuKas',             args: ['filter', 'token'] },
  apbMaster: { fn: 'getAPBMasterRekening',   args: ['token'] },
  apbKam:    { fn: 'getAPBKamList',          args: ['tahun'] },
  sumberDana:{ fn: 'getSumberDana',          args: ['tahun'] },
  rakKas:    { fn: 'getRAKList',             args: ['tahun', 'token'] },
  rabKegiatan: { fn: 'getRABKegiatan',        args: ['filter', 'token'] },
  rabItem:     { fn: 'getRABItem',            args: ['id'] },
  rabRealisasi:{ fn: 'getRABRealisasiKegiatan', args: ['id'] },
  dataEkspor:    { fn: 'getDataEkspor',         args: ['modul', 'rt'] },
  splpMetadata:  { fn: 'getSPLPMetadata',       args: [] },
  splpEkspor:    { fn: 'getEksporSPLP',         args: ['modul', 'filter'] },
  lapKeuBulanan: { fn: 'getLaporanKeuanganBulanan', args: ['tahun'] },
  lapKategori:   { fn: 'getLaporanPerKategori',     args: ['tahun', 'jenis'] },
  lapSumber:     { fn: 'getLaporanPerSumberDana',   args: ['tahun'] },
  lapLRA:        { fn: 'getLaporanLRA',             args: ['tahun', 'token'] },
  aiFinancialHealth: { fn: 'getAIFinancialHealth',  args: ['tahun', 'token'] },
  awasNara:      { fn: 'getAwasNaraFindings',      args: ['tahun', 'bulan', 'token'] },
  snapshotList:  { fn: 'getSnapshotList',           args: ['filter', 'token'] },
  rekonList:     { fn: '_rekonGetList',             args: ['status', 'token'] },
  rekonSummary:  { fn: 'getRekonsiliasiSummary',    args: ['token'] },
  pkStatus:      { fn: 'PK_getStatus',              args: ['tahun', 'token'] },
  nominatifSiltap: { fn: 'getSiltapFinal',    args: ['tahun', 'bulan'] },
  nominatifBpd:    { fn: 'getSiltapFinalBPD', args: ['tahun', 'bulan'] },
  nominatifRt:     { fn: 'getSiltapFinalRT',  args: ['tahun', 'bulan'] },
  nominatifGenerateSiltap: { fn: 'generateNominatifSiltap', args: ['tahun', 'bulan'] },
  nominatifGenerateBpd:    { fn: 'generateNominatifBPD',    args: ['tahun', 'bulan'] },
  nominatifGenerateRt:     { fn: 'generateNominatifRT',     args: ['tahun', 'bulan'] },
  ringkasanHariIni: { fn: 'getRingkasanHariIni', args: ['token'] },
  trendDashboard: { fn: 'getTrendDashboard',   args: ['token'] },
  dashboardAnalytics: { fn: 'getDashboardAnalytics', args: ['filter', 'token'] },
  approvalSaya:   { fn: 'getDaftarApprovalSaya', args: ['statusFilter', 'token'] },
  periodeBansos:  { fn: 'getPeriodeListBansos', args: [] },
  masterBidang:   { fn: 'getMasterBidang',     args: [] },
  masterSubBidang:{ fn: 'getMasterSubBidang',  args: ['bidang'] },
  lokasiAset:     { fn: 'getAsetDesaLokasiUnique', args: ['token'] },
  topProducts:    { fn: 'getTopProducts',      args: ['token'] },
  kasirMini:      { fn: 'getDashboardKasirMini', args: ['token'] },
  marketBasket:   { fn: 'getMarketBasketRecommendations', args: ['token', 'ids'] },
  countBadges:   { fn: 'getCountBadges',        args: [] },
  pengumumanAktif: { fn: 'getPengumumanAktif', args: [] },
  agendaBulan: { fn: 'getAgendaBulan', args: ['tahun', 'bulan', 'token'] },
  agendaById:  { fn: 'getAgendaById',  args: ['id'] },
  statusPengingatAgenda: { fn: 'getStatusPengingatAgenda', args: ['token'] },
  agendaDok:   { fn: 'getAgendaDokumentasiV2', args: ['filter', 'token'] },
  sektorKampung: { fn: 'getSektorKampung', args: ['token'] },
  spp:       { fn: 'getSPPList',             args: ['filter', 'token'] },
  sppStats:  { fn: 'getSPPStats',            args: ['tahun', 'token'] },
  sppById:   { fn: 'getSPPById',             args: ['id', 'token'] },
  sppItems:  { fn: 'getSPPItems',            args: ['id'] },
  spjBySpp:  { fn: 'getSPJBySppId',          args: ['id', 'token'] },
  spjChecklist: { fn: 'getChecklistWajibSPJ', args: ['id', 'token'] },
  pengaduan: { fn: 'getPengaduanList',       args: ['filter', 'token'] },
  bansos:    { fn: 'getBansos',              args: ['filter', 'token'] },
  bansosStat: { fn: 'getBansosStatistik',      args: ['tahun', 'token'] },
  bansosUsulan: { fn: 'getRekapUsulanBansosPerRT', args: [] },
  bansosAudit:  { fn: 'getAIBansosAudit',      args: ['tahun', 'token'] },
  agenda:    { fn: 'getAgenda',              args: ['filter', 'token'] },
  aset:      { fn: 'getAsetDesaList',        args: ['filter', 'token'] },
  katalog:   { fn: 'getKatalogAdmin',        args: ['filter'] },
  laporan:   { fn: 'getLaporanBulananData',  args: ['tahun', 'bulan', 'token'] },
  konvergensiData: { fn: 'getKonvergensiData', args: ['token'] },
  inactiveCount:   { fn: 'getInactiveCount',   args: [] },
  pendingItems:    { fn: 'checkPendingItems',  args: [] },
  suratBulanIni:   { fn: 'countSuratBulanIni', args: [] },
  statistikKeuangan: { fn: 'getStatistikKeuangan', args: ['tahun'] },
  serapanAnggaran: { fn: 'getSerapanAnggaran', args: ['token'] },
  kategoriKas:     { fn: 'getKategoriKas',     args: ['jenis'] },
  bkuById:         { fn: 'getBukuKasById',      args: ['id'] },
  rabItemById:     { fn: 'getRABItemById',      args: ['id'] },
  rabKegiatanById: { fn: 'getRABKegiatanById',  args: ['id'] },
  kodeLokasiAset:  { fn: 'getKodeLokasiAset',   args: ['token'] },
  peminjamanJatuhTempo: { fn: 'getAsetDesaPeminjamanAkanJatuhTempo', args: [] },
  peminjamanOverdue:    { fn: 'getAsetDesaPeminjamanOverdue',        args: [] },
  sisaStokAset:    { fn: 'getSisaStokAsetDesa', args: ['id'] },
  sdgsModuleState: { fn: 'getSDGsModuleState', args: [] },
  prodeskelData:   { fn: 'getDataProdeskel',   args: [] },
  petaAnalitik:    { fn: 'getPetaAnalyticsData', args: [] },
  detailAnalitikRT:{ fn: 'getDetailAnalyticsRT', args: ['rt'] },
  cockpitEkonomi:  { fn: 'getEconomicCockpitData', args: [] },
  sinergiKelompok:{ fn: 'getAnalisisSinergiKelompok', args: [] },
  seasonalEkonomi:{ fn: 'getSeasonalPatternData', args: ['token'] },
  prediksiHarga:   { fn: 'getPrediksiHargaAI', args: ['komoditasId', 'sumberId'] },
  prediksiPOS:     { fn: 'getPrediksiPenjualanPOS', args: [] },
  fotoBase64:      { fn: 'getFotoBase64',      args: ['url'] },
  cariAsetDesa:    { fn: 'cariAsetDesaByKeyword', args: ['keyword'] },
  namaWargaAset:   { fn: 'getNamaWargaByNikAset', args: ['nik'] },
  cariWargaProgram:{ fn: 'cariWargaProgram',   args: ['keyword', 'token'] },
  peringatanProgram:{ fn: 'getPeringatanProgram', args: ['token'] },

  lapDemografi:  { fn: 'getStatistikDemografiRT', args: ['rt', 'token'] },
  lapEkonomi:    { fn: 'getStatistikEkonomiAsetRT', args: ['rt', 'token'] },
  lapIndeks:     { fn: 'getIndeksKesejahteraan', args: ['filter'] },
  lapAnomali:    { fn: 'getAnomaliData',        args: ['filter', 'token'] },
  lapInsight:    { fn: 'getInsightDashboard',   args: ['token'] },
  lapKualitas:   { fn: 'getDataQualityScore',   args: [] },
  lapHealth:     { fn: 'getVillageHealthScore', args: [] },
  lapKorelasi:   { fn: 'getCrossModuleCorrelations', args: [] },
  lapPrediktif:  { fn: 'getPredictiveAlerts',   args: [] },
  lapKepatuhan:  { fn: 'getComplianceReport',   args: [] },
  lapBenchmark:  { fn: 'getBenchmarkComparison', args: [] },
  simpanBenchmark: { fn: 'saveBenchmarkData', args: ['data', 'token'], roles: ['SEKDES'] },
  lapTimeMachine:{ fn: 'getHistoricalStats',    args: ['tahun', 'bulan'] },
  lapTren:       { fn: 'getMultiYearTrend',     args: ['tahun'] },
  narasiBulanan: { fn: 'generateNarrativeReport', args: ['tahun', 'bulan'] },
  lapEksekutif:  { fn: 'getExecutiveSummaryIntegratif', args: ['tahun', 'token'] },
  pdfRingkasEksekutif: { fn: 'generateExecutiveSummaryPDF', args: ['token'], roles: ['SEKDES', 'ADMIN', 'KADES'] },
  lapInklusi:    { fn: 'getDashboardInklusi',     args: [] },
  lapSmart:      { fn: 'getSmartVillageAnalytics', args: ['filter', 'token'] },
  lapFraud:      { fn: 'getFraudDetectionData',  args: ['token'] },
  lapCashFlow:   { fn: 'getCashFlowForecast',    args: ['token', 'monthsBack'] },
  laporanAI:     { fn: 'aiQuestionToReport',     args: ['question', 'token'] },
  ekonomiInsight:{ fn: 'getInsightEkonomiAI',    args: [] },
  ekonomiPriceAlert: { fn: 'getAIPriceAlert',    args: ['token'] },
  bumdesRestock: { fn: 'getAISmartRestock',      args: ['token'] },
  posyanduAI:    { fn: 'getPosyanduAIInsight',   args: ['bidang', 'token'] },
  pembangunanAI: { fn: 'getAIDevelopmentInsight', args: ['tahun'] },
  sdgsAdvisor:   { fn: 'getAISDGsAdvisor',       args: ['token'] },
  indeksAdvisor: { fn: 'getPolicyAdvisorInsight', args: ['token'] },
  aiPickSurat:   { fn: 'aiPickTemplate',         args: ['token', 'prompt'] },
  modulTersedia: { fn: 'getModulTersedia',      args: [] },
  laporanCustom: { fn: 'getLaporanCustomList',   args: ['token'] },
  previewLaporanCustom: { fn: 'generateCustomReport', args: ['id', 'token'] },

  // --- Administrasi ---
  suratAgenda:   { fn: 'getSuratAgenda',        args: ['filter', 'token'] },
  bukuTamu:      { fn: 'getBukuTamu',           args: ['filter', 'token'] },
  ekspedisi:     { fn: 'getEkspedisiList',      args: ['filter', 'token'] },
  inventaris:    { fn: 'getInventaris',         args: ['filter', 'token'] },
  produkHukum:   { fn: 'getProdukHukumList',    args: ['filter', 'token'] },
  pemerintahan:  { fn: 'getPemerintahanProfilList', args: ['filter', 'token'] },
  pemerintahanBpd: { fn: 'getPemerintahanBpdList', args: ['filter', 'token'] },
  pemerintahanSejarah: { fn: 'getPemerintahanSejarahList', args: ['filter', 'token'] },
  ppidList:     { fn: 'getPPIDList',              args: ['kategori'] },
  registerLKD:   { fn: 'getRegisterLKDList',    args: ['filter', 'token'] },
  absensi:       { fn: 'getAbsensi',            args: ['filter', 'token'] },
  masterPegawai: { fn: 'getMasterPegawai', args: ['filter', 'token'] },
  absensiByTanggal: { fn: 'getAbsensiByTanggal', args: ['tanggal', 'token'] },
  absensiLaporan: { fn: 'getLaporanKinerjaBulanan', args: ['tahun', 'bulan', 'token'] },
  bumdesProfil: { fn: 'getBUMDesProfil', args: [] },
  pengumuman:    { fn: 'getPengumumanList',     args: ['filter', 'token'] },

  // --- Perjalanan Dinas ---
  perjadinSpt:   { fn: 'getSptList',            args: ['filter', 'token'] },
  sptById:       { fn: 'getSptById',            args: ['id', 'token'] },
  perjadinRingkas: { fn: 'getSptRingkas',       args: ['tahun'] },
  antriWarga: { fn: 'adminGetAntriWarga', args: ['filter'] },
  antrianEvents: { fn: 'antrianGetEvents',      args: ['filter', 'token'] },
  antrianTunggu: { fn: 'antrianGetDaftarTunggu', args: ['eventId'] },
  antrianLaporan: { fn: 'antrianGetLaporanEvent', args: ['eventId'] },

  // --- Posyandu & Kesehatan ---
  posyanduProfil:   { fn: 'getPosyanduProfil',  args: ['token'] },
  posyanduKader:    { fn: 'getPosyanduKaderList', args: ['filter', 'token'] },
  posyanduPengurus: { fn: 'getPosyanduPengurusList', args: ['filter', 'token'] },
  posyanduTP:       { fn: 'getPosyanduTPList',  args: ['filter', 'token'] },
  posyanduChecklist: { fn: 'getChecklistRegistrasiPosyandu', args: ['token'] },
  posyanduPeta:     { fn: 'getPosyanduPetaData', args: ['token'] },
  posyanduDash:     { fn: 'getDashboardPosyanduMenyeluruh', args: ['tahun', 'token'] },
  data6SPM:         { fn: 'getData6SPM',             args: ['tahun', 'token'] },
  bankSoalSdidtk:   { fn: 'getBankSoalSDIDTK',       args: ['token'] },
  posyanduKesehatanDash: { fn: 'getDashboardPosyandu', args: ['tahun', 'token'] },
  imunisasiScan:    { fn: 'scanStatusImunisasi',   args: ['token'] },
  posyanduPUDash:    { fn: 'getDashboardPU',        args: ['token'] },
  posyanduPendDash:  { fn: 'getDashboardPendidikan', args: ['token'] },
  posyanduRumahDash: { fn: 'getDashboardPerumahan', args: ['token'] },
  posyanduSosialDash:{ fn: 'getDashboardSosial',    args: ['token'] },
  posyanduTrantDash: { fn: 'getDashboardTrantibum', args: ['token'] },
  bencanaPeta:       { fn: '_bncGetPetaData',       args: ['token'] },

  // --- Ekonomi & Aset ---
  ekonomiIkhtisar: { fn: 'getIkhtisarEkonomiData', args: [] },
  riwayatHarga:    { fn: 'getRiwayatHargaKomoditas', args: ['filter', 'token'] },
  trenHarga:       { fn: 'getTrenHargaKomoditas',    args: ['filter', 'token'] },
  hargaTerbaru:    { fn: 'getHargaKomoditasTerbaru', args: ['filter', 'token'] },
  masterKomoditas: { fn: 'getMasterKomoditas',       args: ['filter'] },
  masterSumberHarga: { fn: 'getMasterSumberHarga',   args: ['filter'] },
  umkmList: { fn: 'getUMKM', args: ['filter', 'token'] },
  nelayanList: { fn: 'getKelompokNelayan', args: ['filter'] },
  kubList: { fn: 'getKUB', args: ['filter'] },
  poktanList: { fn: 'getPoktanList', args: ['filter'] },
  pokdakanList: { fn: 'getPokdakanList', args: ['filter'] },
  peternakList: { fn: 'getPeternakList', args: ['filter'] },
  pokdarwisList: { fn: 'getPokdarwisList', args: ['filter'] },
  pembangunan:     { fn: 'getPembangunanList',     args: ['filter', 'token'] },
  asetMutasi:      { fn: 'getAsetDesaMutasiList',  args: ['filter', 'token'] },
  asetDisposal:    { fn: 'getAsetDesaDisposalList', args: ['filter', 'token'] },
  katalogPublik:   { fn: 'getKatalogPublik',       args: ['filter'] },
  triggerOverBudget:   { fn: 'getTriggerOverBudgetStatus',   args: [] },
  triggerSnapshotAset:{ fn: 'getTriggerSnapshotAsetStatus', args: [] },
  triggerLapBulanan:   { fn: 'getTriggerLaporanBulananStatus', args: [] },
  triggerLapWA:        { fn: 'getStatusTriggerLaporanWA',   args: [] },
  lapBulananConfig:    { fn: 'getLaporanBulananConfig',     args: [] },
  triggerLapBulanan:   { fn: 'getTriggerLaporanBulananStatus', args: [] },
  triggerPeringatan:   { fn: 'getStatusTriggerPeringatanHarian', args: [] },
  ocrStatus:           { fn: 'getOcrStatus',                args: [] },
  arsipStatus:         { fn: 'getArsipStatus',              args: [] },

  // --- Program ---
  programDash:   { fn: 'getProgramDashboard',   args: ['token'] },
  programList:   { fn: 'getProgramList',        args: ['paramsJson', 'token'] },
  programRingkas:{ fn: 'getRingkasanLintasProgram', args: ['token'] },
  aiPengumuman:  { fn: 'generatePengumumanAI',  args: ['token', 'teksKasar'] },
  kapasitasList: { fn: 'getHasilKapasitasList', args: ['token'] },
  kapasitasIndikator: { fn: 'getIndikatorKapasitas', args: ['token'] },
  programDetail: { fn: 'getDetailProgramLengkap2', args: ['id', 'token'] },
  indikatorProgram: { fn: 'getIndikatorByProgram', args: ['programId', 'token'] },
  kegiatanProgram:  { fn: 'getKegiatanByProgram',  args: ['programId', 'token'] },
  penerimaProgram:  { fn: 'getPenerimaByProgram',  args: ['programId', 'token'] },

  // --- BUMDes ---
  bumdesDash:    { fn: 'getBUMDesDashboard',    args: ['token'] },
  bumdesKas:     { fn: 'getBUMDesKasList',      args: ['filter'] },
  bumdesUnit:    { fn: 'getBUMDesUnitList',     args: ['filter'] },
  bumdesLaporanUnit: { fn: 'getBUMDesLaporanUnit', args: ['unitId', 'tahun'] },
  bumdesUtang:   { fn: 'getBUMDesUtangList',     args: ['filter'] },
  bumdesPiutang: { fn: 'getBUMDesPiutangList',   args: ['filter'] },
  sakLabaRugi:   { fn: 'getBUMDesLabaRugi',      args: ['unitId', 'tahun', 'bulan'] },
  sakNeraca:     { fn: 'getBUMDesNeraca',        args: ['unitId', 'tahun', 'bulan'] },
  sakEkuitas:    { fn: 'getBUMDesPerubahanEkuitas', args: ['unitId', 'tahun', 'bulan'] },
  sakArusKas:    { fn: 'getBUMDesArusKas',       args: ['unitId', 'tahun', 'bulan'] },
  sesiKasirAktif:{ fn: 'getSesiKasirAktif',     args: ['token'] },
  riwayatKasir:  { fn: 'getRiwayatTransaksi',    args: ['token', 'filter'] },
  detailKasir:   { fn: 'getTransaksiDetail',     args: ['token', 'id'] },
  bumdesAset:    { fn: 'getBUMDesAsetTetapList', args: ['filter'] },

  // --- Lumbung & Bank Sampah ---
  lumbungDash:     { fn: 'getLumbungDashboard',      args: ['token'] },
  lumbungKomoditas:{ fn: 'getLumbungKomoditasList',  args: ['filter', 'token'] },
  lumbungTransaksi:{ fn: 'getLumbungTransaksiList',  args: ['filter', 'token'] },
  lumbungLaporan:  { fn: 'getLumbungLaporanBulanan', args: ['tahun', 'bulan', 'token'] },
  sampahDash:      { fn: 'getDashboardBankSampah',   args: ['tahun', 'token'] },
  sampahJenis:     { fn: 'getJenisSampahList',       args: ['filter'] },
  sampahNasabah:   { fn: 'getNasabahList',           args: ['filter', 'token'] },
  sampahSetoran:   { fn: 'getSetoranList',           args: ['filter', 'token'] },
  sampahPenarikan: { fn: 'getPenarikanList',         args: ['filter', 'token'] },
  bukuTabungan:    { fn: 'getBukuTabungan',           args: ['id', 'mulai', 'akhir', 'token'] },
  stokSampah:      { fn: 'getStokSemuaJenis',       args: ['token'] },
  sampahKas:       { fn: 'getKasBankList',           args: ['filter', 'token'] },
  sampahJual:      { fn: 'getPenjualanList',         args: ['filter', 'token'] },
  sampahJemput:    { fn: 'getPenjemputanList',       args: ['filter', 'token'] },
  sampahLaporan:   { fn: 'getLaporanBankSampahBulanan', args: ['tahun', 'bulan', 'token'] },

  // --- Potensi, SDGs, Indeks Desa ---
  potensiDash:   { fn: 'getDashboardPotensi',   args: ['token'] },
  potensiSda:    { fn: 'getPotensiSdaList',     args: ['filter', 'token'] },
  potensiSdm:    { fn: 'getPotensiSdmList',     args: ['filter', 'token'] },
  potensiPrasarana: { fn: 'getPotensiPrasaranaList', args: ['filter', 'token'] },
  potensiKelembagaan: { fn: 'getPotensiKelembagaanList', args: ['filter', 'token'] },
  sosbud:      { fn: 'getSosialBudayaList',   args: ['filter', 'token'] },
  sdgsRingkas:   { fn: 'getSDGsRingkasan',      args: ['filter'] },
  sdgsGoal1: { fn: 'getSDGsGoal1Data', args: ['filter', 'token'] },
  sdgsGoal2: { fn: 'getSDGsGoal2Data', args: ['filter', 'token'] },
  sdgsGoal3: { fn: 'getSDGsGoal3Data', args: ['filter', 'token'] },
  sdgsGoal4: { fn: 'getSDGsGoal4Data', args: ['filter', 'token'] },
  sdgsGoal5: { fn: 'getSDGsGoal5Data', args: ['filter', 'token'] },
  sdgsGoal6: { fn: 'getSDGsGoal6Data', args: ['filter', 'token'] },
  sdgsGoal7: { fn: 'getSDGsGoal7Data', args: ['filter', 'token'] },
  sdgsGoal8: { fn: 'getSDGsGoal8Data', args: ['filter', 'token'] },
  sdgsGoal9: { fn: 'getSDGsGoal9Data', args: ['filter', 'token'] },
  sdgsGoal10: { fn: 'getSDGsGoal10Data', args: ['filter', 'token'] },
  sdgsGoal11: { fn: 'getSDGsGoal11Data', args: ['filter', 'token'] },
  sdgsGoal12: { fn: 'getSDGsGoal12Data', args: ['filter', 'token'] },
  sdgsGoal13: { fn: 'getSDGsGoal13Data', args: ['filter', 'token'] },
  sdgsGoal14: { fn: 'getSDGsGoal14Data', args: ['filter', 'token'] },
  sdgsGoal15: { fn: 'getSDGsGoal15Data', args: ['filter', 'token'] },
  sdgsGoal16: { fn: 'getSDGsGoal16Data', args: ['filter', 'token'] },
  sdgsGoal17: { fn: 'getSDGsGoal17Data', args: ['filter', 'token'] },
  indeksDesaSnapshot: { fn: 'getIndeksDesaSnapshot', args: ['tahun', 'token'] },
  indeksReferensi:   { fn: 'getIndeksDesaReferensi', args: ['token'] },

  // --- Sistem ---
  users:         { fn: 'getUsersList',          args: ['token'] },
  usersV2:       { fn: 'getUsersListV2',       args: ['token'] },
  tvDashboardV2: { fn: 'getTVDashboardV2',     args: [] },
  tvVideoList:   { fn: 'tvVideoList',          args: ['token'] },
  userLog:       { fn: 'getUserLog',            args: ['token', 'limit'] },
  auditTrail:    { fn: 'getAuditTrail',         args: ['token', 'filter'] },
  settings:      { fn: 'getAllSettingsFresh',   args: [] },

  // --- Peta Terpadu (GIS) ---
  gisPeta:       { fn: 'getGISData',            args: [] },
  gisChoropleth: { fn: 'getGISChoroplethData',  args: [] },

  // --- Pencarian global di topbar ---
  cariGlobal:    { fn: 'searchAllModules',      args: ['keyword'] },

  // --- Posyandu (sub-tab) ---
  posyanduBalita:   { fn: 'getBalitaList',          args: ['filter', 'token'] },
  posyanduHamil:    { fn: 'getIbuHamilList',        args: ['filter', 'token'] },
  ancList:          { fn: 'getAncList',             args: ['filter', 'token'] },
  sdidtkList:       { fn: 'getSDIDTKList',          args: ['filter'] },
  posyanduUkur:     { fn: 'getPengukuranList',      args: ['filter', 'token'] },
  grafikTumbuh:     { fn: 'getGrafikPertumbuhan',   args: ['id', 'token'] },
  posyanduKamling:  { fn: 'getPosKamlingList',      args: ['filter', 'token'] },
  posyanduKejadian: { fn: 'getTrantibumKejadianList', args: ['filter', 'token'] },
  posyanduSosial:   { fn: 'getSosialList',          args: ['filter', 'token'] },
  posyanduBantuan:  { fn: 'getSosialBantuanList',   args: ['filter', 'token'] },
  posyanduRumah:    { fn: 'getPerumahanList',       args: ['filter', 'token'] },
  posyanduPU:       { fn: 'getPUInfrastrukturList', args: ['filter', 'token'] },
  posyanduAnak:     { fn: 'getPendidikanAnakList',  args: ['filter', 'token'] },
  posyanduKegiatan: { fn: 'getPendidikanKegiatanList', args: ['filter', 'token'] },
  posyanduPustaka:  { fn: 'getPerpustakaanList',    args: ['filter', 'token'] },
  posyanduAPE:      { fn: 'getAPEList',             args: ['filter', 'token'] },
  posyanduLinmas:   { fn: 'getLinmasList',          args: ['filter', 'token'] },

  // --- Aset Warga & Aset Desa (peta/statistik) ---
  asetRumah:      { fn: 'getKepemilikanRumah',      args: ['filter'] },
  asetLahan:      { fn: 'getKepemilikanLahan',      args: ['filter'] },
  asetTambak:     { fn: 'getKepemilikanTambak',     args: ['filter'] },
  asetTernak:     { fn: 'getKepemilikanTernak',     args: ['filter'] },
  asetAlatProduksi: { fn: 'getKepemilikanAlatProduksi', args: ['filter'] },
  asetTransportasi: { fn: 'getKepemilikanTransportasi', args: ['filter'] },
  asetAlatTangkap:  { fn: 'getKepemilikanAlatTangkap',   args: ['filter'] },
  asetWargaPeta:  { fn: 'getAsetPetaData',       args: ['token'] },
  asetWargaPinjam:{ fn: '_awPinjamGetList',      args: ['filter', 'token'] },
  asetMilikWarga: { fn: '_awPinjamGetAsetWargaMilik', args: ['nik'] },
  pinjamTriggerStatus: { fn: '_awPinjamGetTriggerTelegramStatus', args: [] },
  asetDesaPeta:   { fn: 'getAsetDesaPetaData',   args: ['token'] },
  asetDesaStats:  { fn: 'getAsetDesaStatsExtended', args: ['token'] },
  asetById:        { fn: 'getAsetDesaById',          args: ['id', 'token'] },
  asetMaintenance: { fn: 'getAsetDesaMaintenance',   args: ['id'] },
  asetMutasiAset:  { fn: 'getAsetDesaMutasiByAset',  args: ['id'] },
  asetPeminjamanAset: { fn: 'getAsetDesaPeminjaman', args: ['id'] },
  asetWargaDashboard: { fn: 'getAsetDashboardData', args: [] },
  masterKodeAset: { fn: 'getMasterKodeAset',       args: ['golongan'] },
  previewAsetDok: { fn: 'previewDokumenAset',       args: ['jenis', 'tahun'] },
  previewKir:     { fn: 'previewKIR',               args: ['lokasi'] },
  previewDisposal:{ fn: 'previewBeritaAcaraDisposal', args: ['id'] },
  previewSemester:{ fn: 'previewLaporanSemesterAset', args: ['tahun', 'semester'] },
  batasWilayah:  { fn: 'getBatasWilayahList',    args: [] },
  backupStatus:   { fn: 'getBackupStatus',           args: [] },
  backupList:     { fn: 'listBackups',               args: [] },
  backupPwdStatus:{ fn: 'getBackupPasswordStatus',   args: ['token'] },

  // --- Keuangan lanjutan (Patch b): DPA / Alur SPP / BKU / LPJ / RKK / Info Publik ---
  dpaInfo: { fn: 'getDPAInfo_',              args: ['id', 'token'] },
  dpaLog:  { fn: 'getDPALog',               args: ['id', 'token'] },
  kegiatanSPP: { fn: 'getKegiatanUntukSPP',  args: ['tahun', 'token'] },
  sppPemeriksaan: { fn: 'getPemeriksaanSPP_', args: ['id', 'token'] },
  sppJatuhTempo: { fn: 'getSPPJatuhTempo_',  args: ['tahun', 'token'] },
  laporanAkhirStatus: { fn: 'getLaporanAkhirStatus_', args: ['tahun', 'token'] },
  bkuStatus: { fn: 'getStatusLaporanBKU_',   args: ['tahun', 'token'] },
  bukuPembantu: { fn: 'getBukuPembantu_',    args: ['jenis', 'tahun', 'bulan', 'token'] },
  lpjAkhir: { fn: 'getLPJAkhirTahun_',       args: ['tahun', 'token'] },
  laporanSemester: { fn: 'getLaporanSemester_', args: ['tahun', 'token'] },
  penarikanRKK: { fn: 'getPenarikanRKK_',    args: ['tahun', 'token'] },
  infoPublik: { fn: 'getPengaturanInfoPublik_', args: ['tahun', 'token'] },
  infoPublikLaporan: { fn: 'getInfoPublikLaporan', args: ['tahun'] },
  statusPajak: { fn: 'statusPajak',          args: [] },
  saranPajak: { fn: 'saranPajakSPP',         args: ['kodeRek', 'bruto', 'punyaNpwp', 'token'] }
};

/**
 * Whitelist aksi TULIS lewat action=module.write.
 * Hanya fungsi yang sudah punya validasi internal sendiri yang boleh masuk.
 * Setiap aksi juga dibatasi role agar tidak bergantung pada _authSoft_ bawaan GAS.
 */
var _API_MODULE_WRITE_MAP_ = {
  generateSurat:        { fn: 'generateSurat',        args: ['payload', 'token'],
    roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'USER'] },
  editSuratDraft:       { fn: 'editSuratDraft',       args: ['id', 'payload', 'token'],
    roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'USER'] },
  submitSuratKeSekdes:  { fn: 'submitSuratKeSekdes',  args: ['id', 'token'],
    roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'USER'] },
  undanganMassal: { fn: 'generateUndanganMassal', args: ['payload', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  setSuratCounter: { fn: 'setSuratCounterBulk', args: ['tahun', 'data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  aktifkanPembersihanDraft: { fn: 'installTriggerCleanupDrafts', args: [], roles: ['SEKDES', 'ADMIN'] },
  nonaktifkanPembersihanDraft: { fn: 'disableTriggerCleanupDrafts', args: [], roles: ['SEKDES', 'ADMIN'] },
  setSaldoAwal:      { fn: 'setSaldoAwalBulk',      args: ['tahun', 'listSaldo', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  saveNominatifSiltapW: { fn: 'saveNominatifSiltap', args: ['tahun', 'bulan', 'dataArray', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  saveNominatifBpdW:    { fn: 'saveNominatifBPD',    args: ['tahun', 'bulan', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  saveNominatifRtW:     { fn: 'saveNominatifRT',     args: ['tahun', 'bulan', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  generateSnapshotBulanW: { fn: 'generateSnapshotBulan', args: ['tahun', 'bulan', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },
  generateSnapshotTahunW: { fn: 'generateSnapshotSetahun', args: ['tahun', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },
  approveSuratSekdes:   { fn: 'approveSuratSekdes',   args: ['id', 'token', 'catatan'],
    roles: ['SEKDES', 'ADMIN'] },
  rejectSuratSekdes:    { fn: 'rejectSuratSekdes',    args: ['id', 'token', 'catatan'],
    roles: ['SEKDES', 'ADMIN'] },
  approveSuratKades:    { fn: 'approveSuratKades',    args: ['id', 'token', 'catatan'],
    roles: ['KADES', 'ADMIN'] },
  rejectSuratKades:     { fn: 'rejectSuratKades',     args: ['id', 'token', 'catatan'],
    roles: ['KADES', 'ADMIN'] },

  // --- Bansos ---
  tambahBansos: { fn: 'tambahBansos', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editBansos:   { fn: 'editBansos',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusBansos:  { fn: 'hapusBansos',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },

  // --- Pengaduan ---
  tambahPengaduan: { fn: 'tambahPengaduan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES', 'WARGA'] },
  editPengaduan:   { fn: 'editPengaduan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusPengaduan:  { fn: 'hapusPengaduan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Agenda ---
  tambahAgenda: { fn: 'tambahAgendaV2', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editAgenda:   { fn: 'editAgendaV2',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusAgenda:  { fn: 'hapusAgenda',    args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Administrasi ---
  tambahSuratAgenda: { fn: 'tambahSuratAgenda', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editSuratAgenda:   { fn: 'editSuratAgenda',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusSuratAgenda:  { fn: 'hapusSuratAgenda',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahBukuTamu:    { fn: 'tambahBukuTamu',    args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editBukuTamu:      { fn: 'editBukuTamu',      args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusBukuTamu:     { fn: 'hapusBukuTamu',     args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  jamKeluarTamu: { fn: 'setJamKeluarTamu', args: ['id', 'jamKeluar', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  scanSuratAI: { fn: 'ekstrakSuratMasuk', args: ['base64Data', 'mimeType', 'originalName', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAbsensiById: { fn: 'hapusAbsensiById', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahInventaris:  { fn: 'tambahInventaris',  args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editInventaris:    { fn: 'editInventaris',    args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusInventaris:   { fn: 'hapusInventaris',   args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahEkspedisi:   { fn: 'tambahEkspedisi',   args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editEkspedisi:     { fn: 'editEkspedisi',     args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusEkspedisi:    { fn: 'hapusEkspedisi',    args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahRegisterLKD: { fn: 'tambahRegisterLKD', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  editRegisterLKD:   { fn: 'editRegisterLKD',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'KADES'] },
  hapusRegisterLKD:  { fn: 'hapusRegisterLKD',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPemerintahanProfil: { fn: 'tambahPemerintahanProfil', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  editPemerintahanProfil:   { fn: 'editPemerintahanProfil',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  hapusPemerintahanProfil:  { fn: 'hapusPemerintahanProfil',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Kependudukan ---
  updatePenduduk: { fn: 'updatePenduduk', args: ['nik', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahPenduduk: { fn: 'tambahPendudukBaru', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  catatPeristiwaN: { fn: 'catatPeristiwa', args: ['payload', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusPenduduk:  { fn: 'hapusPenduduk',  args: ['nik', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahKIA: { fn: 'tambahKIA', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editKIA:   { fn: 'editKIA',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusKIA:  { fn: 'hapusKIA',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  importPenduduk: { fn: 'importPendudukMassal', args: ['rows', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  generateEksekutifPdf: { fn: 'generatePDFExecutiveIntegratif', args: ['tahun', 'token'], roles: ['SEKDES', 'ADMIN', 'KADES'] },
  bagikanLaporanWA: { fn: 'shareReportToWA', args: ['tahun', 'bulan', 'nomorWA', 'narasiAI', 'token'], roles: ['SEKDES', 'ADMIN'] },
  gisPdf: { fn: '_gisGeneratePDF', args: ['token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  templateImporPenduduk: { fn: 'generateTemplateImportPenduduk', args: [], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  benchmarkSistem: { fn: 'benchmarkPerforma', args: [], roles: ['SEKDES', 'ADMIN'] },
  tesLaporanPagi:  { fn: 'kirimPeringatanHarianTelegram', args: ['isTest'], roles: ['SEKDES', 'ADMIN'] },
  bersihkanCache:  { fn: 'clearCache',        args: [], roles: ['SEKDES', 'ADMIN'] },
  jalankanArsip:     { fn: 'arsipkanFileSuratLama', args: ['dryRun'], roles: ['SEKDES', 'ADMIN'] },
  pasangTriggerArsip:{ fn: 'setupAutoArsip',        args: [], roles: ['SEKDES', 'ADMIN'] },
  lepasTriggerArsip: { fn: 'disableAutoArsip',      args: [], roles: ['SEKDES', 'ADMIN'] },
  scanOrphan:        { fn: 'scanOrphanFiles',       args: ['opts'], roles: ['SEKDES', 'ADMIN'] },
  hapusOrphan:       { fn: 'hapusOrphanFiles',      args: ['fileIds', 'token'], roles: ['SEKDES', 'ADMIN'] },
  simpanSeksiLaporan: { fn: 'saveLaporanBulananSections', args: ['sections', 'token'], roles: ['SEKDES', 'ADMIN'] },
  pasangTriggerLapBulanan: { fn: 'installTriggerLaporanBulanan', args: ['token'], roles: ['SEKDES', 'ADMIN'] },
  lepasTriggerLapBulanan:  { fn: 'disableTriggerLaporanBulanan', args: [], roles: ['SEKDES', 'ADMIN'] },
  generateLaporanOtomatis: { fn: 'generateLaporanBulanan', args: ['tahun', 'bulan', 'token', 'kirim'], roles: ['SEKDES', 'ADMIN'] },
  pasangTriggerLapWA: { fn: 'installTriggerLaporanWA', args: ['nomorWA'], roles: ['SEKDES', 'ADMIN'] },
  lepasTriggerLapWA:  { fn: 'disableTriggerLaporanWA', args: [], roles: ['SEKDES', 'ADMIN'] },
  tesLaporanWA:       { fn: 'testKirimLaporanWA', args: ['token', 'nomor'], roles: ['SEKDES', 'ADMIN'] },
  tambahAnggotaKK: { fn: 'tambahAnggotaKK', args: ['nik', 'nomorKK', 'kedudukan', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusAnggotaKK:  { fn: 'hapusAnggotaKK',  args: ['nik', 'nomorKK', 'token'], roles: ['SEKDES', 'ADMIN'] },
  ekstrakKk:    { fn: 'ekstrakDataKK',       args: ['base64Data', 'mimeType', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  simpanHasilKK:{ fn: 'simpanHasilKK',       args: ['kk', 'anggota', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  simpanLinkKK: { fn: 'simpanLinkKK',        args: ['nomorKK', 'base64Data', 'mimeType', 'ext', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  simpanInfoKK: { fn: 'simpanKKInfoLengkap', args: ['nomorKK', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  sinkronKK:    { fn: 'sinkronisasiDataDariKK', args: ['updates', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  ekstrakKtp: { fn: 'ekstrakDataKTP', args: ['base64Data', 'mimeType', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  simpanKtp:  { fn: 'simpanKtpPenduduk', args: ['nik', 'base64Data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  simpanFoto: { fn: 'simpanFotoPenduduk', args: ['nik', 'base64Data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },

  simpanEkstensiPenduduk: { fn: 'simpanPendudukEkstensi', args: ['nik', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },

  // --- Keuangan: Buku Kas Umum ---
  tambahBKU: { fn: 'tambahBukuKas',    args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },
  editBKU:   { fn: 'editBukuKas',      args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },
  hapusBKU:  { fn: 'hapusBukuKas',     args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },
  finalBKU:  { fn: 'setStatusBukuKas', args: ['id', 'status', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },

  // --- Keuangan: APBKam & RAK ---
  tambahAPB: { fn: 'tambahAPBKam', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  editAPB:   { fn: 'editAPBKam',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  hapusAPB:  { fn: 'hapusAPBKam',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  simpanRAK: { fn: 'saveRAK',      args: ['tahun', 'dataArray', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  tambahSumberDana: { fn: 'tambahSumberDana', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  editSumberDana:   { fn: 'editSumberDana',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  hapusSumberDana:  { fn: 'hapusSumberDana',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahRABKegiatan: { fn: 'tambahRABKegiatan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  editRABKegiatan:   { fn: 'editRABKegiatan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  hapusRABKegiatan:  { fn: 'hapusRABKegiatan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahRABItem:     { fn: 'tambahRABItem',     args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  editRABItem:       { fn: 'editRABItem',       args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  hapusRABItem:      { fn: 'hapusRABItem',      args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  generateDokumenAset: { fn: 'generateDokumenAsetPDF', args: ['jenis', 'tahun', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  generateLapSemesterAset: { fn: 'generateLaporanSemesterAsetPDF', args: ['tahun', 'semester', 'token'], roles: ['SEKDES', 'ADMIN'] },
  simpanHargaMassal: { fn: 'simpanHargaKomoditasMassal', args: ['payload', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  pdfGaji:  { fn: 'generatePDF_DaftarGaji',  args: ['tahun', 'bulan', 'jenis', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  pdfLRA:   { fn: 'generatePDFLRA',         args: ['tahun', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  buatLinkLaporan: { fn: 'createPublicReportLink', args: ['jenis', 'parameter', 'expiredDays', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  pdfHadir: { fn: 'generatePDF_DaftarHadir', args: ['tahun', 'bulan', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  uploadSkEkonomi: { fn: 'uploadFileSK', args: ['base64Data', 'namaFile', 'mimeType'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  uploadArsipHukum: { fn: 'uploadArsipFinalProdukHukum', args: ['token', 'base64Data', 'mimeType', 'originalName'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianBuat:        { fn: 'antrianBuatEvent',        args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianAktif:       { fn: 'antrianAktifkanEvent',   args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianSelesaiEvent:{ fn: 'antrianSelesaikanEvent', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianHapus:       { fn: 'antrianHapusEvent',      args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  antrianPanggil:     { fn: 'antrianPanggilBerikutnya', args: ['eventId', 'loket', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianAksi:        { fn: 'antrianAksiTerakhir',    args: ['eventId', 'aksi', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianLewati:      { fn: 'antrianLewati',          args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  antrianPanggilKembali: { fn: 'antrianPanggilKembali', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahUtangBumdes: { fn: 'tambahBUMDesUtang', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  editUtangBumdes:   { fn: 'editBUMDesUtang',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  hapusUtangBumdes:  { fn: 'hapusBUMDesUtang',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  tambahPiutangBumdes: { fn: 'tambahBUMDesPiutang', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  editPiutangBumdes:   { fn: 'editBUMDesPiutang',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  hapusPiutangBumdes:  { fn: 'hapusBUMDesPiutang',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  tambahTPPosyandu: { fn: 'tambahPosyanduTP', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editTPPosyandu:   { fn: 'editPosyanduTP',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusTPPosyandu:  { fn: 'hapusPosyanduTP',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  backupNow:       { fn: 'backupSpreadsheet', args: ['manual'], roles: ['SEKDES', 'ADMIN'] },
  setupBackupPwd:  { fn: 'setupBackupPassword', args: ['password', 'token'], roles: ['SEKDES', 'ADMIN'] },
  changeBackupPwd: { fn: 'changeBackupPassword', args: ['oldP', 'newP', 'token'], roles: ['SEKDES', 'ADMIN'] },
  restoreBackup:   { fn: 'restoreFromBackup', args: ['backupFileId', 'token', 'password'], roles: ['SEKDES', 'ADMIN'] },

  // --- Keuangan: SPP & SPJ ---
  tambahSPP:    { fn: 'tambahSPP',    args: ['data', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  editSPP:      { fn: 'editSPP',      args: ['id', 'data', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  ajukanSPP:    { fn: 'ajukanSPP',    args: ['id', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  verifikasiSPP:{ fn: 'verifikasiSPP', args: ['id', 'status', 'catatan', 'token'], roles: ['SEKDES', 'ADMIN'] },
  setujuiSPP:   { fn: 'setujuiSPP',   args: ['id', 'status', 'catatan', 'token'], roles: ['KADES', 'ADMIN'] },
  cairkanSPP:   { fn: 'cairkanSPP',   args: ['id', 'token'], roles: ['BENDAHARA', 'ADMIN', 'KAUR_KEU'] },
  hapusSPP:     { fn: 'hapusSPP',     args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Keuangan: SPJ & unggah dokumen ---
  simpanSPJ:  { fn: 'simpanSPJFull',    args: ['headerData', 'dokumenData', 'token'], roles: ['BENDAHARA', 'SEKDES', 'ADMIN', 'OPERATOR', 'KAUR_KASI'] },
  uploadDrive:{ fn: 'uploadFileToDrive', args: ['base64Data', 'fileName', 'mimeType', 'token'], roles: ['BENDAHARA', 'SEKDES', 'ADMIN', 'OPERATOR', 'KAUR_KASI'] },
  uploadFotoAset: { fn: '_uploadFotoAset', args: ['base64Data', 'mimeType', 'fileName'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  uploadDokumenAset: { fn: '_uploadDokumenAsetDesa', args: ['base64Data', 'mimeType', 'fileName'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  uploadFotoPembangunan: { fn: '_uploadFotoPembangunan', args: ['base64Data', 'mimeType', 'fileName'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  uploadFotoPengaduan: { fn: '_uploadFotoPengaduan', args: ['base64Data', 'mimeType', 'fileName'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'WARGA'] },
  uploadFotoAgenda: { fn: 'uploadFotoAgenda', args: ['id', 'base64Data', 'mimeType', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusFotoAgenda: { fn: 'hapusFotoAgenda', args: ['id', 'fileId', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  setPengingatAgenda: { fn: 'setPengingatAgenda', args: ['aktif', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tesPengingatAgenda: { fn: 'kirimTesPengingatAgenda', args: ['token'], roles: ['SEKDES', 'ADMIN'] },
  scanProdukPOS: { fn: 'ekstrakFotoProdukPOS', args: ['token', 'base64Data', 'mimeType'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  scanStrukPOS:  { fn: 'ekstrakStrukBelanjaPOS', args: ['token', 'base64Data', 'mimeType'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  mergeSuratPdf: { fn: 'getMultipleSuratPdfBase64', args: ['ids', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'BENDAHARA'] },
  zipSuratArsip: { fn: 'downloadZipArsipSurat',     args: ['ids', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER', 'BENDAHARA'] },

  // --- Posyandu: Kesehatan, Trantibum, Pos Kamling ---
  tambahBalita:  { fn: 'tambahBalita',  args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editBalita:    { fn: 'editBalita',    args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusBalita:   { fn: 'hapusBalita',   args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahIbuHamil:{ fn: 'tambahIbuHamil', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editIbuHamil:  { fn: 'editIbuHamil',  args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusIbuHamil: { fn: 'hapusIbuHamil', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAnc: { fn: 'tambahAnc', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAnc:   { fn: 'editAnc',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAnc:  { fn: 'hapusAnc',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahSdidtk: { fn: 'tambahSDIDTK', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusSdidtk:  { fn: 'hapusSDIDTK',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  pdfPosyandu: { fn: 'generateLaporanPosyanduPDF', args: ['tahun', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahKejadian: { fn: 'tambahTrantibumKejadian', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editKejadian:   { fn: 'editTrantibumKejadian',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusKejadian:  { fn: 'hapusTrantibumKejadian',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPosKamling: { fn: 'tambahPosKamling', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPosKamling:   { fn: 'editPosKamling',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPosKamling:  { fn: 'hapusPosKamling',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPengukuran: { fn: 'tambahPengukuranAuto', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPengukuran:   { fn: 'editPengukuranAuto',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPengukuran:  { fn: 'hapusPengukuran',      args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPerumahan: { fn: 'tambahPerumahan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPerumahan:   { fn: 'editPerumahan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPerumahan:  { fn: 'hapusPerumahan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPU: { fn: 'tambahPUInfrastruktur', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPU:   { fn: 'editPUInfrastruktur',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPU:  { fn: 'hapusPUInfrastruktur',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahSosial: { fn: 'tambahSosial', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editSosial:   { fn: 'editSosial',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusSosial:  { fn: 'hapusSosial',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPendAnak: { fn: 'tambahPendidikanAnakFaseB', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPendAnak: { fn: 'editPendidikanAnakFaseB', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPendAnak: { fn: 'hapusPendidikanAnak', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPendKegiatan: { fn: 'tambahPendidikanKegiatan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPendKegiatan: { fn: 'editPendidikanKegiatan', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPendKegiatan: { fn: 'hapusPendidikanKegiatan', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPustaka: { fn: 'tambahPerpustakaan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPustaka: { fn: 'editPerpustakaan', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPustaka: { fn: 'hapusPerpustakaan', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAPE: { fn: 'tambahAPE', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAPE: { fn: 'editAPE', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAPE: { fn: 'hapusAPE', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahKader: { fn: 'tambahPosyanduKader', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editKader: { fn: 'editPosyanduKader', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusKader: { fn: 'hapusPosyanduKader', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPengurus: { fn: 'tambahPosyanduPengurus', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPengurus: { fn: 'editPosyanduPengurus', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPengurus: { fn: 'hapusPosyanduPengurus', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahSosBantuan: { fn: 'tambahSosialBantuan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editSosBantuan: { fn: 'editSosialBantuan', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusSosBantuan: { fn: 'hapusSosialBantuan', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahBpd: { fn: 'tambahPemerintahanBpd', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  editBpd:   { fn: 'editPemerintahanBpd',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  hapusBpd:  { fn: 'hapusPemerintahanBpd',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahSejarah: { fn: 'tambahPemerintahanSejarah', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editSejarah:   { fn: 'editPemerintahanSejarah',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusSejarah:  { fn: 'hapusPemerintahanSejarah',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPpid: { fn: 'tambahPPID', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editPpid:   { fn: 'editPPID',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusPpid:  { fn: 'hapusPPID',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahKatalog:   { fn: 'tambahKatalogProduk',  args: ['data'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'OPERATOR'] },
  editKatalog:     { fn: 'editKatalogProduk',    args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'OPERATOR'] },
  hapusKatalog:    { fn: 'hapusKatalogProduk',   args: ['id'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  toggleKatalog:   { fn: 'toggleTampilPublik',    args: ['id'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  uploadFotoKatalog: { fn: 'uploadFotoKatalog', args: ['base64Data', 'namaFile'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'OPERATOR'] },
  pulihkanKatalog: { fn: 'pulihkanKatalogProduk', args: ['id'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  simpanAbsensi: { fn: 'simpanAbsensiHarian', args: ['tanggal', 'listAbsensi', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusAbsensi:  { fn: 'hapusAbsensiHarian',  args: ['tanggal', 'token'], roles: ['SEKDES', 'ADMIN'] },
  simpanProfilBumdes: { fn: 'simpanBUMDesProfil', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  setStatusAntri: { fn: 'adminSetAntriWargaStatus', args: ['id', 'status', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  mintaOtp:      { fn: 'requestOtpKritis', args: ['aksi', 'contextId', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'OPERATOR', 'KAUR_KASI', 'KADES'] },
  verifikasiOtp: { fn: 'verifyOtpKritis',  args: ['otpId', 'kode', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'OPERATOR', 'KAUR_KASI', 'KADES'] },
  tutupBuku:     { fn: 'PK_tutupBukuWithOtp', args: ['tahun', 'bulan', 'catatan', 'otpToken', 'token'], roles: ['SEKDES', 'ADMIN', 'KAUR_KEU', 'BENDAHARA'] },
  bukaKunci:     { fn: 'PK_bukaKunciWithOtp', args: ['tahun', 'bulan', 'otpToken', 'token'], roles: ['SEKDES', 'ADMIN'] },
  pdfSPP:      { fn: 'generatePdfSPP',      args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'KAUR_KASI', 'OPERATOR'] },
  pdfSPTB:     { fn: 'generatePDF_SPTB',    args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'KAUR_KASI', 'OPERATOR'] },
  pdfKwitansi: { fn: 'generatePDF_Kwitansi', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'KAUR_KASI', 'OPERATOR'] },
  pdfBAST: { fn: 'generatePDF_BAST', args: ['id', 'p1', 'p2', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'KAUR_KASI', 'OPERATOR'] },
  pdfBAHP: { fn: 'generatePDF_BAHP', args: ['id', 'p1', 'p2', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'KAUR_KASI', 'OPERATOR'] },
  pdfSPK:  { fn: 'generatePDF_SPK',  args: ['id', 'dataPenyedia', 'dataTPK', 'token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA', 'KAUR_KASI', 'OPERATOR'] },
  importMutasi:    { fn: 'importMutasiBank',     args: ['base64','fileName','bank','token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  autoMatchBank:   { fn: 'autoMatchMutasiBank',  args: ['token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  manualMatchBank: { fn: 'confirmManualMatch',   args: ['bankId','bkuId','token'], roles: ['SEKDES', 'ADMIN', 'BENDAHARA'] },
  tambahKomoditasLumbung: { fn: 'tambahLumbungKomoditas', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editKomoditasLumbung:   { fn: 'editLumbungKomoditas',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusKomoditasLumbung:  { fn: 'hapusLumbungKomoditas',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahTransaksiLumbung: { fn: 'tambahLumbungTransaksi', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editTransaksiLumbung:   { fn: 'editLumbungTransaksi',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusTransaksiLumbung:  { fn: 'hapusLumbungTransaksi',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPembangunan: { fn: 'tambahPembangunan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editPembangunan:   { fn: 'editPembangunan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusPembangunan:  { fn: 'hapusPembangunan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPegawaiMaster: { fn: 'tambahMasterPegawai', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editPegawaiMaster:   { fn: 'editMasterPegawai',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusPegawaiMaster:  { fn: 'hapusMasterPegawai',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  hapusSptPerjadin:    { fn: 'hapusSpt',            args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahSptPerjadin:   { fn: 'tambahSpt',          args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  pdfSptPerjadin: { fn: 'generatePdfSpt', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  pdfSpdPerjadin: { fn: 'generatePdfSpd', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  zipSptPerjadin: { fn: 'downloadZipSpt', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  simpanLaporanPerjadin: { fn: 'simpanLaporanPerjadin', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahLaporanCustom: { fn: 'tambahLaporanCustom', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusLaporanCustom:  { fn: 'hapusLaporanCustom',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetRumah: { fn: 'tambahKepemilikanRumah', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetRumah:   { fn: 'editKepemilikanRumah',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetRumah:  { fn: 'hapusKepemilikanRumah',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetLahan: { fn: 'tambahKepemilikanLahan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetLahan:   { fn: 'editKepemilikanLahan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetLahan:  { fn: 'hapusKepemilikanLahan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetTambak: { fn: 'tambahKepemilikanTambak', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetTambak:   { fn: 'editKepemilikanTambak',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetTambak:  { fn: 'hapusKepemilikanTambak',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetTernak: { fn: 'tambahKepemilikanTernak', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetTernak:   { fn: 'editKepemilikanTernak',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetTernak:  { fn: 'hapusKepemilikanTernak',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetAlatProduksi: { fn: 'tambahKepemilikanAlatProduksi', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetAlatProduksi:   { fn: 'editKepemilikanAlatProduksi',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetAlatProduksi:  { fn: 'hapusKepemilikanAlatProduksi',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetTransportasi: { fn: 'tambahKepemilikanTransportasi', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetTransportasi:   { fn: 'editKepemilikanTransportasi',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetTransportasi:  { fn: 'hapusKepemilikanTransportasi',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahAsetAlatTangkap: { fn: 'tambahKepemilikanAlatTangkap', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editAsetAlatTangkap:   { fn: 'editKepemilikanAlatTangkap',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusAsetAlatTangkap:  { fn: 'hapusKepemilikanAlatTangkap',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPotensiSda: { fn: 'tambahPotensiSda', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPotensiSda:   { fn: 'editPotensiSda',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPotensiSda:  { fn: 'hapusPotensiSda',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPotensiSdm: { fn: 'tambahPotensiSdm', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPotensiSdm:   { fn: 'editPotensiSdm',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPotensiSdm:  { fn: 'hapusPotensiSdm',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPotensiKelembagaan: { fn: 'tambahPotensiKelembagaan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPotensiKelembagaan:   { fn: 'editPotensiKelembagaan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPotensiKelembagaan:  { fn: 'hapusPotensiKelembagaan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPotensiPrasarana: { fn: 'tambahPotensiPrasarana', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPotensiPrasarana:   { fn: 'editPotensiPrasarana',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPotensiPrasarana:  { fn: 'hapusPotensiPrasarana',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahSosbud: { fn: 'tambahSosialBudaya', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editSosbud:   { fn: 'editSosialBudaya',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusSosbud:  { fn: 'hapusSosialBudaya',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahKasBank: { fn: 'tambahKasBank', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editKasBank:   { fn: 'editKasBank',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusKasBank:  { fn: 'hapusKasBank',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahJualSampah: { fn: 'tambahPenjualan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editJualSampah:   { fn: 'editPenjualan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusJualSampah:  { fn: 'hapusPenjualan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahJemputSampah: { fn: 'tambahPenjemputan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editJemputSampah:   { fn: 'editPenjemputan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusJemputSampah:  { fn: 'hapusPenjemputan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  statusJemput: { fn: 'updateStatusPenjemputan', args: ['id', 'status', 'petugas', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },

  // --- Bank Sampah ---
  tambahNasabah: { fn: 'tambahNasabah', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editNasabah:   { fn: 'editNasabah',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusNasabah:  { fn: 'hapusNasabah',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahJenisSampah: { fn: 'tambahJenisSampah', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editJenisSampah:   { fn: 'editJenisSampah',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusJenisSampah:  { fn: 'hapusJenisSampah',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahSetoran: { fn: 'tambahSetoran', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editSetoran:   { fn: 'editSetoran',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusSetoran:  { fn: 'hapusSetoran',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPenarikan: { fn: 'tambahPenarikan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPenarikan:   { fn: 'editPenarikan',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPenarikan:  { fn: 'hapusPenarikan',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Aset Desa ---
  tambahAsetDesa: { fn: 'tambahAsetDesa', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editAsetDesa:   { fn: 'editAsetDesa',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusAsetDesa:  { fn: 'hapusAsetDesa',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahBatasWilayah: { fn: 'tambahBatasWilayah', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusBatasWilayah:  { fn: 'hapusBatasWilayah',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahMutasiAset: { fn: 'tambahAsetDesaMutasi', args: ['payload', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusMutasiAset:  { fn: 'hapusAsetDesaMutasi',  args: ['id', 'konfirmasiNama', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahDisposalAset: { fn: 'tambahAsetDesaDisposal', args: ['payload', 'token'], roles: ['SEKDES', 'ADMIN'] },
  hapusDisposalAset:  { fn: 'hapusAsetDesaDisposal',  args: ['id', 'konfirmasi', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahMaintenanceAset: { fn: 'tambahAsetDesaMaintenance', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahPeminjamanAset:  { fn: 'tambahAsetDesaPeminjaman',  args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahPinjamAsetWarga: { fn: '_awPinjamTambah', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  pasangTriggerPinjam: { fn: '_awPinjamInstallTriggerTelegram', args: [], roles: ['SEKDES', 'ADMIN'] },
  lepasTriggerPinjam:  { fn: '_awPinjamDisableTriggerTelegram', args: [], roles: ['SEKDES', 'ADMIN'] },

  // --- BUMDes: unit & kas ---
  tambahUnitBumdes: { fn: 'tambahBUMDesUnit', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'OPERATOR'] },
  editUnitBumdes:   { fn: 'editBUMDesUnit',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'OPERATOR'] },
  hapusUnitBumdes:  { fn: 'hapusBUMDesUnit',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },
  tambahKasBumdes:  { fn: 'tambahBUMDesKas',  args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  editKasBumdes:    { fn: 'editBUMDesKas',    args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  hapusKasBumdes:   { fn: 'hapusBUMDesKas',   args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },

  // --- BUMDes: sesi kasir & transaksi POS ---
  bukaKasir:      { fn: 'bukaSesiKasir',      args: ['token', 'unitId'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  tutupKasir:     { fn: 'tutupSesiKasir',     args: ['token', 'sessionId', 'uangFisikAktual', 'catatan'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  transaksiKasir: { fn: 'prosesTransaksiKasir', args: ['token', 'payload'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  perintahSuara: { fn: 'prosesPerintahSuara', args: ['token', 'teks'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  voidKasir:      { fn: 'voidTransaksiKasir',  args: ['token', 'id', 'alasan'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  kirimStrukWA:   { fn: 'kirimStrukWAPOS',     args: ['token', 'id', 'noWaTujuan'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA', 'OPERATOR'] },
  // --- Program & Dampak ---
  tambahIndikator: { fn: 'tambahIndikator', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusIndikator:  { fn: 'hapusIndikator',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahKegiatan:  { fn: 'tambahKegiatan',  args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusKegiatan:   { fn: 'hapusKegiatan',   args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahPenerima:  { fn: 'tambahPenerima',  args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPenerima:   { fn: 'hapusPenerima',   args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahTermin:    { fn: 'tambahTermin',    args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusTermin:     { fn: 'hapusTermin',     args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] }
  ,simpanKapasitas: { fn: 'simpanKapasitas', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] }
  ,editKapasitas:   { fn: 'editKapasitas',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] }
  ,hapusKapasitas:  { fn: 'hapusKapasitas',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahDokumen: { fn: 'tambahDokumenProgram', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusDokumen:  { fn: 'hapusDokumenProgram',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },

  // --- Pengaturan aplikasi ---
  simpanSetting:   { fn: 'updateSettingBulk', args: ['settings', 'token'], roles: ['SEKDES', 'ADMIN'] },
  sinkronData:     { fn: 'syncDataManual',    args: ['token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  tambahProgramN:  { fn: 'tambahProgram',      args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusProgramN:   { fn: 'hapusProgram',       args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  editProgramN:   { fn: 'editProgram',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editIndikatorN: { fn: 'editIndikator', args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tambahCapaianN: { fn: 'tambahCapaian', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  tesTelegram: { fn: 'testTelegramNotif', args: ['token'], roles: ['SEKDES', 'ADMIN'] },
  tesWA:       { fn: 'testFonnteNotif',   args: ['token', 'target'], roles: ['SEKDES', 'ADMIN'] },
  gantiPassword: { fn: 'gantiPasswordSendiri', args: ['token', 'oldP', 'newP'], roles: ['KADES', 'SEKDES', 'ADMIN', 'KAUR_KASI', 'BENDAHARA', 'OPERATOR', 'USER', 'BUMDES_ADMIN', 'BUMDES_PENGAWAS', 'WARGA'] },

  // --- Administrasi: Pengumuman & Produk Hukum ---
  tambahPengumuman: { fn: 'tambahPengumuman', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editPengumuman:   { fn: 'editPengumuman',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusPengumuman:  { fn: 'hapusPengumuman',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahProdukHukum: { fn: 'tambahProdukHukum', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  editProdukHukum:   { fn: 'editProdukHukum',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR'] },
  hapusProdukHukum:  { fn: 'hapusProdukHukum',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Indeks Desa & Kelola User ---
  simpanIndeksDesa: { fn: 'simpanIndeksDesaSnapshot', args: ['payload', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahUser: { fn: 'tambahUser', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  editUser:   { fn: 'editUser',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  hapusUser:  { fn: 'hapusUser',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  ubahUsernameUser: { fn: 'ubahUsername', args: ['id', 'usernameBaru', 'token'], roles: ['SEKDES', 'ADMIN'] },
  simpanUrutanUser: { fn: 'simpanUrutanUser', args: ['ids', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tvVideoInfo:   { fn: 'tvVideoInfo',   args: ['link', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tvVideoSimpan: { fn: 'tvVideoSimpan', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tvVideoAktif:  { fn: 'tvVideoAktif',  args: ['id', 'aktif', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tvVideoHapus:  { fn: 'tvVideoHapus',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tvUploadMulai: { fn: 'tvUploadMulai', args: ['nama', 'mime', 'ukuran', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tvUploadPotong:{ fn: 'tvUploadPotong', args: ['kunci', 'offset', 'b64', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tesOtpUser: { fn: 'testKirimOtpUser', args: ['chatId', 'token'], roles: ['SEKDES', 'ADMIN'] },

  // --- Ekonomi: pelaku usaha ---
  tambahUMKM: { fn: 'tambahUMKM', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editUMKM:   { fn: 'editUMKM',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusUMKM:  { fn: 'hapusUMKM',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahNelayan: { fn: 'tambahNelayanNew', args: ['data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editNelayan:   { fn: 'editNelayanNew',   args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusNelayan:  { fn: 'hapusKelompokNelayan', args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahKUB: { fn: 'tambahKUBNew', args: ['data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editKUB:   { fn: 'editKUBNew',   args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusKUB:  { fn: 'hapusKUB',     args: ['id', 'token'], roles: ['SEKDES', 'ADMIN'] },
  tambahPoktan: { fn: 'tambahPoktan', args: ['data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPoktan: { fn: 'editPoktan', args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPoktan: { fn: 'hapusPoktan', args: ['id'], roles: ['SEKDES', 'ADMIN'] },
  tambahPokdakan: { fn: 'tambahPokdakan', args: ['data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPokdakan: { fn: 'editPokdakan', args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPokdakan: { fn: 'hapusPokdakan', args: ['id'], roles: ['SEKDES', 'ADMIN'] },
  tambahPeternak: { fn: 'tambahPeternak', args: ['data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPeternak: { fn: 'editPeternak', args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPeternak: { fn: 'hapusPeternak', args: ['id'], roles: ['SEKDES', 'ADMIN'] },
  tambahPokdarwis: { fn: 'tambahPokdarwis', args: ['data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  editPokdarwis: { fn: 'editPokdarwis', args: ['id', 'data'], roles: ['SEKDES', 'ADMIN', 'OPERATOR', 'USER'] },
  hapusPokdarwis: { fn: 'hapusPokdarwis', args: ['id'], roles: ['SEKDES', 'ADMIN'] },

  // --- BUMDes: aset tetap ---
  tambahAsetTetapBumdes: { fn: 'tambahBUMDesAsetTetap', args: ['data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  editAsetTetapBumdes:   { fn: 'editBUMDesAsetTetap',   args: ['id', 'data', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN', 'BENDAHARA'] },
  hapusAsetTetapBumdes:  { fn: 'hapusBUMDesAsetTetap',  args: ['id', 'token'], roles: ['SEKDES', 'ADMIN', 'BUMDES_ADMIN'] },

  // --- Keuangan lanjutan (Patch b): role mengikuti _jagaPeran_ / _bkuJaga_ di GAS ---
  // Alur DPA / Pagu
  ajukanDPA:         { fn: 'ajukanDPA',         args: ['id', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  verifikasiDPA:     { fn: 'verifikasiDPA',     args: ['id', 'catatan', 'token'], roles: ['SEKDES', 'ADMIN'] },
  setujuiDPA:        { fn: 'setujuiDPA',        args: ['id', 'catatan', 'token'], roles: ['KADES', 'ADMIN'] },
  tolakDPA:          { fn: 'tolakDPA',          args: ['id', 'catatan', 'token'], roles: ['SEKDES', 'KADES', 'ADMIN'] },
  revisiDPA:         { fn: 'revisiDPA',         args: ['id', 'alasan', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  // Alur SPP lanjutan & pertanggungjawaban
  aturPelaksanaanSPP: { fn: 'aturPelaksanaanSPP', args: ['id', 'jenis', 'laporan', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  pertanggungjawabkanSPP: { fn: 'pertanggungjawabkanSPP', args: ['id', 'realisasi', 'tglBukti', 'catatan', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'] },
  periksaPJSPP:      { fn: 'periksaPertanggungjawabanSPP', args: ['id', 'setuju', 'catatan', 'token'], roles: ['SEKDES', 'ADMIN'] },
  selesaikanKegiatan: { fn: 'selesaikanKegiatan', args: ['id', 'tglSelesai', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN'] },
  laporAkhirKegiatan: { fn: 'laporAkhirKegiatan', args: ['id', 'tglLapor', 'catatan', 'token'], roles: ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN'] },
  // Alur BKU bulanan, pajak & panjar
  laporBKUBulanan:   { fn: 'laporBKUBulanan',   args: ['tahun', 'bulan', 'catatan', 'token'], roles: ['BENDAHARA', 'ADMIN', 'KAUR_KEU'] },
  verifikasiBKUBulanan: { fn: 'verifikasiBKUBulanan', args: ['tahun', 'bulan', 'setuju', 'catatan', 'token'], roles: ['SEKDES', 'ADMIN'] },
  setujuiBKUBulanan: { fn: 'setujuiBKUBulanan', args: ['tahun', 'bulan', 'setuju', 'catatan', 'token'], roles: ['KADES', 'ADMIN'] },
  catatSetoranPajak: { fn: 'catatSetoranPajak', args: ['payload', 'token'], roles: ['BENDAHARA', 'ADMIN', 'KAUR_KEU'] },
  catatPengembalianPanjar: { fn: 'catatPengembalianPanjar', args: ['id', 'tanggal', 'token'], roles: ['BENDAHARA', 'ADMIN', 'KAUR_KEU'] },
  // LPJ, Semester & CaLK
  simpanCaLK:        { fn: 'simpanCaLK',        args: ['tahun', 'teks', 'token'], roles: ['SEKDES', 'ADMIN'] },
  catatPenyampaianLPJ: { fn: 'catatPenyampaianLPJ', args: ['tahun', 'payload', 'token'], roles: ['SEKDES', 'KADES', 'ADMIN'] },
  catatPenyampaianSemester: { fn: 'catatPenyampaianSemester', args: ['tahun', 'payload', 'token'], roles: ['SEKDES', 'KADES', 'ADMIN'] },
  // Info Publik & Penarikan RKK
  aturInfoPublik:    { fn: 'aturInfoPublik',    args: ['tahun', 'payload', 'token'], roles: ['SEKDES', 'KADES', 'ADMIN'] },
  ajukanPenarikanRKK: { fn: 'ajukanPenarikanRKK', args: ['payload', 'token'], roles: ['BENDAHARA', 'ADMIN', 'KAUR_KEU'] },
  verifikasiPendamping: { fn: 'verifikasiPendamping', args: ['id', 'payload', 'token'], roles: ['SEKDES', 'ADMIN'] },
  setujuiPenarikanCamat: { fn: 'setujuiPenarikanCamat', args: ['id', 'payload', 'token'], roles: ['SEKDES', 'ADMIN'] },
  catatPencairanRKK: { fn: 'catatPencairanRKK', args: ['id', 'tanggal', 'token'], roles: ['BENDAHARA', 'ADMIN', 'KAUR_KEU'] }
};

/**
 * Whitelist baca PUBLIK (tanpa login) untuk halaman ?publik.
 * Hanya fungsi yang memang dirancang publik; setting dibatasi satu key.
 */
var _API_PUBLIC_READ_MAP_ = {
  info:        { fn: 'getKampungInfo',           args: [] },
  setting:     { fn: 'getSetting',               args: ['key'] },
  pengumuman:  { fn: 'getPengumumanAktif',       args: [] },
  apbkam:      { fn: 'getApbkamPublik',          args: ['tahun'] },
  villageNarrative: { fn: 'generateVillageNarrative', args: ['dataApbkam'] },
  katalog:     { fn: 'getKatalogPublik',         args: ['filter'] },
  umkm:        { fn: 'getUMKMPublik',            args: ['filter'] },
  harga:       { fn: 'getHargaKomoditasPublik',  args: [] },
  lumbung:     { fn: 'getLumbungPublik',         args: [] },
  sampah:      { fn: 'getKatalogBankSampahPublik', args: [] },
  hukum:       { fn: 'getProdukHukumPublik',     args: ['filter'] },
  ppid:        { fn: 'getPPIDPublik',            args: [] },
  pembangunan: { fn: 'getPembangunanPublik',     args: ['filter'] },
  program:     { fn: 'getProgramPublik',         args: [] },
  potensi:     { fn: 'getPotensiPublik',         args: [] },
  pemandu:     { fn: 'askPemanduKampung',        args: ['pertanyaan'] },
  ttsAudio:    { fn: 'getTTSAudio',              args: ['teks'] },
  antrianDisplay: { fn: 'antrianGetDisplayData', args: [] },
  tvDashboard:    { fn: 'getTVDashboardData',    args: [] },
  verifikasiSurat: { fn: 'verifikasiSuratToken',   args: ['token'] },
  asetWargaPublik: { fn: 'getAsetWargaPublik',    args: ['type', 'id'] },
  asetDesaPublik:  { fn: 'getAsetDesaPublik',     args: ['id'] },
  publicReport:    { fn: 'getPublicReportByToken', args: ['token'] },
  pantauAnggaran:  { fn: 'getPantauAnggaranData',  args: ['tahun'] },
  kioskEventAktif: { fn: 'antrianCekEventAktif', args: [] },
  kioskWargaKeyword: { fn: 'kioskCariWargaKeyword', args: ['keyword'] },
  kioskWarga:        { fn: 'kioskCariWarga',        args: ['nik'] },
  kioskTemplateList: { fn: 'kioskGetTemplateList',  args: [] },
  kioskTemplateDetail: { fn: 'kioskGetTemplateDetail', args: ['kode'] }
};

/** Aksi tulis publik khusus anjungan (sudah punya rate limit sendiri di backend). */
var _API_PUBLIC_WRITE_MAP_ = {
  ambilNomor: { fn: 'antrianAmbilNomor', args: ['payload'] },
  suratKiosk: { fn: 'kioskGenerateSurat', args: ['payload'] }
};

/**
 * Portal Warga memakai token warga sendiri (bukan sesi petugas).
 * Payload tetap divalidasi di backend oleh masing-masing fungsi.
 */
var _API_WARGA_READ_MAP_ = {
  profile:     { fn: 'wargaGetProfile',        args: ['token'] },
  keluarga:    { fn: 'wargaGetKeluarga',       args: ['token'] },
  surat:       { fn: 'wargaGetSurat',          args: ['token'] },
  bansos:      { fn: 'wargaGetBansos',         args: ['token'] },
  pengaduan:   { fn: 'wargaGetPengaduan',      args: ['token'] },
  profil360:   { fn: 'wargaGetProfil360',      args: ['token'] },
  antrianSaya: { fn: 'wargaGetAntrianSaya',    args: ['token'] },
  jenisSurat:  { fn: 'wargaGetJenisSuratUntukAntri', args: [] },
  pengumuman:  { fn: 'wargaGetPengumuman',     args: [] },
  kontak:      { fn: 'wargaGetKontak',         args: [] },
  agenda:      { fn: 'wargaGetAgenda',         args: [] },
  chatbot:     { fn: 'chatbotAsk',             args: ['question', 'token'] }
};

var _API_WARGA_WRITE_MAP_ = {
  submitPengaduan: { fn: 'wargaSubmitPengaduan', args: ['token', 'payload'] },
  ambilAntrian:    { fn: 'wargaAmbilAntrianSurat', args: ['token', 'payload'] },
  batalkanAntrian: { fn: 'wargaBatalkanAntrian', args: ['token', 'id'] },
  editAntrian:     { fn: 'wargaEditAntrian',    args: ['token', 'id', 'payload'] }
};

function _apiJsonOutput_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function _apiSetCorsHeadersNote_() {
  // Catatan: ContentService Web Apps memiliki batasan header CORS.
  // Praktik umum: set di response text; pengujian lintas-origin wajib dilakukan dari browser.
  // Jika gagal di produksi, pertimbangkan proxy di Vercel.
}

function _apiOk_(data) {
  return _apiJsonOutput_({ ok: true, data: data });
}

function _apiErr_(code, message, httpHintStatus) {
  // httpHintStatus tidak selalu dipakai Apps Script, tapi berguna untuk dokumentasi/logika.
  return _apiJsonOutput_({
    ok: false,
    error: {
      code: code || 'SERVER_ERROR',
      message: message || 'Terjadi kesalahan.'
    }
  });
}

function _apiReadJsonBody_(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return null;
    var raw = String(e.postData.contents || '').trim();
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}

function _apiGetAction_(e) {
  var action = '';
  if (e && e.parameter && e.parameter.action) {
    action = String(e.parameter.action || '').trim();
  }
  if (!action) {
    var body = _apiReadJsonBody_(e);
    if (body && body.action) action = String(body.action || '').trim();
  }
  return action;
}

function _apiGetBearerToken_(e) {
  // Apps Script Web Apps: header Authorization tidak selalu terekspos di e.headers pada semua mode.
  // Fallback stabil: query/body field "token". Coba header best-effort jika tersedia.
  try {
    if (e && e.parameter && e.parameter.token) {
      return String(e.parameter.token || '').trim();
    }
    var body = _apiReadJsonBody_(e);
    if (body && body.token) return String(body.token || '').trim();
    if (e && e.headers) {
      var h = e.headers.Authorization || e.headers.authorization || e.headers['Authorization'] || e.headers['authorization'];
      if (h) {
        var hs = String(h).trim();
        var m = hs.match(/^Bearer\s+(.+)$/i);
        if (m) return String(m[1] || '').trim();
        return hs;
      }
    }
  } catch (_ignore) {}
  return '';
}

function _apiRequireAuth_(e) {
  var token = _apiGetBearerToken_(e);
  if (!token) {
    return { ok: false, response: _apiErr_('AUTH_MISSING', 'Token tidak dikirim. Gunakan Authorization Bearer atau field token.') };
  }
  var v = verifySession(token);
  if (!v || !v.success) {
    var msg = (v && v.message) ? String(v.message) : 'Sesi tidak valid.';
    var code = /kadaluarsa|expired/i.test(msg) ? 'AUTH_EXPIRED' : 'AUTH_INVALID';
    return { ok: false, response: _apiErr_(code, msg) };
  }
  // Tandai sesi aktif untuk panggilan internal dalam request ini, karena banyak
  // fungsi gabungan memanggil fungsi lain tanpa meneruskan token.
  _SESI_AKTIF_ = token;
  _SESI_OK_ = true;
  return { ok: true, token: token, user: v.user };
}

function _apiHandlePublicAppInfo_(e) {
  try {
    // Wrapper aman: hanya field yang dibutuhkan layar login.
    var settings = {};
    try {
      if (typeof getAllSettingsFresh === 'function') {
        settings = getAllSettingsFresh() || {};
      } else {
        settings = getAllSettings() || {};
      }
    } catch (eSet) {
      settings = {};
    }

    var versi = '';
    try {
      if (typeof getSetting_ === 'function') {
        versi = String(getSetting_('VERSI_APLIKASI') || '').trim();
      } else if (typeof getSetting === 'function') {
        versi = String(getSetting('VERSI_APLIKASI') || '').trim();
      }
    } catch (eV) {
      versi = '';
    }

    var infoKampung = {
      NAMA_DESA: settings.NAMA_DESA || '',
      NAMA_KECAMATAN: settings.NAMA_KECAMATAN || '',
      NAMA_KABUPATEN: settings.NAMA_KABUPATEN || '',
      NAMA_KEPALA_DESA: settings.NAMA_KEPALA_DESA || ''
    };

    return _apiOk_({
      versi: versi,
      infoKampung: infoKampung
    });
  } catch (e) {
    return _apiErr_('SERVER_ERROR', String(e && e.message ? e.message : e));
  }
}

function _apiHandleAuthLogin_(e) {
  try {
    var body = _apiReadJsonBody_(e) || {};
    var username = body.username != null ? body.username : (e && e.parameter ? e.parameter.username : '');
    var password = body.password != null ? body.password : (e && e.parameter ? e.parameter.password : '');

    if (typeof login !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi login() tidak ditemukan di backend.');
    }

    var res = login(String(username || ''), String(password || ''));

    // login() existing bisa mengembalikan {success,message,...}
    if (!res || res.success !== true) {
      var msg = (res && res.message) ? String(res.message) : 'Login gagal.';
      var code = 'AUTH_INVALID';
      if (/dinonaktifkan/i.test(msg)) code = 'AUTH_DISABLED';
      if (/Terlalu banyak|rate limit/i.test(msg)) code = 'AUTH_RATE_LIMIT';
      return _apiErr_(code, msg);
    }

    // Normalisasi: bungkus data apa adanya agar frontend bisa transisi bertahap.
    return _apiOk_(res);
  } catch (e) {
    return _apiErr_('SERVER_ERROR', String(e && e.message ? e.message : e));
  }
}

/**
 * auth.verifyOtp — langkah ke-2 login 2FA.
 * Request: { "action": "auth.verifyOtp", "session_temp": "...", "kode": "123456" }
 * Respons sukses: { ok:true, data:{ success:true, token:"...", user:{...} } }
 */
function _apiHandleAuthVerifyOtp_(e) {
  try {
    var body = _apiReadJsonBody_(e) || {};
    var sessionTemp = body.session_temp != null ? body.session_temp : (e && e.parameter ? e.parameter.session_temp : '');
    var kode = body.kode != null ? body.kode : (e && e.parameter ? e.parameter.kode : '');

    if (typeof verifikasiOtp !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi verifikasiOtp() tidak ditemukan di backend.');
    }

    var res = verifikasiOtp(String(sessionTemp || ''), String(kode || ''));
    if (!res || res.success !== true) {
      var msg = (res && res.message) ? String(res.message) : 'Verifikasi OTP gagal.';
      var code = 'OTP_INVALID';
      if (/kadaluarsa|expired|terlalu lama/i.test(msg)) code = 'OTP_EXPIRED';
      if (/sesi/i.test(msg)) code = 'OTP_SESSION_INVALID';
      return _apiErr_(code, msg);
    }

    // Normalisasi: samakan bentuknya dengan auth.login.
    return _apiOk_({
      success: true,
      token: res.token || '',
      user: res.user || null,
      message: res.message || 'Login berhasil.'
    });
  } catch (e) {
    return _apiErr_('SERVER_ERROR', String(e && e.message ? e.message : e));
  }
}

function _apiHandleAuthMe_(e) {
  var auth = _apiRequireAuth_(e);
  if (!auth.ok) return auth.response;
  return _apiOk_({ user: auth.user });
}

function _apiHandleAuthLogout_(e) {
  var auth = _apiRequireAuth_(e);
  if (!auth.ok) return auth.response;
  try {
    if (typeof logout === 'function') {
      logout(auth.token);
    }
    return _apiOk_({ loggedOut: true });
  } catch (e) {
    return _apiErr_('SERVER_ERROR', String(e && e.message ? e.message : e));
  }
}

function _apiHandleAppStartup_(e) {
  var auth = _apiRequireAuth_(e);
  if (!auth.ok) return auth.response;
  try {
    if (typeof getAppStartupData !== 'function') {
      return _apiErr_('STARTUP_FAILED', 'Fungsi getAppStartupData() tidak ditemukan.');
    }
    var res = getAppStartupData(auth.token);
    if (!res || res.success !== true) {
      var msg = (res && (res.message || res.error)) ? String(res.message || res.error) : 'Gagal memuat data awal.';
      var code = /sesi|token|kadaluarsa|expired|tidak valid/i.test(msg) ? 'AUTH_INVALID' : 'STARTUP_FAILED';
      return _apiErr_(code, msg);
    }
    return _apiOk_(res);
  } catch (e) {
    return _apiErr_('STARTUP_FAILED', String(e && e.message ? e.message : e));
  }
}

/**
 * module.read — jembatan baca data modul dari fungsi GAS yang sudah ada.
 * Request: { action:'module.read', module:'penduduk', filter:{...} }
 * Hanya modul di _API_MODULE_READ_MAP_ yang diizinkan, dan wajib auth.
 */
function _apiNormalizeModuleResult_(res) {
  if (typeof res === 'string') {
    try { return JSON.parse(res); } catch (_ignore) { return { success: true, data: [], raw: res }; }
  }
  return res;
}

function _apiHandleModuleRead_(e) {
  var auth = _apiRequireAuth_(e);
  if (!auth.ok) return auth.response;
  try {
    var body = _apiReadJsonBody_(e) || {};
    var module = String(body.module || (e && e.parameter ? e.parameter.module : '') || '').trim();
    var cfg = _API_MODULE_READ_MAP_[module];
    if (!cfg) {
      return _apiErr_('BAD_REQUEST', 'Modul tidak dikenali: ' + module + '. Modul tersedia: ' + Object.keys(_API_MODULE_READ_MAP_).join(', '));
    }
    if (!_apiBisaBacaModul_(auth.user, cfg, module)) {
      return _apiErr_('FORBIDDEN', 'Role ini tidak memiliki akses baca modul: ' + module);
    }
    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;
    var fn = scope[cfg.fn];
    if (typeof fn !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi backend ' + cfg.fn + ' tidak ditemukan.');
    }

    var filter = (body.filter && typeof body.filter === 'object') ? body.filter : {};
    var args = [];
    for (var i = 0; i < cfg.args.length; i++) {
      var a = cfg.args[i];
      if (a === 'filter') args.push(filter);
      else if (a === 'token') args.push(auth.token);
      else if (a === 'tahun') args.push(filter.tahun || new Date().getFullYear());
      else if (a === 'bulan') args.push(filter.bulan || (new Date().getMonth() + 1));
      else if (a === 'paramsJson') args.push(JSON.stringify(filter.params || filter));
      else args.push(filter[a]);
    }

    var res = _apiNormalizeModuleResult_(fn.apply(null, args));
    return _apiOk_({ module: module, result: res });
  } catch (err) {
    return _apiErr_('MODULE_READ_FAILED', String(err && err.message ? err.message : err));
  }
}

/**
 * batch.read — beberapa module.read dalam SATU request.
 * Request: { action:'batch.read', items:[{ module:'x', filter:{...} }], token }
 */
function _apiHandleBatchRead_(e) {
  var auth = _apiRequireAuth_(e);
  if (!auth.ok) return auth.response;
  try {
    var body = _apiReadJsonBody_(e) || {};
    var items = Array.isArray(body.items) ? body.items : [];
    if (!items.length) return _apiErr_('BAD_REQUEST', 'items kosong');
    if (items.length > 10) items = items.slice(0, 10);
    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;
    var hasil = [];
    for (var n = 0; n < items.length; n++) {
      var it = items[n] || {};
      var module = String(it.module || '').trim();
      var cfg = _API_MODULE_READ_MAP_[module];
      if (!cfg) { hasil.push({ module: module, ok: false, error: 'Modul tidak dikenali' }); continue; }
      if (!_apiBisaBacaModul_(auth.user, cfg, module)) { hasil.push({ module: module, ok: false, error: 'FORBIDDEN: role tidak memiliki akses' }); continue; }
      var fn = scope[cfg.fn];
      if (typeof fn !== 'function') { hasil.push({ module: module, ok: false, error: 'Fungsi backend tidak ditemukan' }); continue; }
      try {
        var filter = (it.filter && typeof it.filter === 'object') ? it.filter : {};
        var args = [];
        for (var i = 0; i < cfg.args.length; i++) {
          var a = cfg.args[i];
          if (a === 'filter') args.push(filter);
          else if (a === 'token') args.push(auth.token);
          else if (a === 'tahun') args.push(filter.tahun || new Date().getFullYear());
          else if (a === 'bulan') args.push(filter.bulan || (new Date().getMonth() + 1));
          else if (a === 'paramsJson') args.push(JSON.stringify(filter.params || filter));
          else args.push(filter[a]);
        }
        hasil.push({ module: module, ok: true, result: _apiNormalizeModuleResult_(fn.apply(null, args)) });
      } catch (err) {
        hasil.push({ module: module, ok: false, error: String(err && err.message ? err.message : err) });
      }
    }
    return _apiOk_({ items: hasil });
  } catch (err) {
    return _apiErr_('BATCH_READ_FAILED', String(err && err.message ? err.message : err));
  }
}

/**
 * module.write — jembatan aksi tulis terbatas (whitelist + role).
 * Request: { action:'module.write', module:'generateSurat', payload:{...} }
 */
function _apiHandleModuleWrite_(e) {
  var auth = _apiRequireAuth_(e);
  if (!auth.ok) return auth.response;
  try {
    var body = _apiReadJsonBody_(e) || {};
    var module = String(body.module || '').trim();
    var cfg = _API_MODULE_WRITE_MAP_[module];
    if (!cfg) {
      return _apiErr_('BAD_REQUEST', 'Aksi tulis tidak dikenali: ' + module + '. Tersedia: ' + Object.keys(_API_MODULE_WRITE_MAP_).join(', '));
    }

    var role = String((auth.user && auth.user.role) || '').toUpperCase();
    if (cfg.roles && cfg.roles.indexOf(role) === -1) {
      return _apiErr_('FORBIDDEN', 'Role ' + (role || '-') + ' tidak berhak menjalankan aksi ' + module + '.');
    }

    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;
    var fn = scope[cfg.fn];
    if (typeof fn !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi backend ' + cfg.fn + ' tidak ditemukan.');
    }

    var payload = (body.payload && typeof body.payload === 'object') ? body.payload : {};
    var filter = (body.filter && typeof body.filter === 'object') ? body.filter : {};
    var src = {};
    var k;
    for (k in filter) if (filter.hasOwnProperty(k)) src[k] = filter[k];
    for (k in payload) if (payload.hasOwnProperty(k)) src[k] = payload[k];

    var args = [];
    for (var i = 0; i < cfg.args.length; i++) {
      var a = cfg.args[i];
      if (a === 'token') args.push(auth.token);
      else if (a === 'payload') args.push(payload);
      else if (a === 'id') args.push(src.id || src.ID || '');
      else if (a === 'catatan') args.push(src.catatan || '');
      else args.push(src[a]);
    }

    var res = _apiNormalizeModuleResult_(fn.apply(null, args));
    return _apiOk_({ module: module, result: res });
  } catch (err) {
    return _apiErr_('MODULE_WRITE_FAILED', String(err && err.message ? err.message : err));
  }
}

/**
 * public.read — baca data publik tanpa login (halaman ?publik).
 * Request: { action:'public.read', module:'apbkam', filter:{ tahun:2026 } }
 */
function _apiHandlePublicRead_(e) {
  try {
    var body = _apiReadJsonBody_(e) || {};
    var module = String(body.module || '').trim();
    var cfg = _API_PUBLIC_READ_MAP_[module];
    if (!cfg) {
      return _apiErr_('BAD_REQUEST', 'Modul publik tidak dikenali: ' + module + '. Tersedia: ' + Object.keys(_API_PUBLIC_READ_MAP_).join(', '));
    }
    var filter = (body.filter && typeof body.filter === 'object') ? body.filter : {};

    // Jangan pernah bocorkan SETTING selain kunci publikasi.
    if (module === 'setting' && String(filter.key || '') !== 'PUBLIK_TABS_DISABLED') {
      return _apiErr_('FORBIDDEN', 'Setting ini tidak boleh dibaca publik.');
    }

    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;
    var fn = scope[cfg.fn];
    if (typeof fn !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi backend ' + cfg.fn + ' tidak ditemukan.');
    }

    var args = [];
    for (var i = 0; i < cfg.args.length; i++) {
      var a = cfg.args[i];
      if (a === 'tahun') args.push(filter.tahun || new Date().getFullYear());
      else if (a === 'key') args.push(filter.key);
      else args.push(filter[a]);
    }

    var res = _apiNormalizeModuleResult_(fn.apply(null, args));
    return _apiOk_({ module: module, result: res });
  } catch (err) {
    return _apiErr_('PUBLIC_READ_FAILED', String(err && err.message ? err.message : err));
  }
}

/** public.write — hanya aksi anjungan (antrian & surat kiosk) yang ber-rate-limit. */
function _apiHandlePublicWrite_(e) {
  try {
    var body = _apiReadJsonBody_(e) || {};
    var module = String(body.module || '').trim();
    var cfg = _API_PUBLIC_WRITE_MAP_[module];
    if (!cfg) {
      return _apiErr_('BAD_REQUEST', 'Aksi publik tidak dikenali: ' + module);
    }
    var payload = (body.payload && typeof body.payload === 'object') ? body.payload : {};
    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;
    var fn = scope[cfg.fn];
    if (typeof fn !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi backend ' + cfg.fn + ' tidak ditemukan.');
    }
    var args = [];
    for (var i = 0; i < cfg.args.length; i++) {
      args.push(cfg.args[i] === 'payload' ? payload : undefined);
    }
    var res = _apiNormalizeModuleResult_(fn.apply(null, args));
    return _apiOk_({ module: module, result: res });
  } catch (err) {
    return _apiErr_('PUBLIC_WRITE_FAILED', String(err && err.message ? err.message : err));
  }
}

/** warga.login / warga.register / warga.verify / warga.logout (token warga, bukan sesi petugas). */
function _apiHandleWargaAuth_(e) {
  try {
    var body = _apiReadJsonBody_(e) || {};
    var action = String(body.action || '');
    var payload = (body.payload && typeof body.payload === 'object') ? body.payload : {};
    var token = String(body.token || '');
    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;

    if (action === 'warga.login') {
      if (typeof scope.wargaLogin !== 'function') return _apiErr_('SERVER_ERROR', 'Fungsi wargaLogin tidak ditemukan.');
      return _apiOk_(scope.wargaLogin(payload));
    }
    if (action === 'warga.register') {
      if (typeof scope.wargaRegister !== 'function') return _apiErr_('SERVER_ERROR', 'Fungsi wargaRegister tidak ditemukan.');
      return _apiOk_(scope.wargaRegister(payload));
    }
    if (action === 'warga.verify') {
      if (!token) return _apiErr_('AUTH_MISSING', 'Token warga tidak dikirim.');
      if (typeof scope.wargaVerifySession !== 'function') return _apiErr_('SERVER_ERROR', 'Fungsi wargaVerifySession tidak ditemukan.');
      return _apiOk_(scope.wargaVerifySession(token));
    }
    if (action === 'warga.logout') {
      if (token && typeof scope.wargaLogout === 'function') scope.wargaLogout(token);
      return _apiOk_({ loggedOut: true });
    }
    return _apiErr_('BAD_REQUEST', 'Aksi warga tidak dikenali: ' + action);
  } catch (err) {
    return _apiErr_('WARGA_AUTH_FAILED', String(err && err.message ? err.message : err));
  }
}

/** warga.read / warga.write — wajib token warga valid, modul dari whitelist. */
function _apiHandleWargaData_(e) {
  try {
    var body = _apiReadJsonBody_(e) || {};
    var action = String(body.action || '');
    var token = String(body.token || '');
    if (!token) return _apiErr_('AUTH_MISSING', 'Token warga tidak dikirim.');

    var v = wargaVerifySession(token);
    if (!v || !v.success) {
      return _apiErr_('AUTH_INVALID', (v && v.message) || 'Sesi warga tidak valid atau kedaluwarsa.');
    }

    var isWrite = action === 'warga.write';
    var map = isWrite ? _API_WARGA_WRITE_MAP_ : _API_WARGA_READ_MAP_;
    var module = String(body.module || '').trim();
    var cfg = map[module];
    if (!cfg) {
      return _apiErr_('BAD_REQUEST', 'Modul warga tidak dikenali: ' + module + '. Tersedia: ' + Object.keys(map).join(', '));
    }

    var scope = (typeof globalThis !== 'undefined') ? globalThis : this;
    var fn = scope[cfg.fn];
    if (typeof fn !== 'function') {
      return _apiErr_('SERVER_ERROR', 'Fungsi backend ' + cfg.fn + ' tidak ditemukan.');
    }

    var payload = (body.payload && typeof body.payload === 'object') ? body.payload : {};
    var filter = (body.filter && typeof body.filter === 'object') ? body.filter : {};
    var src = {};
    var k;
    for (k in filter) if (filter.hasOwnProperty(k)) src[k] = filter[k];
    for (k in payload) if (payload.hasOwnProperty(k)) src[k] = payload[k];

    var args = [];
    for (var i = 0; i < cfg.args.length; i++) {
      var a = cfg.args[i];
      if (a === 'token') args.push(token);
      else if (a === 'payload') args.push(payload);
      else if (a === 'id') args.push(src.id || src.ID || '');
      else args.push(src[a]);
    }

    var res = _apiNormalizeModuleResult_(fn.apply(null, args));
    return _apiOk_({ module: module, result: res });
  } catch (err) {
    return _apiErr_('WARGA_DATA_FAILED', String(err && err.message ? err.message : err));
  }
}

/**
 * GET: mendukung action via query string, dan preflight sederhana.
 * Contoh: .../exec?action=public.appInfo
 */
function doGet(e) {
  try {
    // Preflight-style: beberapa client mengirim OPTIONS, tapi Apps Script umumnya pakai GET/POST.
    var action = _apiGetAction_(e);

    if (!action) {
      return _apiErr_('BAD_REQUEST', 'Parameter action wajib diisi (query ?action=... atau body JSON).');
    }

    if (action === 'public.appInfo') {
      return _apiHandlePublicAppInfo_(e);
    }

    // Endpoint lain disarankan POST; jika dipanggil GET, kembalikan panduan.
    return _apiErr_('METHOD_NOT_ALLOWED', 'Action ini sebaiknya dipanggil via POST JSON. Action diterima: ' + action);
  } catch (e) {
    return _apiErr_('SERVER_ERROR', String(e && e.message ? e.message : e));
  }
}

/**
 * POST: utama untuk login/startup (body JSON) + webhook WABot (Fonnte).
 */
function doPost(e) {
  // Jika request berasal dari Fonnte/WABot (bukan JSON API action), teruskan ke handler WABot.
  try {
    var isWa = false;
    if (e && e.parameter && (e.parameter.sender || e.parameter.message)) isWa = true;
    if (!isWa && e && e.postData && e.postData.contents) {
      var ct = String(e.postData.type || '').toLowerCase();
      // API JSON kita pakai text/plain (atau application/json); Fonnte biasanya x-www-form-urlencoded.
      if (ct.indexOf('application/x-www-form-urlencoded') !== -1) isWa = true;
    }
    // Jika ada action, itu request API kita (walaupun kadang aneh) → jangan ke WABot.
    var actionHint = _apiGetAction_(e);
    if (isWa && !actionHint) {
      if (typeof doPostWABot === 'function') return doPostWABot(e);
      // Fallback: handler WABot asli (jika masih bernama doPost lama di file lain, tidak akan terpanggil)
      return ContentService.createTextOutput('OK');
    }
  } catch (_waErr) {
    // lanjut ke API
  }

  try {
    var action = _apiGetAction_(e);

    if (!action) {
      return _apiErr_('BAD_REQUEST', 'Field action wajib diisi di JSON body.');
    }

    if (action === 'public.appInfo') {
      return _apiHandlePublicAppInfo_(e);
    }
    if (action === 'auth.login') {
      return _apiHandleAuthLogin_(e);
    }
    if (action === 'auth.verifyOtp') {
      return _apiHandleAuthVerifyOtp_(e);
    }
    if (action === 'auth.me') {
      return _apiHandleAuthMe_(e);
    }
    if (action === 'auth.logout') {
      return _apiHandleAuthLogout_(e);
    }
    if (action === 'app.startup') {
      return _apiHandleAppStartup_(e);
    }
    if (action === 'module.read') {
      return _apiHandleModuleRead_(e);
    }
    if (action === 'batch.read') {
      return _apiHandleBatchRead_(e);
    }
    if (action === 'module.write') {
      return _apiHandleModuleWrite_(e);
    }
    if (action === 'public.read') {
      return _apiHandlePublicRead_(e);
    }
    if (action === 'public.write') {
      return _apiHandlePublicWrite_(e);
    }
    if (action === 'warga.login' || action === 'warga.register' || action === 'warga.verify' || action === 'warga.logout') {
      return _apiHandleWargaAuth_(e);
    }
    if (action === 'warga.read' || action === 'warga.write') {
      return _apiHandleWargaData_(e);
    }

    return _apiErr_('BAD_REQUEST', 'Action tidak dikenali: ' + action);
  } catch (e) {
    return _apiErr_('SERVER_ERROR', String(e && e.message ? e.message : e));
  }
}

/**
 * Opsional: jika butuh handle OPTIONS untuk CORS preflight di beberapa klien,
 * Apps Script Web App punya keterbatasan; ini placeholder.
 */
function doOptions(e) {
  return _apiJsonOutput_({ ok: true, data: { preflight: true } });
}