// Keuangan_Peran.gs
// ============================================================
// PENJAGA PERAN SPP (Patch P6) — pemisahan tugas di SERVER
// Alur: Pelaksana (Operator/Kaur-Kasi) ajukan -> Sekdes verifikasi
//       -> Kades setujui -> Bendahara cairkan.
// Mode bawaan = CATAT SAJA (tidak memblokir; pelanggaran dicatat di sheet ROLE_MISS).
// Mode BLOKIR dinyalakan manual: jalankan aktifkanPenjagaPeran() dari editor.
// ============================================================
// Diselaraskan dengan _API_MODULE_WRITE_MAP_ (ApiHttp.js) agar daftar izin
// _jagaPeran_ tidak menulis ROLE_MISS untuk peran yang sah di gerbang HTTP.
var PERAN_SPP_IZIN = {
  ajukan:     ['OPERATOR', 'KAUR_KASI', 'SEKDES', 'ADMIN', 'KAUR_KEU'],
  verifikasi: ['SEKDES', 'ADMIN'],
  setujui:    ['KADES', 'ADMIN'],
  cairkan:    ['BENDAHARA', 'ADMIN', 'KAUR_KEU']
};
 
function _penjagaPeranAktif_() {
  try { return PropertiesService.getScriptProperties().getProperty('PENJAGA_PERAN') === 'ON'; }
  catch (e) { return false; }
}
 
// Dipanggil di awal fungsi alur SPP. Mengembalikan true bila berwenang.
function _jagaPeran_(token, aksi, sppId) {
  var role = '', nama = '';
  try {
    var a = verifySession(token);
    if (a && a.success && a.user) { role = String(a.user.role || ''); nama = String(a.user.nama || a.user.username || ''); }
  } catch (e) {}
  var izin = PERAN_SPP_IZIN[aksi] || [];
  if (izin.indexOf(role) !== -1) return true;
 
  var blokir = _penjagaPeranAktif_();
  try {
    var ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    var sh = ss.getSheetByName('ROLE_MISS') || ss.insertSheet('ROLE_MISS');
    if (sh.getLastRow() === 0) sh.appendRow(['WAKTU', 'USER', 'ROLE', 'AKSI', 'SPP_ID', 'MODE']);
    sh.appendRow([new Date(), nama, role, aksi, String(sppId || ''), blokir ? 'DIBLOKIR' : 'CATAT']);
  } catch (e) {}
  if (blokir) throw new Error('Peran ' + (role || 'tanpa sesi') + ' tidak berwenang untuk ' + aksi + ' SPP.');
  return false;
}
 
// Nyalakan pemblokiran (jalankan dari editor setelah masa catat-saja bersih)
function aktifkanPenjagaPeran() { _requireOwner_();
  PropertiesService.getScriptProperties().setProperty('PENJAGA_PERAN', 'ON');
  Logger.log('Penjaga peran: AKTIF (memblokir).');
}
// Kembali ke catat-saja
function matikanPenjagaPeran() { _requireOwner_();
  PropertiesService.getScriptProperties().deleteProperty('PENJAGA_PERAN');
  Logger.log('Penjaga peran: catat-saja (tidak memblokir).');
}
// Ringkas isi ROLE_MISS (untuk melihat siapa saja yang akan terblokir)
function lihatPelanggaranPeran() { _requireOwner_();
  var sh = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName('ROLE_MISS');
  if (!sh || sh.getLastRow() < 2) { Logger.log('ROLE_MISS kosong: tidak ada pelanggaran tercatat.'); return {}; }
  var v = sh.getDataRange().getValues(), hit = {};
  for (var i = 1; i < v.length; i++) { var k = v[i][2] + ' -> ' + v[i][3]; hit[k] = (hit[k] || 0) + 1; }
  Logger.log('Pelanggaran peran tercatat: ' + JSON.stringify(hit));
  return hit;
}