// Pembatasan peran (dibuat dari Matriks Hak Akses, 27 Des 2026)
// Tingkat: 0 tidak ada, 1 lihat, 2 input, 3 penuh, 4 setujui.
var _PERAN_URUT_ = 'KADES SEKDES ADMIN KAUR_UMUM KAUR_REN KAUR_KEU BENDAHARA KASI_PEM KASI_KES KASI_PEL KASI_KESPEL OPERATOR WARGA'.split(' ');
var _PERAN_MATRIKS_ = {
  'surat': '4322000202220',
  'pengaduan': '1321000112220',
  'administrasi': '1322110210120',
  'pusatpublik': '1322000000020',
  'agenda': '1322111111120',
  'perjadin': '4323221222220',
  'penduduk.data': '1311111312220',
  'penduduk.dokumen': '1300000200010',
  'penduduk.mutasi': '1310100301120',
  'penduduk.laporan': '1311100311110',
  'bansos': '4310100113320',
  'posyandu': '1320100023320',
  'aset': '1320100121220',
  'aset_desa': '4323121020210',
  'pembangunan': '1323310030310',
  'program': '1323300132310',
  'ekonomi': '1320110031310',
  'bumdes': '1321110020200',
  'lumbung': '1320000022220',
  'banksampah': '1320000031320',
  'potensi': '1321100023320',
  'indeksdesa': '1323300211110',
  'laporan': '1311222211110',
  'keuangan.input': '4412222222200',
  'keuangan.bku': '1110033000000',
  'user': '0330000000000',
  'pengaturan': '0330000000000'
};
// aksi: i=input, h=hapus, s=setujui, t=tulis apa saja, l=lihat
var _PERAN_AKSI_ = { i: '23', h: '3', s: '34', t: '234', l: '1234' };
var _PERAN_OK_ = false;

function _tingkatPeran_(role, modul) {
  role = String(role || '').toUpperCase();
  if (role === 'BUMDES_ADMIN') return modul === 'bumdes' ? '3' : '0';
  if (role === 'KAUR_TU') role = 'KAUR_UMUM';
  if (role === 'KAUR_KASI' || role === 'USER') role = 'OPERATOR'; // peran lama
  var i = _PERAN_URUT_.indexOf(role);
  return i < 0 ? '0' : _PERAN_MATRIKS_[modul].charAt(i);
}

function _bolehPeran_(role, modul, aksi) {
  return _PERAN_AKSI_[aksi].indexOf(_tingkatPeran_(role, modul)) !== -1;
}

function _userDariArgumen_(args) {
  for (var i = 0; i < args.length; i++) {
    var v = args[i];
    if (v && typeof v === 'object' && typeof v.token === 'string') v = v.token;
    if (typeof v !== 'string' || v.length < 16 || v.length > 120) continue;
    var a = verifySession(v);
    if (a && a.success) return a.user;
  }
  return null;
}

// Dipasang di baris pertama fungsi pengubah data.
// wajib=true: fungsi ini sebelumnya belum menolak pemanggil tanpa login.
function _peran_(modul, aksi, args, wajib) {
  if (_PERAN_OK_) return; // sudah diperiksa di pintu masuk; panggilan antar-fungsi tidak diulang
  var user = _userDariArgumen_(args);
  if (!user) {
    if (wajib) {
      try { _hanyaDalam_(args[0]); } catch (e) { throw new Error('Sesi tidak valid'); }
    }
    return;
  }
  if (!_bolehPeran_(user.role, modul, aksi)) {
    var label = (ROLES[user.role] || {}).label || user.role;
    throw new Error('Tidak punya akses: ' + label + ' tidak berwenang untuk tindakan ini.');
  }
  _PERAN_OK_ = true;
}
