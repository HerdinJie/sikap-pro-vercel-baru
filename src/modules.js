// ============================================================
// Peta menu + sub-tab SIKAP-PRO
// Disusun ulang dari Index.html dan Script_*.html GAS v3.35.0.
// Hanya sub-tab yang endpoint bacanya tersedia di ApiHttp.gs
// yang ditampilkan; sisanya menyusul saat endpoint-nya dijembatani.
// ============================================================

import { api } from './api.js'
import { PANDUAN_SECTIONS } from './panduan.js'


export const MENU_CONFIG = [
  { group: 'Utama', key: 'dashboard', label: 'Dashboard', icon: 'fas fa-chart-pie', roles: ['SEKDES','ADMIN','BENDAHARA','OPERATOR','USER','WARGA','KADES','KAUR_KEU','BUMDES_ADMIN','BUMDES_PENGAWAS'] },

  { group: 'Layanan & Administrasi', key: 'surat', label: 'Layanan Surat', icon: 'fas fa-file-pen', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Layanan & Administrasi', key: 'administrasi', label: 'Administrasi', icon: 'fas fa-folder-tree', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU'] },
  { group: 'Layanan & Administrasi', key: 'agenda', label: 'Agenda', icon: 'fas fa-calendar-days', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU'] },
  { group: 'Layanan & Administrasi', key: 'perjadin', label: 'Perjalanan Dinas', icon: 'fas fa-route', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU','KAUR_KASI'] },
  { group: 'Layanan & Administrasi', key: 'pengaduan', label: 'Pengaduan', icon: 'fas fa-comment-dots', roles: ['SEKDES','ADMIN','OPERATOR','USER','WARGA','KADES'] },

  { group: 'Keuangan & Laporan', key: 'keuangan', label: 'Keuangan', icon: 'fas fa-coins', roles: ['SEKDES','ADMIN','BENDAHARA','KADES','KAUR_KEU','KAUR_KASI'] },
  { group: 'Keuangan & Laporan', key: 'laporan', label: 'Laporan', icon: 'fas fa-chart-simple', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU','KAUR_KASI'] },
  { group: 'Keuangan & Laporan', key: 'gis', label: 'Peta Terpadu', icon: 'fas fa-map-location-dot', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },

  { group: 'Data Kependudukan', key: 'penduduk', label: 'Kependudukan', icon: 'fas fa-users', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Data Kependudukan', key: 'bansos', label: 'Bantuan Sosial', icon: 'fas fa-hand-holding-heart', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Data Kependudukan', key: 'posyandu', label: 'Posyandu', icon: 'fas fa-heart-pulse', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },

  { group: 'Ekonomi & Aset', key: 'ekonomi', label: 'Ekonomi', icon: 'fas fa-shopping-basket', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU'] },
  { group: 'Ekonomi & Aset', key: 'aset', label: 'Aset Warga', icon: 'fas fa-building', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Ekonomi & Aset', key: 'aset_desa', label: 'Aset Desa', icon: 'fas fa-landmark', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU'] },
  { group: 'Ekonomi & Aset', key: 'pembangunan', label: 'Pembangunan', icon: 'fas fa-hard-hat', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU'] },
  { group: 'Ekonomi & Aset', key: 'program', label: 'Program & Dampak', icon: 'fas fa-bullseye', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Ekonomi & Aset', key: 'bumdes', label: 'BUMDes', icon: 'fas fa-briefcase', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES','KAUR_KEU','BUMDES_ADMIN','BUMDES_PENGAWAS'] },
  { group: 'Ekonomi & Aset', key: 'lumbung', label: 'Lumbung Pangan', icon: 'fas fa-warehouse', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Ekonomi & Aset', key: 'banksampah', label: 'Bank Sampah', icon: 'fas fa-recycle', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Ekonomi & Aset', key: 'potensi', label: 'Potensi & Kebudayaan', icon: 'fas fa-seedling', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },

  { group: 'Integrasi Data', key: 'sdgs', label: 'SDGs Desa', icon: 'fas fa-globe', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },
  { group: 'Integrasi Data', key: 'indeksdesa', label: 'Indeks Desa', icon: 'fas fa-chart-line', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] },

  { group: 'Sistem', key: 'user', label: 'Kelola User', icon: 'fas fa-user-cog', roles: ['SEKDES','ADMIN'] },
  { group: 'Sistem', key: 'audit', label: 'Audit Trail', icon: 'fas fa-clipboard-list', roles: ['SEKDES','ADMIN'] },
  { group: 'Sistem', key: 'panduan', label: 'Panduan', icon: 'fas fa-book-open', roles: ['SEKDES','ADMIN','BENDAHARA','OPERATOR','USER','WARGA','KADES','KAUR_KEU','BUMDES_ADMIN','BUMDES_PENGAWAS'] },
  { group: 'Sistem', key: 'pengaturan', label: 'Pengaturan', icon: 'fas fa-gear', roles: ['SEKDES','ADMIN'] },
  { group: 'Sistem', key: 'pusatpublik', label: 'Link Publik', icon: 'fas fa-share-nodes', roles: ['SEKDES','ADMIN','OPERATOR','USER','KADES'] }
]

// Deskripsi singkat per menu (sumber: page-desc aplikasi asli GAS)
export const MODULE_DESC = {
  dashboard: 'Ringkasan data kampung dan antrean kerja sesuai jabatan Anda',
  surat: 'Buat surat baru dan kelola arsip surat kampung',
  administrasi: 'Surat Masuk/Keluar, Buku Tamu, Inventaris, Produk Hukum, dan Administrasi Umum',
  agenda: 'Kelola kegiatan, jadwal, pengumuman, dan dokumentasi desa',
  perjadin: 'Kelola SPT, SPD, dan Laporan Perjalanan Dinas Kampung',
  pengaduan: 'Kelola laporan dan aspirasi dari warga',
  keuangan: 'Buku Kas Umum, Buku Pembantu, RAB, Alur & Verifikasi DPA/SPP/BKU/LPJ, dan Pengaturan Keuangan',
  laporan: 'Analisis data kependudukan, ekonomi, dan rekap aktivitas',
  gis: 'Analisis spasial dan visualisasi data kampung',
  penduduk: 'Kelola data penduduk, kartu keluarga, dan buku mutasi',
  bansos: 'Kelola data penerima dan laporan penyaluran bantuan',
  posyandu: '6 Bidang Standar Pelayanan Minimal (SPM) Posyandu — Permendagri No. 13 Tahun 2024',
  ekonomi: 'Pusat data dan penggerak ekonomi desa',
  aset: 'Kelola data kepemilikan aset warga',
  aset_desa: 'Aset milik kampung — Permendagri No. 20 Tahun 2018',
  pembangunan: 'Monitoring progress proyek pembangunan fisik',
  program: 'Kelola program, analisis konvergensi, dan penilaian kapasitas kelembagaan',
  bumdes: 'Badan Usaha Milik Desa — UU 6/2014 jo. UU 11/2020, PP 11/2021',
  lumbung: 'Sistem cadangan pangan dan distribusi warga (Permendesa 16/2025)',
  banksampah: 'Tabungan sampah warga — setoran, penarikan, dan saldo',
  potensi: 'Data Sumber Daya, Kelembagaan, Prasarana, dan Objek Pemajuan Kebudayaan Kampung',
  sdgs: 'Integrasi data dengan SDGs Desa Kemendesa PDTT',
  indeksdesa: 'Pengukuran status pembangunan kampung sesuai Permendesa 9/2024',
  user: 'Manajemen akun pengguna sistem — hanya untuk Administrator & Sekretaris Kampung',
  audit: 'Riwayat aktivitas sistem — hanya bisa dibaca oleh Sekdes & Admin',
  panduan: 'Dokumentasi penggunaan aplikasi SIKAP-PRO',
  pengaturan: 'Konfigurasi identitas desa, integrasi, dan pemeliharaan sistem',
  pusatpublik: 'Semua akses ke halaman publik dalam satu tempat. Klik Buka untuk mengakses, atau QR untuk cetak kode akses.',
}

export const MENU_GROUPS = [
  'Utama',
  'Layanan & Administrasi',
  'Keuangan & Laporan',
  'Data Kependudukan',
  'Ekonomi & Aset',
  'Integrasi Data',
  'Sistem'
]

export function allowedMenus(role) {
  return MENU_CONFIG.filter((m) => m.roles.includes(role))
}

// ------------------------------------------------------------
// Helper pembentuk sub-tab
// ------------------------------------------------------------
const tab = (id, label, icon, module, extra = {}) => ({
  id, label, icon,
  read: { module },
  kind: 'table',
  ...extra
})

const SEARCH = { key: 'search', label: 'Cari', type: 'text', placeholder: 'Kata kunci…' }

// Aksi workflow surat (whitelist di ApiHttp.gs: module.write).
const _suratStatus = (r) => String(r.STATUS || '').toUpperCase()
const AKSI_SURAT = {
  editDraft: { kind: 'surat-edit', label: 'Edit Draft', icon: 'fas fa-edit', show: (r) => ['DRAFT', 'REVISI'].includes(_suratStatus(r)) },
  kirim: {
    label: 'Kirim ke Sekdes', icon: 'fas fa-paper-plane', module: 'submitSuratKeSekdes',
    confirm: 'Kirim draft ini ke Sekdes untuk diverifikasi?', payload: (r) => ({ id: r.ID }),
    show: (r) => ['DRAFT', 'REVISI'].includes(_suratStatus(r)),
  },
  setujuiSekdes: {
    label: 'Setujui (Sekdes)', icon: 'fas fa-check', module: 'approveSuratSekdes',
    confirm: 'Setujui surat ini sebagai Sekdes?', payload: (r) => ({ id: r.ID, catatan: '' }),
    show: (r) => _suratStatus(r) === 'MENUNGGU_SEKDES',
  },
  tolakSekdes: {
    label: 'Minta Revisi (Sekdes)', icon: 'fas fa-redo', module: 'rejectSuratSekdes',
    ask: 'Catatan revisi (wajib, min 10 karakter):', payload: (r) => ({ id: r.ID }),
    show: (r) => _suratStatus(r) === 'MENUNGGU_SEKDES',
  },
  setujuiKades: {
    label: 'Setujui & Sahkan (Kades)', icon: 'fas fa-stamp', module: 'approveSuratKades',
    confirm: 'Setujui & sahkan surat sebagai Kades? Nomor resmi akan digenerate.', payload: (r) => ({ id: r.ID, catatan: '' }),
    show: (r) => _suratStatus(r) === 'MENUNGGU_KADES',
  },
  tolakKades: {
    label: 'Minta Revisi (Kades)', icon: 'fas fa-redo', module: 'rejectSuratKades',
    ask: 'Catatan revisi (wajib):', payload: (r) => ({ id: r.ID }),
    show: (r) => _suratStatus(r) === 'MENUNGGU_KADES',
  },
}

// ---------------- Form CRUD modul (pola reusable) ----------------
const BANSOS_FIELDS = [
  { key: 'nik_penerima', label: 'NIK Penerima', required: true, placeholder: '16 digit' },
  { key: 'nama_penerima', label: 'Nama Penerima', required: true },
  { key: 'no_kk', label: 'No KK' },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'jenis_bantuan', label: 'Jenis Bantuan', type: 'select', options: ['BLT Dana Desa', 'Bantuan Fakir Miskin', 'Bantuan Jompo/Lansia', 'Bantuan Sembako', 'Bantuan Tunai', 'Lainnya'] },
  { key: 'periode', label: 'Periode', placeholder: 'Contoh: Januari 2026' },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number' },
  { key: 'tanggal_salur', label: 'Tanggal Salur', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Belum Tersalurkan', 'Tersalurkan', 'Ditolak'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
// Aksi detail generik: satu seksi kv dari fungsi get*ById.
const buatAksiDetail = (moduleById, label, extraReads = []) => ({
  kind: 'detail', label: 'Detail', icon: 'fas fa-eye', title: 'Detail ' + label,
  reads: [{ module: moduleById, label: 'Data ' + label, mode: 'kv', filter: (row) => ({ id: row.ID }) }, ...extraReads],
})

const AKSI_BANSOS = {
  tambah: { kind: 'form', label: 'Tambah Penerima', title: 'Tambah Data Bansos', module: 'tambahBansos', fields: BANSOS_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Data Bansos', module: 'editBansos', fields: BANSOS_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusBansos', confirm: (row) => `Hapus data bansos ${row.NAMA_PENERIMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const PENGADUAN_FIELDS = [
  { key: 'nik_pelapor', label: 'NIK Pelapor', required: true, placeholder: '16 digit' },
  { key: 'nama_pelapor', label: 'Nama Pelapor' },
  { key: 'subjek', label: 'Subjek', required: true, full: true },
  { key: 'jenis_pengaduan', label: 'Jenis', type: 'select', options: ['Infrastruktur', 'Kependudukan', 'Sosial', 'Ekonomi', 'Lingkungan', 'Lainnya'] },
  { key: 'status', label: 'Status', type: 'select', options: ['Baru', 'Diproses', 'Selesai', 'Ditolak'] },
  { key: 'isi_pengaduan', label: 'Isi Pengaduan', type: 'textarea', required: true, full: true, rows: 4, aiTool: { label: 'Saran AI', module: 'aiKategoriPengaduan', param: 'isi', inputKey: 'isi_pengaduan', apply: (r) => ({ subjek: r.subjek || '', jenis_pengaduan: r.kategori || '', respon_admin: r.draft_balasan || '' }), summary: (r) => [r.kategori, r.prioritas].filter(Boolean).join(' · ') } },
  { key: 'tanggal_tindaklanjut', label: 'Target Tindak Lanjut', type: 'date' },
  { key: 'respon_admin', label: 'Respon Admin', type: 'textarea', full: true, rows: 3 },
  { key: 'link_dokumentasi', label: 'Link Dokumentasi', full: true },
  { key: 'latitude', label: 'Latitude' },
  { key: 'longitude', label: 'Longitude' },
  { key: 'foto_url', label: 'Foto Bukti', type: 'upload', uploadModule: 'uploadFotoPengaduan', accept: 'image/*', full: true },
]
const AKSI_PENGADUAN = {
  tambah: { kind: 'form', label: 'Tambah Pengaduan', title: 'Tambah Pengaduan', module: 'tambahPengaduan', fields: PENGADUAN_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Pengaduan', module: 'editPengaduan', fields: PENGADUAN_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPengaduan', confirm: (row) => `Hapus pengaduan "${row.SUBJEK || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const AGENDA_FIELDS = [
  { key: 'judul_kegiatan', label: 'Judul Kegiatan', required: true, full: true },
  { key: 'deskripsi', label: 'Deskripsi', full: true },
  { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date', required: true },
  { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
  { key: 'tempat', label: 'Tempat' },
  { key: 'penanggung_jawab', label: 'Penanggung Jawab' },
  { key: 'peserta', label: 'Peserta' },
  { key: 'status', label: 'Status', type: 'select', options: ['Belum', 'Sedang Berlangsung', 'Selesai', 'Dibatalkan'] },
  { key: 'kategori', label: 'Kategori', type: 'select', options: ['Rapat/Musyawarah', 'Posyandu/Kesehatan', 'Gotong Royong', 'Keagamaan/Adat', 'Pelatihan', 'Lainnya'] },
  { key: 'publik', label: 'Tampil ke Warga', type: 'select', options: ['Tidak', 'Ya'] },
  { key: 'foto_base64', label: 'Foto Dokumentasi (opsional)', type: 'file', accept: 'image/*', targets: { mime: 'foto_mime' }, full: true },
]
const unggahFotoAgenda = async (v, r, row) => {
  if (!v.foto_base64) return
  const id = r.id || r.ID || row?.ID
  if (!id) throw new Error('ID agenda tidak tersedia untuk unggah foto')
  const up = await api.moduleWrite('uploadFotoAgenda', { id, base64Data: v.foto_base64, mimeType: v.foto_mime || 'image/jpeg' })
  const ur = up.result || {}
  if (ur.success === false) throw new Error(ur.message || 'Gagal unggah foto')
}
export const AKSI_AGENDA = {
  tambah: { kind: 'form', label: 'Tambah Kegiatan', title: 'Tambah Agenda', module: 'tambahAgenda', fields: AGENDA_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan', after: unggahFotoAgenda },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Agenda', module: 'editAgenda', fields: AGENDA_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update', after: unggahFotoAgenda },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusAgenda', confirm: (row) => `Hapus agenda "${row.JUDUL_KEGIATAN || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Administrasi ----------------
const SURAT_AGENDA_FIELDS = [
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['Masuk', 'Keluar'], required: true },
  { key: 'tanggal', label: 'Tanggal Agenda', type: 'date', required: true },
  { key: 'no_surat', label: 'Nomor Surat' },
  { key: 'tanggal_surat', label: 'Tanggal Surat', type: 'date' },
  { key: 'asal_tujuan', label: 'Pengirim / Tujuan', full: true },
  { key: 'perihal', label: 'Perihal', required: true, full: true },
  { key: 'sifat', label: 'Sifat', type: 'select', options: ['Biasa', 'Penting', 'Segera', 'Rahasia'] },
  { key: 'lampiran_url', label: 'Link Lampiran' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_SURAT_AGENDA = {
  tambah: { kind: 'form', label: 'Tambah Surat', title: 'Tambah Surat Masuk/Keluar', module: 'tambahSuratAgenda', fields: SURAT_AGENDA_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Surat Agenda', module: 'editSuratAgenda', fields: SURAT_AGENDA_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusSuratAgenda', confirm: (row) => `Hapus surat "${row.PERIHAL || row.NO_SURAT || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const TAMU_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'nama_tamu', label: 'Nama Tamu', required: true },
  { key: 'jam_masuk', label: 'Jam Masuk', type: 'time' },
  { key: 'jam_keluar', label: 'Jam Keluar', type: 'time' },
  { key: 'nik_tamu', label: 'NIK Tamu' },
  { key: 'instansi', label: 'Instansi' },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'tujuan', label: 'Tujuan', full: true },
  { key: 'bertemu_dengan', label: 'Bertemu Dengan' },
  { key: 'keterangan', label: 'Keterangan' },
]
const AKSI_TAMU = {
  tambah: { kind: 'form', label: 'Tambah Tamu', title: 'Tambah Buku Tamu', module: 'tambahBukuTamu', fields: TAMU_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Buku Tamu', module: 'editBukuTamu', fields: TAMU_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusBukuTamu', confirm: (row) => `Hapus tamu "${row.NAMA_TAMU || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const EKSPEDISI_FIELDS = [
  { key: 'tanggal_kirim', label: 'Tanggal Kirim', type: 'date', required: true },
  { key: 'no_surat', label: 'Nomor Surat' },
  { key: 'tujuan', label: 'Tujuan', required: true },
  { key: 'perihal', label: 'Perihal', full: true },
  { key: 'penerima', label: 'Penerima' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_EKSPEDISI = {
  tambah: { kind: 'form', label: 'Tambah Ekspedisi', title: 'Tambah Agenda Ekspedisi', module: 'tambahEkspedisi', fields: EKSPEDISI_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Ekspedisi', module: 'editEkspedisi', fields: EKSPEDISI_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusEkspedisi', confirm: (row) => `Hapus ekspedisi ke "${row.TUJUAN || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const INVENTARIS_FIELDS = [
  { key: 'kode_aset', label: 'Kode Aset' },
  { key: 'nama_aset', label: 'Nama Aset', required: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'tahun_perolehan', label: 'Tahun Perolehan' },
  { key: 'asal_usul', label: 'Asal Usul' },
  { key: 'kondisi', label: 'Kondisi', type: 'select', options: ['Baik', 'Rusak Ringan', 'Rusak Berat'] },
  { key: 'nilai_perkiraan', label: 'Nilai Perkiraan (Rp)', type: 'number' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_INVENTARIS = {
  tambah: { kind: 'form', label: 'Tambah Inventaris', title: 'Tambah Inventaris', module: 'tambahInventaris', fields: INVENTARIS_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Inventaris', module: 'editInventaris', fields: INVENTARIS_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusInventaris', confirm: (row) => `Hapus inventaris "${row.NAMA_ASET || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const LKD_FIELDS = [
  { key: 'nama_lkd', label: 'Nama LKD', required: true },
  { key: 'jenis_lkd', label: 'Jenis LKD' },
  { key: 'nomor_sk', label: 'Nomor SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'masa_bakti', label: 'Masa Bakti' },
  { key: 'ketua', label: 'Ketua' },
  { key: 'alamat_sekretariat', label: 'Alamat Sekretariat', full: true },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_LKD = {
  tambah: { kind: 'form', label: 'Tambah LKD', title: 'Tambah Register LKD', module: 'tambahRegisterLKD', fields: LKD_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Register LKD', module: 'editRegisterLKD', fields: LKD_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusRegisterLKD', confirm: (row) => `Hapus LKD "${row.NAMA_LKD || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const PEM_PROFIL_FIELDS = [
  { key: 'nama', label: 'Nama', required: true },
  { key: 'nik', label: 'NIK' },
  { key: 'nip', label: 'NIP' },
  { key: 'jabatan', label: 'Jabatan' },
  { key: 'pendidikan', label: 'Pendidikan' },
  { key: 'no_sk', label: 'Nomor SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'tupoksi', label: 'Tupoksi', type: 'textarea', full: true },
  { key: 'foto_url', label: 'Foto Aset', type: 'upload', uploadModule: 'uploadFotoAset', accept: 'image/*', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_PEM_PROFIL = {
  tambah: { kind: 'form', label: 'Tambah Perangkat', title: 'Tambah Perangkat Kampung', module: 'tambahPemerintahanProfil', fields: PEM_PROFIL_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Perangkat Kampung', module: 'editPemerintahanProfil', fields: PEM_PROFIL_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPemerintahanProfil', confirm: (row) => `Hapus perangkat "${row.NAMA || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Kependudukan ----------------
// Key field = header persis MASTER_DATA, karena updatePenduduk memetakan per nama header.
const PENDUDUK_FIELDS = [
  { key: 'Nama Lengkap/Panggilan', label: 'Nama Lengkap', required: true },
  { key: 'Jenis Kelamin', label: 'Jenis Kelamin', type: 'select', options: ['Laki-Laki', 'Perempuan'] },
  { key: 'Status Perkawinan', label: 'Status Perkawinan', type: 'select', options: ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'] },
  { key: 'Tempat Lahir', label: 'Tempat Lahir' },
  { key: 'Tanggal Lahir', label: 'Tanggal Lahir', type: 'date' },
  { key: 'Agama', label: 'Agama' },
  { key: 'Pendidikan Terakhir', label: 'Pendidikan Terakhir' },
  { key: 'Pekerjaan', label: 'Pekerjaan' },
  { key: 'Kewarganegaraan', label: 'Kewarganegaraan' },
  { key: 'Kedudukan Dalam Keluarga', label: 'Kedudukan Dalam Keluarga' },
  { key: 'Nomor KK', label: 'Nomor KK' },
  { key: 'Alamat Lengkap', label: 'Alamat Lengkap', full: true },
  { key: 'Keterangan', label: 'Keterangan', full: true },
]
const PENDUDUK_TAMBAH_FIELDS = [
  { key: 'nik', label: 'NIK', required: true, placeholder: '16 digit' },
  { key: 'nama', label: 'Nama Lengkap', required: true },
  { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'select', options: ['Laki-Laki', 'Perempuan'] },
  { key: 'status_perkawinan', label: 'Status Perkawinan', type: 'select', options: ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'] },
  { key: 'tempat_lahir', label: 'Tempat Lahir' },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date' },
  { key: 'agama', label: 'Agama' },
  { key: 'pendidikan', label: 'Pendidikan Terakhir' },
  { key: 'pekerjaan', label: 'Pekerjaan' },
  { key: 'kewarganegaraan', label: 'Kewarganegaraan', default: 'WNI' },
  { key: 'kedudukan', label: 'Kedudukan Dalam Keluarga', type: 'select', options: ['Kepala Keluarga', 'Istri', 'Anak Kandung', 'Anak Tiri', 'Famili Lain', 'Cucu', 'Menantu', 'Lainnya'] },
  { key: 'nomor_kk', label: 'Nomor KK' },
  { key: 'alamat', label: 'Alamat Lengkap', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
  { key: 'golongan_darah', label: 'Golongan Darah', type: 'select', options: ['', 'A', 'B', 'AB', 'O', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Tidak Tahu'] },
  { key: 'tanggal_perkawinan', label: 'Tanggal Perkawinan', type: 'date' },
  { key: 'nik_ayah', label: 'NIK Ayah' },
  { key: 'nama_ayah', label: 'Nama Ayah' },
  { key: 'nik_ibu', label: 'NIK Ibu' },
  { key: 'nama_ibu', label: 'Nama Ibu' },
]

const AKSI_PENDUDUK = {
  detail: {
    kind: 'detail', label: 'Detail', icon: 'fas fa-eye', title: 'Detail Penduduk',
    reads: [
      { module: 'pendudukByNik', label: 'Data Penduduk', filter: (row) => ({ nik: row.NIK }) },
      { module: 'pendudukEkstensi', label: 'Data Ekstensi (gol. darah, orang tua, paspor)', filter: (row) => ({ nik: row.NIK }) },
      { module: 'profilWarga', label: 'Profil 360 Warga (keluarga, aset, bansos, surat, desil)', filter: (row) => ({ nik: row.NIK }) },
      { module: 'asetByNik', label: 'Aset Warga', filter: (row) => ({ nik: row.NIK }) },
      { module: 'bansosMatching', label: 'AI Kelayakan Bansos', filter: (row) => ({ nik: row.NIK }) },
    ],
  },
  tambah: {
    kind: 'form', label: 'Tambah Penduduk', title: 'Tambah Penduduk Baru', module: 'tambahPenduduk', fields: PENDUDUK_TAMBAH_FIELDS, submitLabel: 'Simpan Penduduk',
    payload: (v) => ({ data: v }),
    after: async (v) => {
      const data = {
        golongan_darah: v.golongan_darah || '',
        nik_ayah: v.nik_ayah || '',
        nama_ayah: v.nama_ayah || '',
        nik_ibu: v.nik_ibu || '',
        nama_ibu: v.nama_ibu || '',
        tanggal_perkawinan: v.tanggal_perkawinan || '',
      }
      if (!Object.values(data).some((x) => String(x).trim())) return
      const res = await api.moduleWrite('simpanEkstensiPenduduk', { nik: v.nik, data })
      const r = res.result || {}
      if (r.success === false) throw new Error(r.message || 'Gagal menyimpan data ekstensi')
    },
  },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Data Penduduk', module: 'updatePenduduk', fields: PENDUDUK_FIELDS, payload: (v, row) => ({ nik: row.NIK, data: v }), submitLabel: 'Simpan Perubahan' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPenduduk', confirm: (row) => `Hapus permanen ${row['Nama Lengkap/Panggilan'] || ''} (${row.NIK})? Tindakan ini tidak bisa dibatalkan.`, payload: (row) => ({ nik: row.NIK }) },
}

// ---------------- Keuangan: Buku Kas Umum ----------------
// Opsi select dimuat dari backend saat form dibuka (master rekening + sumber dana).
async function muatOpsiKeuangan() {
  const [m, s] = await Promise.all([
    api.moduleRead('apbMaster').catch(() => null),
    api.moduleRead('sumberDana', { tahun: new Date().getFullYear() }).catch(() => null),
  ])
  const master = Array.isArray(m?.result) ? m.result : m?.result?.data || []
  const sumber = Array.isArray(s?.result) ? s.result : s?.result?.data || []
  const l4 = master.filter((r) => Number(r.LEVEL) === 4)
  return {
    kategori: l4.map((r) => `${r.KODE} - ${r.URAIAN}`),
    kode_rekening: l4.map((r) => ({ value: `${r.KODE}||${r.URAIAN}`, label: `${r.KODE} - ${r.URAIAN}` })),
    sumber_dana: sumber.map((r) => ({ value: r.KODE, label: `${r.KODE} - ${r.NAMA_SUMBER}` })),
  }
}

const BKU_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'no_bukti', label: 'No Bukti' },
  { key: 'uraian', label: 'Uraian', required: true, full: true },
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['PENERIMAAN', 'PENGELUARAN'], required: true },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
  { key: 'kategori', label: 'Kode Rekening', type: 'select', options: [] },
  { key: 'sumber_dana', label: 'Sumber Dana', type: 'select', options: [] },
  { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Final'] },
  { key: 'link_bukti', label: 'Link Bukti', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_BKU = {
  tambah: { kind: 'form', label: 'Tambah Transaksi', title: 'Tambah Transaksi Kas', module: 'tambahBKU', fields: BKU_FIELDS, prepare: muatOpsiKeuangan, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Transaksi Kas', module: 'editBKU', fields: BKU_FIELDS, prepare: muatOpsiKeuangan, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  final: { kind: 'module', label: 'Sahkan (Final)', icon: 'fas fa-check-circle', module: 'finalBKU', confirm: 'Sahkan transaksi ini sebagai Final?', payload: (row) => ({ id: row.ID, status: 'Final' }), show: (row) => String(row.STATUS || '').toLowerCase() !== 'final' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusBKU', confirm: (row) => `Hapus transaksi "${row.URAIAN || ''}"?`, payload: (row) => ({ id: row.ID }), show: (row) => String(row.STATUS || '').toLowerCase() !== 'final' },
}

const APB_FIELDS = [
  { key: 'tahun', label: 'Tahun Anggaran', type: 'number', default: String(new Date().getFullYear()), required: true },
  { key: 'kode_rekening', label: 'Kode Rekening', type: 'select', options: [], required: true, full: true },
  { key: 'uraian_kegiatan', label: 'Uraian Kegiatan', required: true, full: true },
  { key: 'anggaran', label: 'Pagu Anggaran (Rp)', type: 'number', required: true },
  { key: 'sumber_dana', label: 'Sumber Dana', type: 'select', options: [] },
]
function apbPayload(v) {
  const parts = String(v.kode_rekening || '').split('||')
  return {
    data: {
      tahun: v.tahun,
      kode_rekening: parts[0],
      uraian_kegiatan: v.uraian_kegiatan || parts[1] || '',
      anggaran: v.anggaran,
      sumber_dana: v.sumber_dana,
    },
  }
}
const AKSI_APB = {
  tambah: { kind: 'form', label: 'Input Anggaran', title: 'Input Pagu Anggaran', module: 'tambahAPB', fields: APB_FIELDS, prepare: muatOpsiKeuangan, payload: apbPayload, submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Pagu Anggaran', module: 'editAPB', fields: APB_FIELDS, prepare: muatOpsiKeuangan, payload: (v, row) => ({ id: row.ID, ...apbPayload(v) }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusAPB', confirm: (row) => `Hapus pagu ${row.KODE_REKENING || ''} - ${row.URAIAN_KEGIATAN || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Keuangan: SPP & SPJ ----------------
const SPP_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'jenis_spp', label: 'Jenis SPP', type: 'select', options: ['Definitif', 'Panjar'] },
  { key: 'kode_rekening', label: 'Kode Rekening (APBKam)', type: 'select', options: [], required: true, full: true },
  { key: 'uraian', label: 'Uraian Kegiatan', required: true, full: true },
  { key: 'nominal', label: 'Bruto / Total Nota (Rp)', type: 'number', required: true },
  { key: 'penerima', label: 'Penerima' },
  { key: 'sumber_dana', label: 'Sumber Dana', type: 'select', options: [] },
  { key: 'link_bukti', label: 'Link Bukti (Nota/Invoice)', full: true },
  { key: 'kena_ppn', label: 'Kena PPN 11%', type: 'checkbox' },
  { key: 'kena_pph22', label: 'Kena PPh 22', type: 'checkbox' },
  { key: 'kena_pph23', label: 'Kena PPh 23', type: 'checkbox' },
  { key: 'punya_npwp', label: 'Punya NPWP', type: 'checkbox', default: true },
  {
    key: 'items', label: 'Rincian Barang / Belanja', type: 'rows', full: true,
    columns: [
      { key: 'nama_barang', label: 'Nama Barang' },
      { key: 'volume', label: 'Vol', type: 'number' },
      { key: 'satuan', label: 'Satuan' },
      { key: 'harga_satuan', label: 'Harga', type: 'number' },
    ],
  },
]
const _sppStatus = (r) => String(r.STATUS || '').toUpperCase()
function sppPayload(v) {
  const tahun = v.tanggal ? new Date(v.tanggal).getFullYear() : new Date().getFullYear()
  return {
    data: {
      tahun,
      tanggal: v.tanggal,
      jenis_spp: v.jenis_spp,
      kode_rekening: v.kode_rekening,
      uraian: v.uraian,
      nominal: v.nominal,
      penerima: v.penerima,
      sumber_dana: v.sumber_dana,
      link_bukti: v.link_bukti,
      kena_ppn: !!v.kena_ppn,
      kena_pph22: !!v.kena_pph22,
      kena_pph23: !!v.kena_pph23,
      punya_npwp: !!v.punya_npwp,
      is_inklusif: true,
      items: (Array.isArray(v.items) ? v.items : [])
        .filter((it) => String(it.nama_barang || '').trim())
        .map((it) => ({
          nama_barang: it.nama_barang,
          volume: Number(it.volume) || 0,
          satuan: it.satuan || '',
          harga_satuan: Number(it.harga_satuan) || 0,
          jumlah: (Number(it.volume) || 0) * (Number(it.harga_satuan) || 0),
        })),
    },
  }
}
const PIHAK_BA_FIELDS = [
  { key: 'p1_nama', label: 'Pihak Pertama — Nama', required: true },
  { key: 'p1_jabatan', label: 'Pihak Pertama — Jabatan' },
  { key: 'p1_alamat', label: 'Pihak Pertama — Alamat', full: true },
  { key: 'p2_nama', label: 'Pihak Kedua — Nama', required: true },
  { key: 'p2_jabatan', label: 'Pihak Kedua — Jabatan' },
  { key: 'p2_alamat', label: 'Pihak Kedua — Alamat', full: true },
]
const SPK_FIELDS = [
  { key: 'peny_nama', label: 'Nama Penyedia / CV', required: true },
  { key: 'peny_npwp', label: 'NPWP Penyedia' },
  { key: 'peny_hari', label: 'Jangka Waktu (hari)', type: 'number', default: '30' },
  { key: 'peny_alamat', label: 'Alamat Penyedia', full: true },
  { key: 'tpk_nama', label: 'Nama Ketua TPK', required: true, full: true },
]

const AKSI_SPP = {
  detail: {
    kind: 'detail', label: 'Detail', icon: 'fas fa-eye', title: 'Detail SPP & SPJ',
    reads: [
      { module: 'sppById', label: 'Data SPP', mode: 'kv', filter: (row) => ({ id: row.ID }) },
      { module: 'sppItems', label: 'Rincian Barang', filter: (row) => ({ id: row.ID }) },
      { module: 'spjBySpp', label: 'SPJ', mode: 'kv', filter: (row) => ({ id: row.ID }) },
      { module: 'spjChecklist', label: 'Checklist Dokumen Wajib', filter: (row) => ({ id: row.ID }) },
    ],
  },
  tambah: { kind: 'form', label: 'Buat SPP', title: 'Buat SPP Baru', module: 'tambahSPP', fields: SPP_FIELDS, prepare: muatOpsiKeuangan, payload: sppPayload, submitLabel: 'Simpan' },
  spj: { kind: 'spj', label: 'Input SPJ', icon: 'fas fa-file-invoice', show: (r) => _sppStatus(r) === 'DICAIRKAN' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit SPP', module: 'editSPP', fields: SPP_FIELDS, prepare: muatOpsiKeuangan, payload: (v, row) => ({ id: row.ID, ...sppPayload(v) }), submitLabel: 'Update', show: (r) => ['DRAFT', 'DITOLAK'].includes(_sppStatus(r)) },
  ajukan: { kind: 'module', label: 'Ajukan ke Sekdes', icon: 'fas fa-paper-plane', module: 'ajukanSPP', confirm: 'Ajukan SPP ini ke Sekdes?', payload: (r) => ({ id: r.ID }), show: (r) => _sppStatus(r) === 'DRAFT' },
  verifikasi: { kind: 'module', label: 'Verifikasi (Sekdes)', icon: 'fas fa-check', module: 'verifikasiSPP', confirm: 'Verifikasi SPP ini?', payload: (r) => ({ id: r.ID, status: 'Diverifikasi', catatan: '' }), show: (r) => _sppStatus(r) === 'DIAJUKAN' },
  tolakVerif: { kind: 'module', label: 'Tolak (Sekdes)', icon: 'fas fa-times', module: 'verifikasiSPP', ask: 'Alasan penolakan:', payload: (r) => ({ id: r.ID, status: 'Ditolak' }), show: (r) => _sppStatus(r) === 'DIAJUKAN' },
  setujui: { kind: 'module', label: 'Setujui (Kades)', icon: 'fas fa-stamp', module: 'setujuiSPP', confirm: 'Setujui SPP ini sebagai Kepala Kampung?', payload: (r) => ({ id: r.ID, status: 'Disetujui', catatan: '' }), show: (r) => _sppStatus(r) === 'DIVERIFIKASI' },
  tolakSetuju: { kind: 'module', label: 'Tolak (Kades)', icon: 'fas fa-times', module: 'setujuiSPP', ask: 'Alasan penolakan:', payload: (r) => ({ id: r.ID, status: 'Ditolak' }), show: (r) => _sppStatus(r) === 'DIVERIFIKASI' },
  cairkan: { kind: 'module', label: 'Cairkan', icon: 'fas fa-money-bill-wave', module: 'cairkanSPP', confirm: 'Cairkan SPP ini? Transaksi BKU akan otomatis dibuat.', payload: (r) => ({ id: r.ID }), show: (r) => _sppStatus(r) === 'DISETUJUI' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusSPP', confirm: (row) => `Hapus SPP ${row.NO_SPP || ''}?`, payload: (row) => ({ id: row.ID }), show: (r) => ['DRAFT', 'DITOLAK'].includes(_sppStatus(r)) },
}

// ---------------- Posyandu: Balita / Ibu Hamil / Kejadian / Pos Kamling ----------------
const BALITA_FIELDS = [
  { key: 'nama', label: 'Nama Balita', required: true },
  { key: 'nik', label: 'NIK' },
  { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'select', options: ['Laki-Laki', 'Perempuan'] },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date' },
  { key: 'tempat_lahir', label: 'Tempat Lahir' },
  { key: 'bb_lahir', label: 'BB Lahir (kg)', type: 'number' },
  { key: 'nama_ayah', label: 'Nama Ayah' },
  { key: 'nama_ibu', label: 'Nama Ibu' },
  { key: 'nik_ibu', label: 'NIK Ibu' },
  { key: 'no_kk', label: 'No KK' },
  { key: 'rt', label: 'RT' },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Lulus', 'Pindah'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_BALITA = {
  tambah: { kind: 'form', label: 'Tambah Balita', title: 'Tambah Data Balita', module: 'tambahBalita', fields: BALITA_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Data Balita', module: 'editBalita', fields: BALITA_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusBalita', confirm: (row) => `Hapus data balita ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const IBU_HAMIL_FIELDS = [
  { key: 'nama', label: 'Nama Ibu', required: true },
  { key: 'nik', label: 'NIK' },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date' },
  { key: 'umur', label: 'Umur', type: 'number' },
  { key: 'no_kk', label: 'No KK' },
  { key: 'rt', label: 'RT' },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'hpht', label: 'HPHT', type: 'date' },
  { key: 'hpl', label: 'HPL', type: 'date' },
  { key: 'usia_kehamilan', label: 'Usia Kehamilan' },
  { key: 'gravida', label: 'Gravida', type: 'number' },
  { key: 'para', label: 'Para', type: 'number' },
  { key: 'abortus', label: 'Abortus', type: 'number' },
  { key: 'lila', label: 'LiLA (cm)', type: 'number' },
  { key: 'hb', label: 'HB', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['Hamil', 'Nifas', 'Selesai'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_IBU_HAMIL = {
  tambah: { kind: 'form', label: 'Tambah Ibu Hamil', title: 'Tambah Data Ibu Hamil', module: 'tambahIbuHamil', fields: IBU_HAMIL_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Data Ibu Hamil', module: 'editIbuHamil', fields: IBU_HAMIL_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusIbuHamil', confirm: (row) => `Hapus data ibu hamil ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const KEJADIAN_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'jam', label: 'Jam', type: 'time' },
  { key: 'kategori', label: 'Kategori' },
  { key: 'jenis', label: 'Jenis Kejadian' },
  { key: 'lokasi', label: 'Lokasi', full: true },
  { key: 'rt', label: 'RT' },
  { key: 'korban_jiwa', label: 'Korban Jiwa', type: 'number' },
  { key: 'kerugian', label: 'Kerugian (Rp)', type: 'number' },
  { key: 'pelapor', label: 'Pelapor' },
  { key: 'status', label: 'Status', type: 'select', options: ['Dalam Proses', 'Selesai', 'Dibatalkan'] },
  {
    key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true,
    aiTool: {
      label: 'AI dari Foto', module: 'aiDeskripsiProduk', inputKey: 'foto_base64',
      params: (v) => ({ base64Image: v.foto_base64 || '', mimeType: 'image/jpeg' }),
      apply: (r) => ({ deskripsi: r.deskripsi || r.hasil || r.teks || '' }),
      summary: (r) => String(r.deskripsi || r.hasil || '').slice(0, 120),
    },
  },
  { key: 'tindakan', label: 'Tindakan', type: 'textarea', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS (lat,lng)', full: true },
]
const AKSI_KEJADIAN = {
  tambah: { kind: 'form', label: 'Tambah Kejadian', title: 'Tambah Log Kejadian', module: 'tambahKejadian', fields: KEJADIAN_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Log Kejadian', module: 'editKejadian', fields: KEJADIAN_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusKejadian', confirm: (row) => `Hapus kejadian ${row.JENIS || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const POSKAMLING_FIELDS = [
  { key: 'nama_pos', label: 'Nama Pos', required: true },
  { key: 'lokasi', label: 'Lokasi', full: true },
  { key: 'rt', label: 'RT' },
  { key: 'nama_koordinator', label: 'Nama Koordinator' },
  { key: 'nik_koordinator', label: 'NIK Koordinator' },
  { key: 'jumlah_anggota', label: 'Jumlah Anggota', type: 'number' },
  { key: 'jadwal', label: 'Jadwal' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Tidak Aktif'] },
  { key: 'fasilitas', label: 'Fasilitas', type: 'textarea', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS (lat,lng)', full: true },
]
const AKSI_POSKAMLING = {
  tambah: { kind: 'form', label: 'Tambah Pos', title: 'Tambah Pos Kamling', module: 'tambahPosKamling', fields: POSKAMLING_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Pos Kamling', module: 'editPosKamling', fields: POSKAMLING_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPosKamling', confirm: (row) => `Hapus pos ${row.NAMA_POS || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Bank Sampah ----------------
async function muatOpsiSampah() {
  const [n, j] = await Promise.all([
    api.moduleRead('sampahNasabah', { page: 1, limit: 999 }).catch(() => null),
    api.moduleRead('sampahJenis').catch(() => null),
  ])
  const nasabah = Array.isArray(n?.result) ? n.result : n?.result?.data || []
  const jenis = Array.isArray(j?.result) ? j.result : j?.result?.data || []
  return {
    nasabah_id: nasabah.map((r) => ({
      value: String(r.ID),
      label: `${r.NAMA || '-'} (${r.NIK || '-'}) · saldo Rp ${Number(r.SALDO || 0).toLocaleString('id-ID')}`,
    })),
    jenis_id: jenis.map((r) => ({
      value: `${r.ID}||${r.NAMA_JENIS}||${r.HARGA_PER_KG}`,
      label: `${r.NAMA_JENIS} · Rp ${Number(r.HARGA_PER_KG || 0).toLocaleString('id-ID')}/kg`,
    })),
  }
}

const NASABAH_FIELDS = [
  { key: 'nama', label: 'Nama Nasabah', required: true },
  { key: 'nik', label: 'NIK' },
  { key: 'rt', label: 'RT' },
  { key: 'tanggal_daftar', label: 'Tanggal Daftar', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_NASABAH = {
  tambah: { kind: 'form', label: 'Tambah Nasabah', title: 'Tambah Nasabah', module: 'tambahNasabah', fields: NASABAH_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Nasabah', module: 'editNasabah', fields: NASABAH_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusNasabah', confirm: (row) => `Hapus nasabah ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const JENIS_SAMPAH_FIELDS = [
  { key: 'nama_jenis', label: 'Nama Jenis', required: true },
  { key: 'harga_per_kg', label: 'Harga per kg (Rp)', type: 'number', required: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_JENIS_SAMPAH = {
  tambah: { kind: 'form', label: 'Tambah Jenis', title: 'Tambah Jenis Sampah', module: 'tambahJenisSampah', fields: JENIS_SAMPAH_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Jenis Sampah', module: 'editJenisSampah', fields: JENIS_SAMPAH_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusJenisSampah', confirm: (row) => `Hapus jenis ${row.NAMA_JENIS || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const SETORAN_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'nasabah_id', label: 'Nasabah', type: 'select', options: [], required: true },
  { key: 'jenis_id', label: 'Jenis Sampah', type: 'select', options: [], required: true, onChange: (val) => { const p = String(val).split('||'); return { jenis_nama: p[1] || '', harga_per_kg: p[2] || '' } } },
  { key: 'jenis_nama', label: 'Nama Jenis', readonly: true },
  { key: 'harga_per_kg', label: 'Harga / kg (Rp)', type: 'number' },
  { key: 'berat_kg', label: 'Berat (kg)', type: 'number', required: true },
  { key: 'catatan', label: 'Catatan', full: true },
]
const AKSI_SETORAN = {
  tambah: { kind: 'form', label: 'Tambah Setoran', title: 'Tambah Setoran', module: 'tambahSetoran', fields: SETORAN_FIELDS, prepare: muatOpsiSampah, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Setoran', module: 'editSetoran', fields: SETORAN_FIELDS, prepare: muatOpsiSampah, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusSetoran', confirm: (row) => `Hapus setoran ${row.NAMA_JENIS || ''} (${row.BERAT_KG || 0} kg)?`, payload: (row) => ({ id: row.ID }) },
}

const PENARIKAN_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'nasabah_id', label: 'Nasabah', type: 'select', options: [], required: true },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
  { key: 'metode', label: 'Metode', type: 'select', options: ['Tunai', 'Transfer', 'Barang'] },
  { key: 'catatan', label: 'Catatan', full: true },
]
const AKSI_PENARIKAN = {
  tambah: { kind: 'form', label: 'Tambah Penarikan', title: 'Tambah Penarikan', module: 'tambahPenarikan', fields: PENARIKAN_FIELDS, prepare: muatOpsiSampah, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Penarikan', module: 'editPenarikan', fields: PENARIKAN_FIELDS, prepare: muatOpsiSampah, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPenarikan', confirm: (row) => `Hapus penarikan Rp ${Number(row.NOMINAL || 0).toLocaleString('id-ID')}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Aset Desa ----------------
async function muatOpsiAsetDesa() {
  const res = await api.moduleRead('masterKodeAset', {}).catch(() => null)
  const r = res?.result || {}
  const data = Array.isArray(r.data) ? r.data : []
  return {
    kode_klasifikasi: data.map((x) => ({ value: x.k, label: `${x.k} - ${x.n}` })),
  }
}

const ASET_DESA_FIELDS = [
  { key: 'nama_aset', label: 'Nama Aset', required: true, full: true },
  { key: 'kategori', label: 'Kategori', type: 'select', options: ['Tanah', 'Bangunan', 'Kendaraan', 'Peralatan', 'Lainnya'], required: true },
  { key: 'kode_klasifikasi', label: 'Kode Klasifikasi', type: 'select', options: [], required: true },
  { key: 'lokasi', label: 'Lokasi', required: true },
  { key: 'rt', label: 'RT' },
  { key: 'koordinat_gps', label: 'Koordinat GPS (lat,lng)' },
  { key: 'tahun_perolehan', label: 'Tahun Perolehan', type: 'number', required: true },
  { key: 'cara_perolehan', label: 'Cara Perolehan', type: 'select', options: ['Pembelian', 'Hibah', 'Bantuan Pemerintah', 'APBKam', 'Lainnya'], required: true },
  { key: 'asal_usul', label: 'Asal Usul' },
  { key: 'luas', label: 'Luas / Jumlah', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'nilai_perkiraan', label: 'Nilai Perkiraan (Rp)', type: 'number' },
  { key: 'umur_ekonomis', label: 'Umur Ekonomis (tahun)', type: 'number' },
  { key: 'kondisi', label: 'Kondisi', type: 'select', options: ['Baik', 'Rusak Ringan', 'Rusak Berat'], required: true },
  { key: 'status_hukum', label: 'Status Hukum', type: 'select', options: ['Sertifikat/BPKB', 'Belum Bersertifikat', 'Sengketa'], required: true },
  { key: 'no_sertifikat', label: 'No Sertifikat/BPKB' },
  { key: 'tanggal_sertifikat', label: 'Tanggal Sertifikat', type: 'date' },
  { key: 'status_aset', label: 'Status Aset', type: 'select', options: ['Aktif', 'Dipinjam', 'Rusak', 'Dihapuskan'] },
  { key: 'bukti_kepemilikan', label: 'Link Bukti Kepemilikan', full: true },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'dokumentasi_url', label: 'Link Dokumentasi', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_ASET_DESA = {
  detail: {
    kind: 'detail', label: 'Detail', icon: 'fas fa-eye', title: 'Detail Aset Desa',
    reads: [
      { module: 'asetById', label: 'Data Aset', mode: 'kv', filter: (row) => ({ id: row.ID }) },
      { module: 'asetMaintenance', label: 'Riwayat Perawatan', filter: (row) => ({ id: row.ID }) },
      { module: 'asetMutasiAset', label: 'Riwayat Mutasi', filter: (row) => ({ id: row.ID }) },
      { module: 'asetPeminjamanAset', label: 'Riwayat Peminjaman', filter: (row) => ({ id: row.ID }) },
    ],
  },
  tambah: { kind: 'form', label: 'Tambah Aset', title: 'Tambah Aset Desa', module: 'tambahAsetDesa', fields: ASET_DESA_FIELDS, prepare: muatOpsiAsetDesa, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Aset Desa', module: 'editAsetDesa', fields: ASET_DESA_FIELDS, prepare: muatOpsiAsetDesa, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusAsetDesa', confirm: (row) => `Hapus aset ${row.NAMA_ASET || ''}?`, payload: (row) => ({ id: row.ID }) },
}

async function muatOpsiAset() {
  const res = await api.moduleRead('aset', { limit: 999 }).catch(() => null)
  const list = Array.isArray(res?.result) ? res.result : res?.result?.data || []
  return {
    aset_id: list.map((a) => ({
      value: a.ID,
      label: `${a.KODE_ASET || ''} ${a.NAMA_ASET || ''}`.trim() || String(a.ID),
    })),
  }
}

const MUTASI_ASET_FIELDS = [
  { key: 'aset_id', label: 'Aset', type: 'select', options: [], required: true, full: true },
  { key: 'tanggal_mutasi', label: 'Tanggal Mutasi', type: 'date' },
  { key: 'jenis_mutasi', label: 'Jenis Mutasi' },
  { key: 'lokasi_baru', label: 'Lokasi Baru', required: true },
  { key: 'rt_baru', label: 'RT Baru' },
  { key: 'alasan', label: 'Alasan', full: true },
  { key: 'no_berita_acara', label: 'No. Berita Acara' },
  { key: 'bukti_url', label: 'Link Bukti', full: true },
]
const AKSI_MUTASI_ASET = {
  tambah: { kind: 'form', label: 'Mutasi Tunggal', title: 'Mutasi Aset', module: 'tambahMutasiAset', fields: MUTASI_ASET_FIELDS, prepare: muatOpsiAset, submitLabel: 'Simpan Mutasi' },
  hapus: { kind: 'delete', label: 'Hapus Log', icon: 'fas fa-trash', module: 'hapusMutasiAset', confirm: (row) => `Hapus log mutasi ${row.NAMA_ASET || row.KODE_ASET || ''}?`, payload: (row) => ({ id: row.ID, konfirmasiNama: row.NAMA_ASET || '' }) },
}

const DISPOSAL_ASET_FIELDS = [
  { key: 'aset_id', label: 'Aset', type: 'select', options: [], required: true, full: true },
  { key: 'tanggal_disposal', label: 'Tanggal Penghapusan', type: 'date' },
  { key: 'no_berita_acara', label: 'No. Berita Acara' },
  { key: 'alasan', label: 'Alasan', required: true, full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_DISPOSAL_ASET = {
  tambah: { kind: 'form', label: 'Hapuskan Aset', title: 'Penghapusan Aset', module: 'tambahDisposalAset', fields: DISPOSAL_ASET_FIELDS, prepare: muatOpsiAset, submitLabel: 'Hapuskan' },
  hapus: { kind: 'delete', label: 'Batalkan', icon: 'fas fa-rotate-left', module: 'hapusDisposalAset', confirm: (row) => `Batalkan penghapusan ${row.NAMA_ASET || ''}?`, payload: (row) => ({ id: row.ID, konfirmasi: row.NAMA_ASET || '' }) },
}

const MAINTENANCE_ASET_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date' },
  { key: 'jenis', label: 'Jenis Perawatan' },
  { key: 'biaya', label: 'Biaya (Rp)', type: 'number' },
  { key: 'teknisi', label: 'Teknisi' },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
  { key: 'bukti_url', label: 'Link Bukti', full: true },
]
const AKSI_MAINTENANCE_ASET = {
  tambah: { kind: 'form', label: 'Catat Perawatan', icon: 'fas fa-screwdriver-wrench', title: 'Catat Perawatan Aset', module: 'tambahMaintenanceAset', fields: MAINTENANCE_ASET_FIELDS, payload: (v, row) => ({ data: { aset_id: row.ID, ...v } }), submitLabel: 'Simpan' },
}

const PEMINJAMAN_ASET_FIELDS = [
  { key: 'nama_peminjam', label: 'Nama Peminjam', required: true },
  { key: 'nik_peminjam', label: 'NIK Peminjam' },
  { key: 'jumlah_pinjam', label: 'Jumlah Pinjam', type: 'number' },
  { key: 'tgl_pinjam', label: 'Tanggal Pinjam', type: 'date' },
  { key: 'tgl_kembali_rencana', label: 'Rencana Kembali', type: 'date' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_PEMINJAMAN_ASET = {
  tambah: { kind: 'form', label: 'Pinjamkan', icon: 'fas fa-hand-holding', title: 'Peminjaman Aset', module: 'tambahPeminjamanAset', fields: PEMINJAMAN_ASET_FIELDS, payload: (v, row) => ({ data: { aset_id: row.ID, ...v } }), submitLabel: 'Simpan' },
}

const PROGRAM_FIELDS = [
  { key: 'nama_program', label: 'Nama Program', required: true, full: true },
  { key: 'mitra', label: 'Mitra' },
  { key: 'sumber_dana', label: 'Sumber Dana' },
  { key: 'anggaran', label: 'Anggaran (Rp)', type: 'number' },
  { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
  { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Selesai', 'Ditunda', 'Dibatalkan'] },
  { key: 'penanggung_jawab', label: 'Penanggung Jawab' },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
]
const AKSI_PROGRAM = {
  tambah: { kind: 'form', label: 'Tambah Program', title: 'Tambah Program', module: 'tambahProgramN', fields: PROGRAM_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan Program' },
  detail: { kind: 'program', label: 'Detail', icon: 'fas fa-eye' },
}

// ---------------- Administrasi: Pengumuman & Produk Hukum ----------------
const PENGUMUMAN_FIELDS = [
  { key: 'judul', label: 'Judul', required: true, full: true },
  {
    key: 'isi', label: 'Isi Pengumuman', type: 'textarea', required: true, full: true, rows: 5,
    aiTool: {
      label: 'Buat dengan AI', module: 'aiPengumuman', inputKey: 'isi',
      params: (v) => ({ teksKasar: v.isi || '' }),
      apply: (r) => ({ judul: r.judul || '', isi: r.isi || '' }),
      summary: (r) => String(r.judul || 'Pengumuman dibuat').slice(0, 120),
    },
  },
  { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
  { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
  { key: 'prioritas', label: 'Prioritas', type: 'select', options: ['Biasa', 'Penting', 'Mendesak'] },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
]
export const AKSI_PENGUMUMAN = {
  tambah: { kind: 'form', label: 'Tambah Pengumuman', title: 'Tambah Pengumuman', module: 'tambahPengumuman', fields: PENGUMUMAN_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Pengumuman', module: 'editPengumuman', fields: PENGUMUMAN_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPengumuman', confirm: (row) => `Hapus pengumuman "${row.JUDUL || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

const PRODUK_HUKUM_FIELDS = [
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['Perkam', 'Perkakam', 'SK Kepala Kampung', 'Peraturan Lainnya'] },
  { key: 'nomor', label: 'Nomor' },
  { key: 'tahun', label: 'Tahun' },
  { key: 'tanggal_ditetapkan', label: 'Tanggal Ditetapkan', type: 'date' },
  { key: 'tentang', label: 'Tentang', required: true, full: true },
  { key: 'status', label: 'Status', type: 'select', options: ['Berlaku', 'Dicabut', 'Draft'] },
  { key: 'ringkasan', label: 'Ringkasan', type: 'textarea', full: true, rows: 3 },
  { key: 'menimbang', label: 'Menimbang', type: 'textarea', full: true, rows: 3 },
  { key: 'mengingat', label: 'Mengingat', type: 'textarea', full: true, rows: 3 },
  { key: 'memperhatikan', label: 'Memperhatikan', type: 'textarea', full: true, rows: 2 },
  { key: 'memutuskan', label: 'Memutuskan', type: 'textarea', full: true, rows: 4 },
  {
    key: 'dasar_hukum', label: 'Dasar Hukum', type: 'textarea', full: true, rows: 2,
    aiTool: {
      label: 'Cek Legalitas',
      module: 'aiLegalitas',
      inputKey: 'dasar_hukum',
      params: (v) => ({ jenisSK: v.jenis || 'SK Kepala Kampung', teksMengingat: v.dasar_hukum || '' }),
      apply: () => ({}),
      summary: (r) => [r.status, r.pesan].filter(Boolean).join(': ').slice(0, 260),
    },
  },
  { key: 'link_pdf', label: 'Dokumen PDF (unggah)', type: 'upload', uploadModule: 'uploadArsipHukum', accept: 'application/pdf,image/*', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_PRODUK_HUKUM = {
  tambah: { kind: 'form', label: 'Tambah Produk Hukum', title: 'Tambah Produk Hukum', module: 'tambahProdukHukum', fields: PRODUK_HUKUM_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Produk Hukum', module: 'editProdukHukum', fields: PRODUK_HUKUM_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusProdukHukum', confirm: (row) => `Hapus produk hukum "${row.TENTANG || row.NOMOR || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Laporan: link publik ----------------
export const AKSI_LINK_LAPORAN = {
  buat: {
    kind: 'share-link', label: 'Buat Link Publik', icon: 'fas fa-link',
    title: 'Buat Link Publik Laporan', module: 'buatLinkLaporan', submitLabel: 'Buat Link',
    fields: [
      { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
      { key: 'bulan', label: 'Bulan', type: 'number', default: String(new Date().getMonth() + 1) },
      { key: 'masa', label: 'Masa Berlaku', type: 'select', options: [{ value: '7', label: '7 hari' }, { value: '30', label: '30 hari' }, { value: '90', label: '90 hari' }, { value: '365', label: '1 tahun' }] },
    ],
    payload: (v) => ({ jenis: 'bulanan', parameter: { tahun: Number(v.tahun), bulan: Number(v.bulan) }, expiredDays: Number(v.masa) || 30 }),
  },
}

// ---------------- Layanan Surat: undangan massal ----------------
export const AKSI_UNDANGAN_MASSAL = {
  kind: 'form',
  label: 'Buat Undangan Massal',
  title: 'Cetak Undangan Banyak',
  module: 'undanganMassal',
  submitLabel: 'Generate Undangan',
  fields: [
    { key: 'acara', label: 'Nama Acara', required: true, full: true },
    { key: 'hari', label: 'Hari (otomatis dari tanggal bila kosong)' },
    { key: 'tanggal_acara', label: 'Tanggal Acara', type: 'date' },
    { key: 'waktu_acara', label: 'Waktu', type: 'time' },
    { key: 'tempat_acara', label: 'Tempat' },
    {
      key: 'scan_dasar', label: 'Scan Dasar Pelaksanaan', type: 'aiScan', full: true,
      hint: 'Unggah foto/PDF surat edaran, himbauan, SK, atau undangan (maks. 5 MB). AI akan mengisi Dasar, Nama Acara, Agenda, Tanggal, Waktu, dan Tempat otomatis.',
      apply: (r) => ({
        dasar: r.dasar || '',
        acara: r.acara || '',
        agenda: r.agenda || '',
        catatan: r.catatan || '',
        tanggal_acara: r.tanggal_acara || '',
        waktu_acara: r.waktu_acara || '',
        tempat_acara: r.tempat_acara || '',
        hari: r.tanggal_acara ? new Date(r.tanggal_acara + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long' }) : '',
      }),
    },
    { key: 'dasar', label: 'Dasar Pelaksanaan (edaran, himbauan, SK, dll.)', type: 'textarea', full: true },
    { key: 'agenda', label: 'Agenda Acara', type: 'textarea', full: true },
    { key: 'catatan', label: 'Catatan', full: true },
    {
      key: 'penerima', label: 'Daftar Penerima', type: 'rows', full: true,
      columns: [
        { key: 'nama', label: 'Nama Penerima' },
        { key: 'keterangan', label: 'Keterangan' },
      ],
    },
  ],
  payload: (v) => ({
    data_acara: {
      hari: v.hari || (v.tanggal_acara ? new Date(v.tanggal_acara + 'T00:00:00').toLocaleDateString('id-ID', { weekday: 'long' }) : ''),
      tanggal_acara: v.tanggal_acara || '', waktu_acara: v.waktu_acara || '',
      tempat_acara: v.tempat_acara || '', acara: v.acara || '', agenda: v.agenda || '', catatan: v.catatan || '',
      dasar: v.dasar || '',
    },
    penerima: (Array.isArray(v.penerima) ? v.penerima : [])
      .filter((x) => String(x.nama || '').trim())
      .map((x) => ({ nama: String(x.nama).trim(), keterangan: String(x.keterangan || '').trim() })),
  }),
}

// ---------------- Kartu Keluarga: edit info ----------------
const KK_INFO_FIELDS = [
  { key: 'alamat', label: 'Alamat KK', full: true },
  { key: 'status', label: 'Status KK', type: 'select', options: ['Aktif', 'Nonaktif', 'Pindah', 'Lainnya'] },
  { key: 'tanggal_terbit', label: 'Tanggal Terbit KK', type: 'date' },
  { key: 'nik_kepala', label: 'NIK Kepala Keluarga' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_KK_INFO = {
  edit: {
    kind: 'form', label: 'Edit Info KK', icon: 'fas fa-edit', title: 'Edit Info Kartu Keluarga',
    module: 'simpanInfoKK',
    fields: KK_INFO_FIELDS,
    fromRow: (row, f) => {
      const map = { alamat: row.ALAMAT_KK, status: row.STATUS_KK, tanggal_terbit: row.TANGGAL_TERBIT_KK, nik_kepala: row.NIK_KEPALA_KK, keterangan: row.KETERANGAN }
      return map[f.key] ?? row[f.key.toUpperCase()] ?? ''
    },
    payload: (v, row) => ({ nomorKK: row.NOMOR_KK, data: v }),
    submitLabel: 'Simpan Info KK',
  },
}

// ---------------- Indeks Desa & Kelola User ----------------
const AKSI_INDEKS_INPUT = {
  kind: 'form',
  label: 'Input Skor Indeks Desa',
  title: 'Input Skor Indeks Desa',
  module: 'simpanIndeksDesa',
  submitLabel: 'Simpan Snapshot',
  fields: [
    { key: 'tahun', label: 'Tahun', type: 'number', required: true, default: String(new Date().getFullYear()) },
    { key: 'periode', label: 'Periode', required: true, default: 'Tahunan' },
    { key: 'skor_layanan_dasar', label: 'Skor Layanan Dasar (0–100)', type: 'number' },
    { key: 'skor_sosial', label: 'Skor Sosial (0–100)', type: 'number' },
    { key: 'skor_ekonomi', label: 'Skor Ekonomi (0–100)', type: 'number' },
    { key: 'skor_lingkungan', label: 'Skor Lingkungan (0–100)', type: 'number' },
    { key: 'skor_aksesibilitas', label: 'Skor Aksesibilitas (0–100)', type: 'number' },
    { key: 'skor_tata_kelola', label: 'Skor Tata Kelola (0–100)', type: 'number' },
    { key: 'catatan', label: 'Catatan', type: 'textarea', full: true },
  ],
}

const USER_FIELDS = [
  { key: 'username', label: 'Username', required: true, placeholder: 'huruf kecil, angka, garis bawah (3–30)' },
  { key: 'nama_lengkap', label: 'Nama Lengkap', required: true },
  { key: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 karakter (kosongkan saat edit jika tidak diubah)' },
  { key: 'role', label: 'Role', type: 'select', options: ['KADES', 'SEKDES', 'ADMIN', 'KAUR_KASI', 'KAUR_KEU', 'BENDAHARA', 'OPERATOR', 'USER', 'BUMDES_ADMIN', 'BUMDES_PENGAWAS', 'WARGA'] },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'email', label: 'Email' },
  { key: 'telegram_chat_id', label: 'Telegram Chat ID' },
  { key: 'catatan', label: 'Catatan', full: true },
]
const AKSI_USER = {
  tambah: { kind: 'form', label: 'Tambah User', title: 'Tambah User', module: 'tambahUser', fields: USER_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit User / Reset Password', module: 'editUser', fields: USER_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusUser', confirm: (row) => `Hapus user ${row.USERNAME || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Ekonomi: pelaku usaha ----------------
// Fungsi GAS kelompok ekonomi tidak seragam: Poktan/Pokdakan/Peternak/Pokdarwis
// membaca kunci UPPERCASE, sedangkan Nelayan/KUB membaca snake_case dan tetap
// memerlukan LINK_SK / KOORDINAT_GPS dalam huruf besar. Kirim kedua bentuk agar
// semua aksi tambah/edit konsisten tanpa mengubah logika backend.
const dataPelakuPayload = (v) => {
  const out = { ...v }
  Object.entries(v || {}).forEach(([k, val]) => {
    const U = String(k).toUpperCase()
    // Kosong tetap dikirim sebagai '' agar edit bisa menghapus nilai lama
    if (val !== undefined && val !== null && out[U] === undefined) out[U] = val === '' ? '' : val
  })
  return out
}
const UMKM_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'nama_usaha', label: 'Nama Usaha', required: true },
  { key: 'jenis_usaha', label: 'Jenis Usaha' },
  { key: 'rt', label: 'RT' },
  { key: 'modal_awal', label: 'Modal Awal (Rp)', type: 'number' },
  { key: 'omzet_bulanan', label: 'Omzet Bulanan (Rp)', type: 'number' },
  { key: 'jumlah_tenaga_kerja', label: 'Jumlah Tenaga Kerja', type: 'number' },
  { key: 'tahun_berdiri', label: 'Tahun Berdiri' },
  { key: 'status_umkm', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'kontak', label: 'Kontak' },
  { key: 'alamat_usaha', label: 'Alamat Usaha', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
  { key: 'link_sk', label: 'SK (unggah PDF/gambar)', type: 'upload', uploadModule: 'uploadSkEkonomi', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_UMKM = {
  tambah: { kind: 'form', label: 'Tambah UMKM', title: 'Tambah UMKM', module: 'tambahUMKM', fields: UMKM_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit UMKM', module: 'editUMKM', fields: UMKM_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusUMKM', confirm: (row) => `Hapus UMKM ${row.NAMA_USAHA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const NELAYAN_FIELDS = [
  { key: 'nama_kelompok', label: 'Nama Kelompok', required: true },
  { key: 'nama_ketua', label: 'Nama Ketua' },
  { key: 'nik_ketua', label: 'NIK Ketua' },
  { key: 'jumlah_anggota', label: 'Jumlah Anggota', type: 'number' },
  { key: 'alat_tangkap_utama', label: 'Alat Tangkap Utama' },
  { key: 'wilayah_tangkap', label: 'Wilayah Tangkap' },
  { key: 'lokasi_base', label: 'Lokasi Base' },
  { key: 'rt_base', label: 'RT Base' },
  { key: 'kontak_ketua', label: 'Kontak Ketua' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'link_sk', label: 'Link SK', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_NELAYAN = {
  tambah: { kind: 'form', label: 'Tambah Kelompok', title: 'Tambah Kelompok Nelayan', module: 'tambahNelayan', fields: NELAYAN_FIELDS, payload: (v) => ({ data: dataPelakuPayload(v) }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Kelompok Nelayan', module: 'editNelayan', fields: NELAYAN_FIELDS, payload: (v, row) => ({ id: row.ID, data: dataPelakuPayload(v) }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusNelayan', confirm: (row) => `Hapus kelompok ${row.NAMA_KELOMPOK || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const KUB_FIELDS = [
  { key: 'nama_kelompok', label: 'Nama Kelompok', required: true },
  { key: 'nama_ketua', label: 'Nama Ketua' },
  { key: 'nik_ketua', label: 'NIK Ketua' },
  { key: 'jenis_usaha', label: 'Jenis Usaha' },
  { key: 'bidang_usaha', label: 'Bidang Usaha' },
  { key: 'jumlah_anggota', label: 'Jumlah Anggota', type: 'number' },
  { key: 'tahun_berdiri', label: 'Tahun Berdiri' },
  { key: 'lokasi_base', label: 'Lokasi Base' },
  { key: 'rt_base', label: 'RT Base' },
  { key: 'kontak_ketua', label: 'Kontak Ketua' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'link_sk', label: 'Link SK', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_KUB = {
  tambah: { kind: 'form', label: 'Tambah KUB', title: 'Tambah KUB', module: 'tambahKUB', fields: KUB_FIELDS, payload: (v) => ({ data: dataPelakuPayload(v) }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit KUB', module: 'editKUB', fields: KUB_FIELDS, payload: (v, row) => ({ id: row.ID, data: dataPelakuPayload(v) }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusKUB', confirm: (row) => `Hapus KUB ${row.NAMA_KELOMPOK || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const ASET_TETAP_BUMDES_FIELDS = [
  { key: 'unit_id', label: 'Unit Usaha', type: 'select', options: [] },
  { key: 'nama_aset', label: 'Nama Aset', required: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'tanggal_perolehan', label: 'Tanggal Perolehan', type: 'date' },
  { key: 'nilai_perolehan', label: 'Nilai Perolehan (Rp)', type: 'number' },
  { key: 'umur_ekonomis_tahun', label: 'Umur Ekonomis (tahun)', type: 'number' },
  { key: 'nilai_residu', label: 'Nilai Residu (Rp)', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif', 'Dihapuskan'] },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_ASET_TETAP_BUMDES = {
  tambah: { kind: 'form', label: 'Tambah Aset Tetap', title: 'Tambah Aset Tetap BUMDes', module: 'tambahAsetTetapBumdes', fields: ASET_TETAP_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Aset Tetap BUMDes', module: 'editAsetTetapBumdes', fields: ASET_TETAP_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusAsetTetapBumdes', confirm: (row) => `Hapus aset ${row.NAMA_ASET || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Ekonomi: kelompok lain ----------------
const buatAksiPelaku = (label, modulTambah, modulEdit, modulHapus, fields) => ({
  tambah: { kind: 'form', label: 'Tambah ' + label, title: 'Tambah ' + label, module: modulTambah, fields, payload: (v) => ({ data: dataPelakuPayload(v) }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit ' + label, module: modulEdit, fields, payload: (v, row) => ({ id: row.ID, data: dataPelakuPayload(v) }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: modulHapus, confirm: (row) => `Hapus ${label} ${row.NAMA_KELOMPOK || ''}?`, payload: (row) => ({ id: row.ID }) },
})

const BASE_KELOMPOK_FIELDS = [
  { key: 'nama_kelompok', label: 'Nama Kelompok', required: true, full: true },
  { key: 'nama_ketua', label: 'Nama Ketua' },
  { key: 'nik_ketua', label: 'NIK Ketua' },
  { key: 'jumlah_anggota', label: 'Jumlah Anggota', type: 'number' },
  { key: 'no_sk', label: 'No. SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'rt', label: 'RT' },
  { key: 'kontak', label: 'Kontak' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'link_sk', label: 'Link SK', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
]
const POKTAN_FIELDS = [
  ...BASE_KELOMPOK_FIELDS,
  { key: 'luas_lahan_total', label: 'Luas Lahan Total', type: 'number' },
  { key: 'komoditas_utama', label: 'Komoditas Utama' },
  { key: 'kapasitas_produksi', label: 'Kapasitas Produksi', type: 'number' },
  { key: 'satuan_produksi', label: 'Satuan Produksi' },
]
const POKDAKAN_FIELDS = [
  ...BASE_KELOMPOK_FIELDS,
  { key: 'jenis_budidaya', label: 'Jenis Budidaya' },
  { key: 'jumlah_kolam_tambak', label: 'Jumlah Kolam/Tambak', type: 'number' },
  { key: 'luas_kolam', label: 'Luas Kolam', type: 'number' },
  { key: 'kapasitas_produksi', label: 'Kapasitas Produksi', type: 'number' },
]
const PETERNAK_FIELDS = [
  ...BASE_KELOMPOK_FIELDS,
  { key: 'jenis_ternak', label: 'Jenis Ternak' },
  { key: 'populasi_ternak', label: 'Populasi Ternak', type: 'number' },
  { key: 'kondisi_kandang', label: 'Kondisi Kandang' },
]
const POKDARWIS_FIELDS = [
  ...BASE_KELOMPOK_FIELDS,
  { key: 'jenis_wisata', label: 'Jenis Wisata' },
  { key: 'paket_wisata', label: 'Paket Wisata' },
  { key: 'jumlah_homestay', label: 'Jumlah Homestay', type: 'number' },
  { key: 'fasilitas', label: 'Fasilitas', type: 'textarea', full: true },
]
const AKSI_POKTAN = buatAksiPelaku('Kelompok Tani', 'tambahPoktan', 'editPoktan', 'hapusPoktan', POKTAN_FIELDS)
const AKSI_POKDAKAN = buatAksiPelaku('Pokdakan', 'tambahPokdakan', 'editPokdakan', 'hapusPokdakan', POKDAKAN_FIELDS)
const AKSI_PETERNAK = buatAksiPelaku('Kelompok Ternak', 'tambahPeternak', 'editPeternak', 'hapusPeternak', PETERNAK_FIELDS)
const AKSI_POKDARWIS = buatAksiPelaku('Pokdarwis', 'tambahPokdarwis', 'editPokdarwis', 'hapusPokdarwis', POKDARWIS_FIELDS)

// ---------------- Posyandu: pengukuran, perumahan, PU, sosial ----------------
const buatAksiCrud = (label, modTambah, modEdit, modHapus, fields, opts = {}) => ({
  tambah: { kind: 'form', label: 'Tambah ' + label, title: 'Tambah ' + label, module: modTambah, fields, prepare: opts.prepare, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit ' + label, module: modEdit, fields, prepare: opts.prepare, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: modHapus, confirm: (row) => `Hapus ${label.toLowerCase()} ${row.NAMA || row.NAMA_KK || row.NAMA_INFRASTRUKTUR || ''}?`, payload: (row) => ({ id: row.ID }) },
})

async function muatOpsiBalita() {
  const res = await api.moduleRead('posyanduBalita', { limit: 999, status: 'Aktif' }).catch(() => null)
  const list = Array.isArray(res?.result) ? res.result : res?.result?.data || []
  return {
    balita_id: list.map((b) => ({ value: String(b.ID), label: `${b.NAMA || '-'} (${b.NIK || '-'}) · ${b.RT || ''}` })),
  }
}

const PENGUKURAN_FIELDS = [
  { key: 'balita_id', label: 'Balita', type: 'select', options: [], required: true, full: true },
  { key: 'tanggal', label: 'Tanggal Ukur', type: 'date', required: true },
  { key: 'bb', label: 'Berat Badan (kg)', type: 'number' },
  { key: 'tb', label: 'Tinggi Badan (cm)', type: 'number' },
  { key: 'lila', label: 'LiLA (cm)', type: 'number' },
  { key: 'lingkar_kepala', label: 'Lingkar Kepala (cm)', type: 'number' },
  { key: 'status_bb_u', label: 'Status BB/U', type: 'select', options: ['', 'Normal', 'Kurang', 'Sangat Kurang', 'Lebih'] },
  { key: 'status_tb_u', label: 'Status TB/U', type: 'select', options: ['', 'Normal', 'Pendek', 'Sangat Pendek', 'Tinggi'] },
  { key: 'status_bb_tb', label: 'Status BB/TB', type: 'select', options: ['', 'Normal', 'Kurus', 'Sangat Kurus', 'Gemuk'] },
  { key: 'bgm', label: 'BGM', type: 'select', options: ['Tidak', 'Ya'] },
  { key: 'vitamin_a', label: 'Vitamin A', type: 'select', options: ['Tidak', 'Ya'] },
  { key: 'sirup_besi', label: 'Sirup Besi', type: 'select', options: ['Tidak', 'Ya'] },
  { key: 'oralit', label: 'Oralit', type: 'select', options: ['Tidak', 'Ya'] },
  { key: 'imunisasi', label: 'Imunisasi' },
  { key: 'catatan', label: 'Catatan', type: 'textarea', full: true },
]
const AKSI_PENGUKURAN = buatAksiCrud('Pengukuran', 'tambahPengukuran', 'editPengukuran', 'hapusPengukuran', PENGUKURAN_FIELDS, { prepare: muatOpsiBalita })

const PERUMAHAN_FIELDS = [
  { key: 'nik_kk', label: 'NIK KK' },
  { key: 'nama_kk', label: 'Nama KK', required: true },
  { key: 'rt', label: 'RT' },
  { key: 'status_kepemilikan', label: 'Status Kepemilikan' },
  { key: 'luas_bangunan', label: 'Luas Bangunan (m²)', type: 'number' },
  { key: 'luas_tanah', label: 'Luas Tanah (m²)', type: 'number' },
  { key: 'jenis_dinding', label: 'Jenis Dinding' },
  { key: 'jenis_atap', label: 'Jenis Atap' },
  { key: 'jenis_lantai', label: 'Jenis Lantai' },
  { key: 'sumber_air', label: 'Sumber Air' },
  { key: 'sanitasi', label: 'Sanitasi' },
  { key: 'daya_listrik', label: 'Daya Listrik' },
  { key: 'jumlah_penghuni', label: 'Jumlah Penghuni', type: 'number' },
  { key: 'klasifikasi', label: 'Klasifikasi', type: 'select', options: ['', 'Layak Huni', 'Kurang Layak', 'Tidak Layak'] },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PERUMAHAN = buatAksiCrud('Data Rumah', 'tambahPerumahan', 'editPerumahan', 'hapusPerumahan', PERUMAHAN_FIELDS)

const PU_FIELDS = [
  { key: 'nama_infrastruktur', label: 'Nama Infrastruktur', required: true, full: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'sub_kategori', label: 'Sub Kategori' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'rt', label: 'RT' },
  { key: 'tahun_buat', label: 'Tahun Buat' },
  { key: 'sumber_dana', label: 'Sumber Dana' },
  { key: 'kondisi', label: 'Kondisi', type: 'select', options: ['', 'Baik', 'Rusak Ringan', 'Rusak Berat'] },
  { key: 'kapasitas', label: 'Kapasitas' },
  { key: 'pemanfaat', label: 'Pemanfaat' },
  { key: 'pengelola', label: 'Pengelola' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Aktif', 'Tidak Aktif'] },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PU = buatAksiCrud('Infrastruktur', 'tambahPU', 'editPU', 'hapusPU', PU_FIELDS)

const SOSIAL_FIELDS = [
  { key: 'nik', label: 'NIK' },
  { key: 'nama', label: 'Nama', required: true },
  { key: 'kategori', label: 'Kategori', type: 'select', options: ['Disabilitas', 'Lansia', 'Fakir Miskin', 'Anak Yatim', 'Lainnya'] },
  { key: 'jenis_disabilitas', label: 'Jenis Disabilitas' },
  { key: 'tingkat_disabilitas', label: 'Tingkat Disabilitas' },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date' },
  { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'select', options: ['', 'Laki-Laki', 'Perempuan'] },
  { key: 'rt', label: 'RT' },
  { key: 'kebutuhan_bantuan', label: 'Kebutuhan Bantuan' },
  { key: 'status_bantuan', label: 'Status Bantuan' },
  { key: 'nama_pengasuh', label: 'Nama Pengasuh' },
  { key: 'hubungan_pengasuh', label: 'Hubungan Pengasuh' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Aktif', 'Nonaktif'] },
  { key: 'status_dtks', label: 'Status DTKS' },
  { key: 'nik_dtks', label: 'NIK DTKS' },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_SOSIAL = buatAksiCrud('Data Sosial', 'tambahSosial', 'editSosial', 'hapusSosial', SOSIAL_FIELDS)

// ---------------- Posyandu: pendidikan, pustaka, APE, kader, pengurus, bantuan ----------------
async function muatOpsiPenerimaSosial() {
  const res = await api.moduleRead('posyanduSosial', { limit: 999 }).catch(() => null)
  const list = Array.isArray(res?.result) ? res.result : res?.result?.data || []
  return {
    penerima_id: list.map((r) => ({ value: String(r.ID), label: `${r.NAMA || '-'} (${r.NIK || '-'})` })),
  }
}

const PEND_ANAK_FIELDS = [
  { key: 'nik', label: 'NIK' },
  { key: 'nama', label: 'Nama Anak', required: true },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir', type: 'date' },
  { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'select', options: ['', 'Laki-Laki', 'Perempuan'] },
  { key: 'status_pendidikan', label: 'Status Pendidikan' },
  { key: 'jenjang', label: 'Jenjang' },
  { key: 'nama_sekolah', label: 'Nama Sekolah' },
  { key: 'nama_orangtua', label: 'Nama Orang Tua' },
  { key: 'rt', label: 'RT' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Aktif', 'Tidak Aktif'] },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PEND_ANAK = buatAksiCrud('Data Anak', 'tambahPendAnak', 'editPendAnak', 'hapusPendAnak', PEND_ANAK_FIELDS)

const PEND_KEGIATAN_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date' },
  { key: 'nama_kegiatan', label: 'Nama Kegiatan', required: true },
  { key: 'jenis_kegiatan', label: 'Jenis Kegiatan' },
  { key: 'peserta', label: 'Peserta' },
  { key: 'jumlah_peserta', label: 'Jumlah Peserta', type: 'number' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'penanggung_jawab', label: 'Penanggung Jawab' },
  { key: 'catatan', label: 'Catatan', type: 'textarea', full: true },
]
const AKSI_PEND_KEGIATAN = buatAksiCrud('Kegiatan Pendidikan', 'tambahPendKegiatan', 'editPendKegiatan', 'hapusPendKegiatan', PEND_KEGIATAN_FIELDS)

const PUSTAKA_FIELDS = [
  { key: 'judul', label: 'Judul Buku', required: true },
  { key: 'pengarang', label: 'Pengarang' },
  { key: 'kategori', label: 'Kategori' },
  { key: 'jumlah_total', label: 'Jumlah Total', type: 'number' },
  { key: 'jumlah_tersedia', label: 'Jumlah Tersedia', type: 'number' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'tahun_terbit', label: 'Tahun Terbit' },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PUSTAKA = buatAksiCrud('Buku', 'tambahPustaka', 'editPustaka', 'hapusPustaka', PUSTAKA_FIELDS)

const APE_FIELDS = [
  { key: 'nama_ape', label: 'Nama APE', required: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'tanggal_pengadaan', label: 'Tanggal Pengadaan', type: 'date' },
  { key: 'sumber', label: 'Sumber' },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_APE = buatAksiCrud('APE', 'tambahAPE', 'editAPE', 'hapusAPE', APE_FIELDS)

const KADER_FIELDS = [
  { key: 'nik', label: 'NIK' },
  { key: 'nama', label: 'Nama Kader', required: true },
  { key: 'bidang_spm', label: 'Bidang SPM', type: 'select', options: ['', 'Kesehatan', 'Pendidikan', 'Pekerjaan Umum', 'Perumahan Rakyat', 'Trantibumlinmas', 'Sosial'] },
  { key: 'no_hp', label: 'No HP' },
  { key: 'rt', label: 'RT' },
  { key: 'no_sk', label: 'No SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Aktif', 'Nonaktif'] },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_KADER = buatAksiCrud('Kader', 'tambahKader', 'editKader', 'hapusKader', KADER_FIELDS)

const PENGURUS_FIELDS = [
  { key: 'nik', label: 'NIK' },
  { key: 'nama', label: 'Nama Pengurus', required: true },
  { key: 'jabatan', label: 'Jabatan', type: 'select', options: ['', 'Ketua', 'Sekretaris', 'Bendahara', 'Ketua Bidang'] },
  { key: 'bidang', label: 'Bidang' },
  { key: 'no_hp', label: 'No HP' },
  { key: 'rt', label: 'RT' },
  { key: 'no_sk', label: 'No SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Aktif', 'Nonaktif'] },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PENGURUS = buatAksiCrud('Pengurus', 'tambahPengurus', 'editPengurus', 'hapusPengurus', PENGURUS_FIELDS)

const BANTUAN_SOSIAL_FIELDS = [
  { key: 'penerima_id', label: 'Penerima', type: 'select', options: [], required: true, full: true },
  { key: 'nik_penerima', label: 'NIK Penerima' },
  { key: 'nama_penerima', label: 'Nama Penerima' },
  { key: 'tanggal_salur', label: 'Tanggal Salur', type: 'date' },
  { key: 'jenis_bantuan', label: 'Jenis Bantuan' },
  { key: 'nilai_bantuan', label: 'Nilai Bantuan (Rp)', type: 'number' },
  { key: 'sumber_dana', label: 'Sumber Dana' },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_BANTUAN_SOSIAL = buatAksiCrud('Penyaluran Bantuan', 'tambahSosBantuan', 'editSosBantuan', 'hapusSosBantuan', BANTUAN_SOSIAL_FIELDS, { prepare: muatOpsiPenerimaSosial })

// ---------------- Administrasi: BPD & Sejarah ----------------
const BPD_FIELDS = [
  { key: 'nama', label: 'Nama', required: true },
  { key: 'nik', label: 'NIK' },
  { key: 'jabatan', label: 'Jabatan' },
  { key: 'periode', label: 'Periode' },
  { key: 'dapil', label: 'Dapil' },
  { key: 'komisi', label: 'Komisi' },
  { key: 'no_sk', label: 'No SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'pendidikan', label: 'Pendidikan' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Aktif', 'Nonaktif'] },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_BPD = {
  tambah: { kind: 'form', label: 'Tambah BPD', title: 'Tambah Anggota BPD', module: 'tambahBpd', fields: BPD_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Anggota BPD', module: 'editBpd', fields: BPD_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusBpd', confirm: (row) => `Hapus BPD ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const SEJARAH_FIELDS = [
  { key: 'tahun', label: 'Tahun' },
  { key: 'judul', label: 'Judul', required: true, full: true },
  { key: 'kronologi', label: 'Kronologi', type: 'textarea', full: true, rows: 5 },
  { key: 'dasar_hukum', label: 'Dasar Hukum', type: 'textarea', full: true },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'status', label: 'Status', type: 'select', options: ['Publik', 'Draft'] },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_SEJARAH = {
  tambah: { kind: 'form', label: 'Tambah Sejarah', title: 'Tambah Sejarah Kampung', module: 'tambahSejarah', fields: SEJARAH_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Sejarah Kampung', module: 'editSejarah', fields: SEJARAH_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusSejarah', confirm: (row) => `Hapus sejarah "${row.JUDUL || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- BUMDes: Profil ----------------
const PROFIL_BUMDES_FIELDS = [
  { key: 'nama_bumdes', label: 'Nama BUMDes', required: true, full: true },
  { key: 'badan_hukum', label: 'Badan Hukum', type: 'select', options: ['Belum', 'Sudah'] },
  { key: 'no_sertifikat_bh', label: 'No. Sertifikat Badan Hukum' },
  { key: 'tanggal_sertifikat_bh', label: 'Tanggal Sertifikat', type: 'date' },
  { key: 'no_perdes_pendirian', label: 'No. Perdes Pendirian' },
  { key: 'tanggal_perdes', label: 'Tanggal Perdes', type: 'date' },
  { key: 'tahun_pendirian', label: 'Tahun Pendirian' },
  { key: 'direktur', label: 'Direktur' },
  { key: 'nik_direktur', label: 'NIK Direktur' },
  { key: 'sekretaris', label: 'Sekretaris' },
  { key: 'bendahara', label: 'Bendahara' },
  { key: 'pengawas', label: 'Pengawas' },
  { key: 'nilai_modal_awal', label: 'Nilai Modal Awal (Rp)', type: 'number' },
  { key: 'total_penyertaan_kampung', label: 'Penyertaan Kampung (Rp)', type: 'number' },
  { key: 'kontak', label: 'Kontak' },
  { key: 'email', label: 'Email' },
  { key: 'mitra_kerja_sama', label: 'Mitra Kerja Sama' },
  { key: 'alamat_kantor', label: 'Alamat Kantor', full: true },
  { key: 'visi', label: 'Visi', type: 'textarea', full: true },
  { key: 'misi', label: 'Misi', type: 'textarea', full: true },
  { key: 'link_perdes', label: 'Link Perdes', full: true },
  { key: 'link_sertifikat_bh', label: 'Link Sertifikat BH', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PROFIL_BUMDES = {
  simpan: { kind: 'form', label: 'Simpan Profil', icon: 'fas fa-save', title: 'Profil BUMDes', module: 'simpanProfilBumdes', fields: PROFIL_BUMDES_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan Profil' },
}

// ---------------- Lumbung Pangan ----------------
async function muatOpsiLumbung() {
  const res = await api.moduleRead('lumbungKomoditas', { status: 'Aktif' }).catch(() => null)
  const list = Array.isArray(res?.result) ? res.result : res?.result?.data || []
  return {
    komoditas_id: list.map((k) => ({ value: String(k.ID), label: `${k.NAMA || '-'} (${k.SATUAN || ''})` })),
  }
}

const KOMODITAS_LUMBUNG_FIELDS = [
  { key: 'kategori', label: 'Kategori' },
  { key: 'nama', label: 'Nama Komoditas', required: true },
  { key: 'satuan', label: 'Satuan' },
  { key: 'stok_minimum', label: 'Stok Minimum', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'urutan', label: 'Urutan', type: 'number' },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_KOMODITAS_LUMBUNG = {
  tambah: { kind: 'form', label: 'Tambah Komoditas', title: 'Tambah Komoditas', module: 'tambahKomoditasLumbung', fields: KOMODITAS_LUMBUNG_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Komoditas', module: 'editKomoditasLumbung', fields: KOMODITAS_LUMBUNG_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusKomoditasLumbung', confirm: (row) => `Hapus komoditas ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const TRANSAKSI_LUMBUNG_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['MASUK', 'KELUAR'], required: true },
  { key: 'komoditas_id', label: 'Komoditas', type: 'select', options: [], required: true },
  { key: 'sub_jenis', label: 'Sub Jenis', placeholder: 'mis. Distribusi ke Warga' },
  { key: 'kuantitas', label: 'Kuantitas', type: 'number', required: true },
  { key: 'nilai_total', label: 'Nilai Total (Rp)', type: 'number' },
  { key: 'pihak', label: 'Pihak / Penerima' },
  { key: 'nik_pihak', label: 'NIK Pihak' },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
  { key: 'bukti_url', label: 'Link Bukti', full: true },
]
const AKSI_TRANSAKSI_LUMBUNG = {
  tambah: { kind: 'form', label: 'Tambah Transaksi', title: 'Tambah Transaksi Lumbung', module: 'tambahTransaksiLumbung', fields: TRANSAKSI_LUMBUNG_FIELDS, prepare: muatOpsiLumbung, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Transaksi Lumbung', module: 'editTransaksiLumbung', fields: TRANSAKSI_LUMBUNG_FIELDS, prepare: muatOpsiLumbung, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusTransaksiLumbung', confirm: (row) => `Hapus transaksi ${row.ID || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Pembangunan ----------------
const PEMBANGUNAN_FIELDS = [
  { key: 'nama_proyek', label: 'Nama Proyek', required: true, full: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'tahun_anggaran', label: 'Tahun Anggaran', type: 'number' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'rt', label: 'RT' },
  { key: 'koordinat_gps', label: 'Koordinat GPS' },
  { key: 'sumber_dana', label: 'Sumber Dana' },
  { key: 'pagu', label: 'Pagu (Rp)', type: 'number' },
  { key: 'nilai_kontrak', label: 'Nilai Kontrak (Rp)', type: 'number' },
  { key: 'pelaksana', label: 'Pelaksana' },
  { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date' },
  { key: 'tanggal_selesai', label: 'Tanggal Selesai', type: 'date' },
  { key: 'progress_persen', label: 'Progress (%)', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['', 'Rencana', 'Berjalan', 'Selesai', 'Batal'] },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
  { key: 'kendala', label: 'Kendala', type: 'textarea', full: true },
  { key: 'foto_mulai', label: 'Foto 0% (mulai)', type: 'upload', uploadModule: 'uploadFotoPembangunan', accept: 'image/*', full: true },
  { key: 'foto_25', label: 'Foto 25%', type: 'upload', uploadModule: 'uploadFotoPembangunan', accept: 'image/*', full: true },
  { key: 'foto_50', label: 'Foto 50%', type: 'upload', uploadModule: 'uploadFotoPembangunan', accept: 'image/*', full: true },
  { key: 'foto_75', label: 'Foto 75%', type: 'upload', uploadModule: 'uploadFotoPembangunan', accept: 'image/*', full: true },
  { key: 'foto_selesai', label: 'Foto 100% (selesai)', type: 'upload', uploadModule: 'uploadFotoPembangunan', accept: 'image/*', full: true },
]
const AKSI_PEMBANGUNAN = {
  tambah: { kind: 'form', label: 'Tambah Proyek', title: 'Tambah Proyek Pembangunan', module: 'tambahPembangunan', fields: PEMBANGUNAN_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Proyek Pembangunan', module: 'editPembangunan', fields: PEMBANGUNAN_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPembangunan', confirm: (row) => `Hapus proyek ${row.NAMA_PROYEK || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Perjalanan Dinas: master pegawai ----------------
const PEGAWAI_FIELDS = [
  { key: 'nama', label: 'Nama Pegawai', required: true },
  { key: 'nik', label: 'NIK' },
  { key: 'jabatan', label: 'Jabatan' },
  { key: 'tingkat_biaya', label: 'Tingkat Biaya' },
  { key: 'urutan', label: 'Urutan', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
]
const AKSI_PEGAWAI = {
  tambah: { kind: 'form', label: 'Tambah Pegawai', title: 'Tambah Pegawai', module: 'tambahPegawaiMaster', fields: PEGAWAI_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Pegawai', module: 'editPegawaiMaster', fields: PEGAWAI_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPegawaiMaster', confirm: (row) => `Hapus pegawai ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Aset Warga: 7 kategori ----------------
const buatAksiAsetWarga = (label, prefix, fields) => {
  const tipe = prefix.toLowerCase()
  const urlQr = (row) =>
    `${window.location.origin}${window.location.pathname}#/verify-aset-warga?type=${encodeURIComponent(tipe)}&id=${encodeURIComponent(row.ID)}`
  const fieldsUpload = fields.map((f) => (f.key === 'foto_url' ? { ...f, type: 'upload', uploadModule: 'uploadFotoAset', accept: 'image/*' } : f))
  return {
    tambah: { kind: 'form', label: 'Tambah ' + label, title: 'Tambah ' + label, module: 'tambahAset' + prefix, fields: fieldsUpload, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
    edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit ' + label, module: 'editAset' + prefix, fields: fieldsUpload, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
    hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusAset' + prefix, confirm: (row) => `Hapus ${label.toLowerCase()}?`, payload: (row) => ({ id: row.ID }) },
    qr: { kind: 'qr', label: 'QR', icon: 'fas fa-qrcode', title: 'QR Verifikasi ' + label, url: urlQr },
  }
}

const ASET_RUMAH_FIELDS = [
  { key: 'nik_kepala_keluarga', label: 'NIK Kepala Keluarga' },
  { key: 'nama_kepala_keluarga', label: 'Nama Kepala Keluarga' },
  { key: 'no_kk', label: 'No KK' },
  { key: 'status_kepemilikan', label: 'Status Kepemilikan' },
  { key: 'luas_bangunan', label: 'Luas Bangunan (m²)', type: 'number' },
  { key: 'luas_tanah', label: 'Luas Tanah (m²)', type: 'number' },
  { key: 'jenis_dinding', label: 'Jenis Dinding' },
  { key: 'sumber_air', label: 'Sumber Air' },
  { key: 'daya_listrik', label: 'Daya Listrik' },
  { key: 'tanggal_beli_bangun', label: 'Tanggal Beli/Bangun', type: 'date' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'koordinat_gps', label: 'Koordinat GPS' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const ASET_LAHAN_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'lokasi_lahan', label: 'Lokasi Lahan' },
  { key: 'luas_lahan', label: 'Luas Lahan', type: 'number' },
  { key: 'jenis_lahan', label: 'Jenis Lahan' },
  { key: 'status_kepemilikan', label: 'Status Kepemilikan' },
  { key: 'komoditas_utama', label: 'Komoditas Utama' },
  { key: 'sumber_air_irigasi', label: 'Sumber Air Irigasi' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'koordinat_gps', label: 'Koordinat GPS' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const ASET_TAMBAK_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'nama_tambak', label: 'Nama Tambak' },
  { key: 'lokasi_tambak', label: 'Lokasi Tambak' },
  { key: 'luas_tambak', label: 'Luas Tambak', type: 'number' },
  { key: 'jumlah_petak', label: 'Jumlah Petak', type: 'number' },
  { key: 'jenis_budidaya', label: 'Jenis Budidaya' },
  { key: 'sumber_air', label: 'Sumber Air' },
  { key: 'status_kepemilikan', label: 'Status Kepemilikan' },
  { key: 'tahun_buat', label: 'Tahun Buat' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'koordinat_gps', label: 'Koordinat GPS' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const ASET_TERNAK_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'jenis_ternak', label: 'Jenis Ternak' },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'tahun_mulai', label: 'Tahun Mulai' },
  { key: 'kondisi_kandang', label: 'Kondisi Kandang' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const ASET_ALAT_PRODUKSI_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'jenis_alat', label: 'Jenis Alat' },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'tahun_beli', label: 'Tahun Beli' },
  { key: 'umur_ekonomis', label: 'Umur Ekonomis', type: 'number' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const ASET_TRANSPORTASI_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'jenis_transportasi', label: 'Jenis Transportasi' },
  { key: 'nama_kapal', label: 'Nama Kapal' },
  { key: 'ukuran', label: 'Ukuran' },
  { key: 'mesin', label: 'Mesin' },
  { key: 'tahun_pembuatan', label: 'Tahun Pembuatan' },
  { key: 'status_kepemilikan', label: 'Status Kepemilikan' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'umur_ekonomis', label: 'Umur Ekonomis', type: 'number' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const ASET_ALAT_TANGKAP_FIELDS = [
  { key: 'nik_pemilik', label: 'NIK Pemilik' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'jenis_alat_tangkap', label: 'Jenis Alat Tangkap' },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'tahun_beli', label: 'Tahun Beli' },
  { key: 'nilai_estimasi', label: 'Nilai Estimasi (Rp)', type: 'number' },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_ASET_RUMAH = buatAksiAsetWarga('Rumah', 'Rumah', ASET_RUMAH_FIELDS)
const AKSI_ASET_LAHAN = buatAksiAsetWarga('Lahan', 'Lahan', ASET_LAHAN_FIELDS)
const AKSI_ASET_TAMBAK = buatAksiAsetWarga('Tambak', 'Tambak', ASET_TAMBAK_FIELDS)
const AKSI_ASET_TERNAK = buatAksiAsetWarga('Ternak', 'Ternak', ASET_TERNAK_FIELDS)
const AKSI_ASET_ALAT_PRODUKSI = buatAksiAsetWarga('Alat Produksi', 'AlatProduksi', ASET_ALAT_PRODUKSI_FIELDS)
const AKSI_ASET_TRANSPORTASI = buatAksiAsetWarga('Transportasi', 'Transportasi', ASET_TRANSPORTASI_FIELDS)
const AKSI_ASET_ALAT_TANGKAP = buatAksiAsetWarga('Alat Tangkap', 'AlatTangkap', ASET_ALAT_TANGKAP_FIELDS)

// ---------------- Potensi & Kebudayaan ----------------
const POTENSI_SDA_FIELDS = [
  { key: 'kategori', label: 'Kategori' },
  { key: 'nama', label: 'Nama', required: true },
  { key: 'luas', label: 'Luas', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'rt', label: 'RT' },
  { key: 'jumlah_produksi', label: 'Jumlah Produksi', type: 'number' },
  { key: 'satuan_produksi', label: 'Satuan Produksi' },
  { key: 'pengelola', label: 'Pengelola' },
  { key: 'status', label: 'Status' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_POTENSI_SDA = buatAksiCrud('Potensi SDA', 'tambahPotensiSda', 'editPotensiSda', 'hapusPotensiSda', POTENSI_SDA_FIELDS)

const POTENSI_SDM_FIELDS = [
  { key: 'kategori', label: 'Kategori' },
  { key: 'sub_kategori', label: 'Sub Kategori' },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_POTENSI_SDM = buatAksiCrud('Potensi SDM', 'tambahPotensiSdm', 'editPotensiSdm', 'hapusPotensiSdm', POTENSI_SDM_FIELDS)

const POTENSI_KELEMBAGAAN_FIELDS = [
  { key: 'nama_lembaga', label: 'Nama Lembaga', required: true },
  { key: 'jenis', label: 'Jenis' },
  { key: 'ketua', label: 'Ketua' },
  { key: 'nik_ketua', label: 'NIK Ketua' },
  { key: 'jumlah_anggota', label: 'Jumlah Anggota', type: 'number' },
  { key: 'tahun_berdiri', label: 'Tahun Berdiri' },
  { key: 'rt', label: 'RT' },
  { key: 'kontak', label: 'Kontak' },
  { key: 'status', label: 'Status' },
  { key: 'alamat_sekretariat', label: 'Alamat Sekretariat', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_POTENSI_KELEMBAGAAN = buatAksiCrud('Kelembagaan', 'tambahPotensiKelembagaan', 'editPotensiKelembagaan', 'hapusPotensiKelembagaan', POTENSI_KELEMBAGAAN_FIELDS)

const POTENSI_PRASARANA_FIELDS = [
  { key: 'kategori', label: 'Kategori' },
  { key: 'nama', label: 'Nama', required: true },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'rt', label: 'RT' },
  { key: 'panjang', label: 'Panjang', type: 'number' },
  { key: 'lebar', label: 'Lebar', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'tahun_buat', label: 'Tahun Buat' },
  { key: 'sumber_dana', label: 'Sumber Dana' },
  { key: 'koordinat_gps', label: 'Koordinat GPS', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_POTENSI_PRASARANA = buatAksiCrud('Prasarana', 'tambahPotensiPrasarana', 'editPotensiPrasarana', 'hapusPotensiPrasarana', POTENSI_PRASARANA_FIELDS)

const SOSBUD_FIELDS = [
  { key: 'kategori', label: 'Kategori' },
  { key: 'nama', label: 'Nama', required: true },
  { key: 'asal_usul', label: 'Asal Usul' },
  { key: 'pelaku', label: 'Pelaku' },
  { key: 'lokasi', label: 'Lokasi' },
  { key: 'rt', label: 'RT' },
  { key: 'frekuensi', label: 'Frekuensi' },
  { key: 'status', label: 'Status' },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
  { key: 'foto_url', label: 'Link Foto', full: true },
  { key: 'dokumentasi_url', label: 'Link Dokumentasi', full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_SOSBUD = buatAksiCrud('Sosial Budaya', 'tambahSosbud', 'editSosbud', 'hapusSosbud', SOSBUD_FIELDS)

// ---------------- Posyandu: Tim Pembina ----------------
const TP_POSYANDU_FIELDS = [
  { key: 'nik', label: 'NIK' },
  { key: 'nama', label: 'Nama', required: true },
  { key: 'jabatan', label: 'Jabatan' },
  { key: 'tingkat', label: 'Tingkat', type: 'select', options: ['Desa/Kelurahan', 'Kecamatan', 'Kabupaten/Kota', 'Provinsi', 'Pusat'] },
  { key: 'no_sk', label: 'No SK' },
  { key: 'tanggal_sk', label: 'Tanggal SK', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_TP_POSYANDU = {
  tambah: { kind: 'form', label: 'Tambah TP', title: 'Tambah Tim Pembina', module: 'tambahTPPosyandu', fields: TP_POSYANDU_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Tim Pembina', module: 'editTPPosyandu', fields: TP_POSYANDU_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusTPPosyandu', confirm: (row) => `Hapus TP ${row.NAMA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Aset Warga: peminjaman ----------------
const PINJAM_ASET_FIELDS = [
  { key: 'aset_sumber_tabel', label: 'Jenis Aset', type: 'select', options: ['KEPEMILIKAN_RUMAH', 'KEPEMILIKAN_LAHAN', 'KEPEMILIKAN_TAMBAK', 'KEPEMILIKAN_ALAT_PRODUKSI', 'KEPEMILIKAN_TRANSPORTASI', 'KEPEMILIKAN_ALAT_TANGKAP'], required: true },
  { key: 'aset_id', label: 'ID Aset', required: true },
  { key: 'nik_pemilik', label: 'NIK Pemilik', required: true },
  { key: 'nik_peminjam', label: 'NIK Peminjam', required: true },
  { key: 'nama_peminjam', label: 'Nama Peminjam', required: true },
  { key: 'hp_peminjam', label: 'HP Peminjam' },
  { key: 'jenis_transaksi', label: 'Jenis', type: 'select', options: ['PINJAM', 'SEWA'] },
  { key: 'jumlah', label: 'Jumlah', type: 'number' },
  { key: 'tgl_mulai', label: 'Tanggal Mulai', type: 'date', required: true },
  { key: 'tgl_selesai_rencana', label: 'Rencana Kembali', type: 'date' },
  { key: 'satuan_tarif', label: 'Satuan Tarif', type: 'select', options: ['', 'HARI', 'BULAN', 'TAHUN'] },
  { key: 'tarif', label: 'Tarif (Rp)', type: 'number' },
  { key: 'denda_per_hari', label: 'Denda / Hari (Rp)', type: 'number' },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_PINJAM_ASET = {
  tambah: { kind: 'form', label: 'Tambah Peminjaman', title: 'Peminjaman / Sewa Aset Warga', module: 'tambahPinjamAsetWarga', fields: PINJAM_ASET_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
}

// ---------------- Katalog produk: edit + foto ----------------
const parseFotoKatalog = (v) => {
  if (Array.isArray(v)) return v
  try {
    const a = JSON.parse(v || '[]')
    if (Array.isArray(a)) return a
  } catch (_e) { /* bukan JSON */ }
  return String(v || '').split(',').map((x) => x.trim()).filter(Boolean)
}
const KATALOG_EDIT_FIELDS = [
  { key: 'nama_produk', label: 'Nama Produk', required: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'harga', label: 'Harga Jual (Rp)', type: 'number' },
  { key: 'harga_modal', label: 'Harga Modal (Rp)', type: 'number' },
  { key: 'stok', label: 'Stok', type: 'number' },
  { key: 'stok_minimum', label: 'Stok Minimum', type: 'number' },
  { key: 'satuan', label: 'Satuan' },
  { key: 'nama_pemilik', label: 'Nama Pemilik' },
  { key: 'kontak_wa', label: 'Kontak WA' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Nonaktif', 'Habis'] },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
  { key: 'foto_upload', label: 'Tambah Foto Produk', type: 'upload', uploadModule: 'uploadFotoKatalog', uploadDataUrl: true, accept: 'image/*', targets: { base64: 'foto_base64' }, full: true },
]
// Marketplace.gs membaca kunci UPPERCASE (NAMA_PRODUK, HARGA, FOTO_URL, ...).
function dataKatalogPayload(v, fotoLama = []) {
  return {
    NAMA_PRODUK: v.nama_produk,
    KATEGORI: v.kategori || 'Lainnya',
    HARGA: v.harga,
    HARGA_MODAL: v.harga_modal,
    STOK: v.stok,
    STOK_MINIMUM: v.stok_minimum,
    SATUAN: v.satuan || 'pcs',
    NAMA_PEMILIK: v.nama_pemilik,
    KONTAK_WA: v.kontak_wa,
    DESKRIPSI: v.deskripsi,
    STATUS: v.status || 'Aktif',
    FOTO_URL: v.foto_upload ? [v.foto_upload, ...fotoLama] : fotoLama,
  }
}
const AKSI_KATALOG = {
  tambah: {
    kind: 'form', label: 'Tambah Produk', icon: 'fas fa-plus', title: 'Tambah Produk Katalog',
    module: 'tambahKatalog', fields: KATALOG_EDIT_FIELDS, submitLabel: 'Simpan Produk',
    payload: (v) => ({ data: dataKatalogPayload(v, []) }),
  },
  edit: {
    kind: 'form', label: 'Edit Produk', icon: 'fas fa-edit', title: 'Edit Produk Katalog',
    module: 'editKatalog', fields: KATALOG_EDIT_FIELDS, submitLabel: 'Update Produk',
    fromRow: (row, f) => row[f.key.toUpperCase()] ?? row[f.key] ?? '',
    payload: (v, row) => ({
      id: row.ID,
      data: dataKatalogPayload(v, parseFotoKatalog(row.FOTO_URL_ARRAY)),
    }),
  },
}
const AKSI_KATALOG_EDIT = AKSI_KATALOG

// ---------------- Bank Sampah: kas, penjualan, penjemputan ----------------
const KAS_SAMPAH_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['Masuk', 'Keluar'], required: true },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'metode', label: 'Metode', type: 'select', options: ['Tunai', 'Transfer'] },
  { key: 'uraian', label: 'Uraian', required: true, full: true },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_KAS_SAMPAH = buatAksiCrud('Kas Bank Sampah', 'tambahKasBank', 'editKasBank', 'hapusKasBank', KAS_SAMPAH_FIELDS)

const JUAL_SAMPAH_FIELDS = [
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'pengepul', label: 'Pengepul', required: true },
  { key: 'jenis_id', label: 'Jenis Sampah', type: 'select', options: [], onChange: (val) => { const p = String(val).split('||'); return { jenis_nama: p[1] || '', harga_beli_per_kg: p[2] || '' } } },
  { key: 'jenis_nama', label: 'Nama Jenis', readonly: true },
  { key: 'berat_kg', label: 'Berat (kg)', type: 'number', required: true },
  { key: 'harga_jual_per_kg', label: 'Harga Jual / kg (Rp)', type: 'number', required: true },
  { key: 'harga_beli_per_kg', label: 'Harga Beli / kg (Rp)', type: 'number' },
  { key: 'alamat_pengepul', label: 'Alamat Pengepul', full: true },
  { key: 'catatan', label: 'Catatan', full: true },
]
const AKSI_JUAL_SAMPAH = buatAksiCrud('Penjualan Sampah', 'tambahJualSampah', 'editJualSampah', 'hapusJualSampah', JUAL_SAMPAH_FIELDS, { prepare: muatOpsiSampah })

const JEMPUT_SAMPAH_FIELDS = [
  { key: 'tanggal_request', label: 'Tanggal Request', type: 'date', required: true },
  { key: 'nasabah_id', label: 'Nasabah', type: 'select', options: [] },
  { key: 'nama_nasabah', label: 'Nama Nasabah' },
  { key: 'rt', label: 'RT' },
  { key: 'tanggal_jemput', label: 'Tanggal Jemput', type: 'date' },
  { key: 'jenis_estimasi', label: 'Jenis Estimasi' },
  { key: 'estimasi_berat', label: 'Estimasi Berat (kg)', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['Menunggu', 'Dijemput', 'Selesai', 'Batal'] },
  { key: 'petugas', label: 'Petugas' },
  { key: 'alamat', label: 'Alamat', full: true },
  { key: 'catatan', label: 'Catatan', full: true },
]
const AKSI_JEMPUT_SAMPAH = {
  ...buatAksiCrud('Penjemputan', 'tambahJemputSampah', 'editJemputSampah', 'hapusJemputSampah', JEMPUT_SAMPAH_FIELDS, { prepare: muatOpsiSampah }),
  proses: { kind: 'module', label: 'Tandai Dijemput', icon: 'fas fa-motorcycle', module: 'statusJemput', confirm: 'Tandai penjemputan ini sedang dijemput?', payload: (r) => ({ id: r.ID, status: 'Dijemput', petugas: r.PETUGAS || '' }), show: (r) => String(r.STATUS || '') === 'Menunggu' },
  selesai: { kind: 'module', label: 'Tandai Selesai', icon: 'fas fa-check', module: 'statusJemput', confirm: 'Tandai penjemputan ini selesai?', payload: (r) => ({ id: r.ID, status: 'Selesai', petugas: r.PETUGAS || '' }), show: (r) => ['Menunggu', 'Dijemput'].includes(String(r.STATUS || '')) },
}

// ---------------- Perjalanan Dinas: SPT ----------------
const SPT_FIELDS = [
  { key: 'tgl_berangkat', label: 'Tanggal Berangkat', type: 'date', required: true },
  { key: 'tgl_kembali', label: 'Tanggal Kembali', type: 'date', required: true },
  {
    key: 'maksud_perjalanan', label: 'Maksud Perjalanan', required: true, full: true,
    aiTool: {
      label: 'Perhalus AI', module: 'aiMaksudPerjadin', inputKey: 'maksud_perjalanan',
      params: (v) => ({ teksSingkat: v.maksud_perjalanan || '', tujuan: v.kota_tujuan || v.tempat_kegiatan || '' }),
      apply: (r) => ({ maksud_perjalanan: r.maksud || r.hasil || r.answer || r.teks || '' }),
      summary: (r) => String(r.maksud || r.hasil || r.answer || '').slice(0, 120),
    },
  },
  { key: 'dasar_pelaksanaan', label: 'Dasar Pelaksanaan', full: true },
  { key: 'kategori_rute', label: 'Kategori Rute', type: 'select', options: ['', 'Dalam Daerah', 'Luar Daerah'] },
  { key: 'alat_angkut', label: 'Alat Angkut', type: 'select', options: ['', 'Speed Boat', 'Mobil', 'Pesawat', 'Motor', 'Lainnya'] },
  { key: 'kota_asal', label: 'Kota Asal' },
  { key: 'kota_tujuan', label: 'Kota Tujuan' },
  { key: 'tempat_kegiatan', label: 'Tempat Kegiatan', full: true },
  { key: 'beban_anggaran', label: 'Beban Anggaran', type: 'select', options: ['APBKampung', 'Dana Desa', 'Bantuan', 'Lainnya'] },
  { key: 'link_surat_undangan', label: 'Link Surat Undangan', full: true },
  {
    key: 'pegawai', label: 'Pegawai yang Mengikuti (min. 1)', type: 'rows', full: true,
    columns: [
      { key: 'nama', label: 'Nama' },
      { key: 'nik', label: 'NIK' },
      { key: 'jabatan', label: 'Jabatan' },
    ],
  },
]
const AKSI_SPT = {
  tambah: {
    kind: 'form', label: 'Buat SPT Baru', title: 'Buat Surat Perintah Tugas', module: 'tambahSptPerjadin', submitLabel: 'Simpan SPT',
    fields: SPT_FIELDS,
    payload: (v) => ({
      data: {
        tgl_berangkat: v.tgl_berangkat,
        tgl_kembali: v.tgl_kembali,
        dasar_pelaksanaan: v.dasar_pelaksanaan,
        maksud_perjalanan: v.maksud_perjalanan,
        kategori_rute: v.kategori_rute,
        kota_asal: v.kota_asal,
        kota_tujuan: v.kota_tujuan,
        tempat_kegiatan: v.tempat_kegiatan,
        alat_angkut: v.alat_angkut,
        beban_anggaran: v.beban_anggaran,
        link_surat_undangan: v.link_surat_undangan,
        pegawai: (Array.isArray(v.pegawai) ? v.pegawai : [])
          .filter((x) => String(x.nama || '').trim())
          .map((x) => ({ id: x.id || '', nama: x.nama, nik: x.nik || '', jabatan: x.jabatan || '' })),
      },
    }),
  },
}

// ---------------- Layanan Surat: counter nomor ----------------
export const AKSI_COUNTER_SURAT = {
  ubah: {
    kind: 'form', label: 'Ubah Counter', icon: 'fas fa-pen', title: 'Ubah Nomor Terakhir Surat', module: 'setSuratCounter', submitLabel: 'Simpan Counter',
    fields: [
      { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
      { key: 'data', label: 'Kode Surat & Nomor Terakhir', type: 'rows', full: true, columns: [{ key: 'kode', label: 'Kode Surat' }, { key: 'counter', label: 'Nomor Terakhir', type: 'number' }] },
    ],
    fromRow: (row, f) => {
      if (f.key === 'tahun') return String(new Date().getFullYear())
      if (f.key === 'data') return [{ kode: row.kode || row.KODE || '', counter: row.counter ?? row.COUNTER ?? 0 }]
      return ''
    },
    payload: (v) => ({ tahun: Number(v.tahun) || new Date().getFullYear(), data: (Array.isArray(v.data) ? v.data : []).filter((x) => String(x.kode || '').trim()).map((x) => ({ kode: String(x.kode).trim(), counter: Number(x.counter) || 0 })) }),
  },
  tambah: {
    kind: 'form', label: 'Atur Counter', title: 'Kelola Nomor Surat', module: 'setSuratCounter', submitLabel: 'Simpan Counter',
    fields: [
      { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
      { key: 'data', label: 'Kode Surat & Nomor Terakhir', type: 'rows', full: true, columns: [{ key: 'kode', label: 'Kode Surat' }, { key: 'counter', label: 'Nomor Terakhir', type: 'number' }] },
    ],
    payload: (v) => ({ tahun: Number(v.tahun) || new Date().getFullYear(), data: (Array.isArray(v.data) ? v.data : []).filter((x) => String(x.kode || '').trim()).map((x) => ({ kode: String(x.kode).trim(), counter: Number(x.counter) || 0 })) }),
  },
}

// ---------------- Kependudukan: KIA ----------------
const KIA_FIELDS = [
  { key: 'no_kia', label: 'Nomor KIA', required: true },
  { key: 'tanggal_terbit', label: 'Tanggal Terbit', type: 'date', required: true },
  { key: 'nama_orangtua', label: 'Nama Orang Tua' },
  { key: 'nik_orangtua', label: 'NIK Orang Tua' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Kadaluarsa'] },
  { key: 'foto_url', label: 'Link Foto KIA', full: true },
  { key: 'keterangan', label: 'Keterangan', type: 'textarea', full: true },
]
const AKSI_KIA = {
  input: {
    kind: 'form', label: 'Input KIA', icon: 'fas fa-plus', title: 'Input KIA Baru', module: 'tambahKIA', submitLabel: 'Simpan KIA',
    fields: KIA_FIELDS,
    payload: (v, row) => ({ data: { nik_anak: row.nik || row.NIK || '', nama_anak: row.nama || row.NAMA || '', ...v } }),
  },
  edit: {
    kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit KIA', module: 'editKIA', submitLabel: 'Update KIA',
    fields: KIA_FIELDS,
    fromRow: (row, f) => row[f.key.toUpperCase()] ?? row[f.key] ?? '',
    payload: (v, row) => ({ id: row.ID, data: { nik_anak: row.NIK_ANAK || '', nama_anak: row.NAMA_ANAK || '', ...v } }),
  },
  hapus: {
    kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusKIA',
    confirm: (row) => `Hapus KIA ${row.NAMA_ANAK || ''}?`,
    payload: (row) => ({ id: row.ID }),
  },
}

// ---------------- Kependudukan: buku mutasi ----------------
const MUTASI_FIELDS = [
  { key: 'jenis', label: 'Jenis Peristiwa', type: 'select', required: true, options: ['LAHIR', 'MATI', 'PINDAH_DATANG', 'PINDAH_PERG1', 'NIKAH', 'CERAI'] },
  { key: 'nik_subjek', label: 'NIK Warga Utama', required: true },
  { key: 'nama_subjek', label: 'Nama Warga Utama' },
  { key: 'nik_terkait', label: 'NIK Terkait (ibu / pasangan)' },
  { key: 'tanggal_peristiwa', label: 'Tanggal Peristiwa', type: 'date' },
  { key: 'keterangan', label: 'Keterangan', full: true },
  { key: 'nama_bayi', label: 'Nama Bayi (khusus LAHIR)' },
  { key: 'jenis_kelamin', label: 'Jenis Kelamin Bayi', type: 'select', options: ['', 'Laki-Laki', 'Perempuan'] },
  { key: 'tanggal_lahir', label: 'Tanggal Lahir Bayi', type: 'date' },
  { key: 'tempat_lahir', label: 'Tempat Lahir Bayi' },
]
const AKSI_MUTASI = {
  tambah: {
    kind: 'form', label: 'Catat Peristiwa', title: 'Catat Peristiwa Mutasi',
    module: 'catatPeristiwaN', fields: MUTASI_FIELDS, submitLabel: 'Simpan Peristiwa',
    payload: (v) => ({
      jenis: v.jenis, nik_subjek: v.nik_subjek, nama_subjek: v.nama_subjek || '',
      nik_terkait: v.nik_terkait || '', tanggal_peristiwa: v.tanggal_peristiwa || '',
      keterangan: v.keterangan || '', nama_bayi: v.nama_bayi || '',
      jenis_kelamin: v.jenis_kelamin || '', tanggal_lahir: v.tanggal_lahir || '',
      tempat_lahir: v.tempat_lahir || '',
    }),
  },
}

// ---------------- Administrasi: PPID ----------------
const PPID_FIELDS = [
  { key: 'kategori', label: 'Kategori', type: 'select', options: [{ value: 'BERKALA', label: 'Informasi Berkala' }, { value: 'SERTA_MERTA', label: 'Informasi Serta-Merta' }, { value: 'SETIAP_SAAT', label: 'Tersedia Setiap Saat' }, { value: 'DIKECUALIKAN', label: 'Dikecualikan (Internal)' }] },
  { key: 'jenis_file', label: 'Jenis File', type: 'select', options: ['PDF', 'TEKS', 'LINK', 'GAMBAR'] },
  { key: 'judul', label: 'Judul Dokumen', required: true, full: true },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true, rows: 2 },
  { key: 'link_file', label: 'Link File (Drive/URL)', full: true },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Arsip'] },
]
const AKSI_PPID = {
  tambah: { kind: 'form', label: 'Tambah Dokumen PPID', title: 'Tambah Dokumen PPID', module: 'tambahPpid', fields: PPID_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Dokumen PPID', module: 'editPpid', fields: PPID_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPpid', confirm: (row) => `Hapus dokumen PPID "${row.JUDUL || ''}"?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Keuangan: sumber dana ----------------
const SUMBER_DANA_FIELDS = [
  { key: 'kode', label: 'Kode', required: true },
  { key: 'nama_sumber', label: 'Nama Sumber', required: true },
  { key: 'tahun', label: 'Tahun', type: 'number' },
  { key: 'saldo_awal', label: 'Saldo Awal (Rp)', type: 'number' },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_SUMBER_DANA = {
  tambah: { kind: 'form', label: 'Tambah Sumber', title: 'Tambah Sumber Dana', module: 'tambahSumberDana', fields: SUMBER_DANA_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Sumber Dana', module: 'editSumberDana', fields: SUMBER_DANA_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusSumberDana', confirm: (row) => `Hapus sumber dana ${row.NAMA_SUMBER || ''}?`, payload: (row) => ({ id: row.ID }) },
  saldoAwal: {
    kind: 'form', label: 'Ubah Saldo Awal', icon: 'fas fa-coins', title: 'Ubah Saldo Awal Tahun', module: 'setSaldoAwal', submitLabel: 'Simpan Saldo',
    fields: [
      { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
      { key: 'listSaldo', label: 'Saldo per Sumber', type: 'rows', full: true, columns: [{ key: 'kode', label: 'Kode' }, { key: 'nominal', label: 'Nominal', type: 'number' }] },
    ],
    payload: (v) => ({
      tahun: Number(v.tahun) || new Date().getFullYear(),
      listSaldo: (Array.isArray(v.listSaldo) ? v.listSaldo : []).filter((x) => String(x.kode || '').trim()).map((x) => ({ kode: String(x.kode).trim(), nominal: Number(x.nominal) || 0 })),
    }),
  },
}

// ---------------- Keuangan: RAB ----------------
async function muatOpsiRAB() {
  const res = await api.moduleRead('masterBidang').catch(() => null)
  const r = res?.result
  const list = Array.isArray(r) ? r : r?.data || []
  return {
    kode_bidang: list.map((x) => {
      const kode = x.KODE || x.kode || ''
      const nama = x.URAIAN || x.nama || x.NAMA || ''
      return { value: kode + '||' + nama, label: kode + ' - ' + nama }
    }),
  }
}

const RAB_KEGIATAN_FIELDS = [
  { key: 'rab_tahun', label: 'Tahun', type: 'number' },
  { key: 'sumber_dana', label: 'Sumber Dana' },
  { key: 'kode_bidang', label: 'Bidang', type: 'select', options: [], onChange: (val) => ({ nama_bidang: String(val).split('||')[1] || '' }) },
  { key: 'nama_bidang', label: 'Nama Bidang', readonly: true },
  { key: 'nama_sub_bidang', label: 'Sub Bidang' },
  { key: 'kode_kegiatan', label: 'Kode Kegiatan' },
  { key: 'nama_kegiatan', label: 'Nama Kegiatan', required: true, full: true },
  { key: 'lokasi_kegiatan', label: 'Lokasi', full: true },
  { key: 'waktu_pelaksanaan', label: 'Waktu Pelaksanaan' },
  { key: 'pelaksana_kegiatan', label: 'Pelaksana' },
  { key: 'output_keluaran', label: 'Output / Keluaran', full: true },
  { key: 'total_pagu', label: 'Total Pagu (Rp)', type: 'number' },
  { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Disahkan', 'Revisi'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_RAB_KEGIATAN = {
  tambah: { kind: 'form', label: 'Tambah Kegiatan RAB', title: 'Tambah Kegiatan RAB', module: 'tambahRABKegiatan', fields: RAB_KEGIATAN_FIELDS, prepare: muatOpsiRAB, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Kegiatan RAB', module: 'editRABKegiatan', fields: RAB_KEGIATAN_FIELDS, prepare: muatOpsiRAB, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusRABKegiatan', confirm: (row) => `Hapus kegiatan RAB "${row.NAMA_KEGIATAN || ''}"?`, payload: (row) => ({ id: row.ID }) },
  detail: {
    kind: 'detail', label: 'Rincian', icon: 'fas fa-eye', title: 'Rincian RAB',
    reads: [
      { module: 'rabItem', label: 'Item RAB', filter: (row) => ({ id: row.ID }) },
      { module: 'rabRealisasi', label: 'Realisasi', filter: (row) => ({ id: row.ID }) },
    ],
  },
}

// ---------------- BUMDes: Utang & Piutang ----------------
const UTANG_BUMDES_FIELDS = [
  { key: 'unit_id', label: 'Unit Usaha', type: 'select', options: [] },
  { key: 'tanggal', label: 'Tanggal', type: 'date' },
  { key: 'kepada', label: 'Kepada', required: true },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
  { key: 'jatuh_tempo', label: 'Jatuh Tempo', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Lunas'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_UTANG_BUMDES = {
  tambah: { kind: 'form', label: 'Tambah Utang', title: 'Tambah Utang', module: 'tambahUtangBumdes', fields: UTANG_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Utang', module: 'editUtangBumdes', fields: UTANG_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusUtangBumdes', confirm: (row) => `Hapus utang ke ${row.KEPADA || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const PIUTANG_BUMDES_FIELDS = [
  { key: 'unit_id', label: 'Unit Usaha', type: 'select', options: [] },
  { key: 'tanggal', label: 'Tanggal', type: 'date' },
  { key: 'dari', label: 'Dari', required: true },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
  { key: 'jatuh_tempo', label: 'Jatuh Tempo', type: 'date' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Lunas'] },
  { key: 'keterangan', label: 'Keterangan', full: true },
]
const AKSI_PIUTANG_BUMDES = {
  tambah: { kind: 'form', label: 'Tambah Piutang', title: 'Tambah Piutang', module: 'tambahPiutangBumdes', fields: PIUTANG_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Piutang', module: 'editPiutangBumdes', fields: PIUTANG_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusPiutangBumdes', confirm: (row) => `Hapus piutang dari ${row.DARI || ''}?`, payload: (row) => ({ id: row.ID }) },
}

// ---------------- Perjalanan Dinas: laporan ----------------
const LAPORAN_PERJADIN_FIELDS = [
  { key: 'hasil', label: 'Hasil Kegiatan', type: 'textarea', required: true, full: true, rows: 4 },
  { key: 'masalah', label: 'Masalah', type: 'textarea', full: true, rows: 3 },
  { key: 'solusi', label: 'Solusi', type: 'textarea', full: true, rows: 3 },
  { key: 'saran', label: 'Saran', type: 'textarea', full: true, rows: 3 },
]
export const AKSI_LAPORAN_PERJADIN = {
  isi: {
    kind: 'form', label: 'Isi Laporan', icon: 'fas fa-file-signature', title: 'Laporan Perjalanan Dinas',
    module: 'simpanLaporanPerjadin',
    fields: LAPORAN_PERJADIN_FIELDS,
    payload: (v, row) => ({ data: { id_spt: row.ID, hasil: v.hasil, masalah: v.masalah, solusi: v.solusi, saran: v.saran } }),
    submitLabel: 'Simpan Laporan',
  },
}

// ---------------- BUMDes: Unit & Kas ----------------
async function muatOpsiBumdes() {
  const res = await api.moduleRead('bumdesUnit', { limit: 999 }).catch(() => null)
  const list = Array.isArray(res?.result) ? res.result : res?.result?.data || []
  return {
    unit_id: list.map((u) => ({
      value: String(u.ID),
      label: `${u.NAMA_UNIT || '-'}${u.STATUS ? ' · ' + u.STATUS : ''}`,
    })),
  }
}

const UNIT_BUMDES_FIELDS = [
  { key: 'nama_unit', label: 'Nama Unit', required: true },
  { key: 'kategori_usaha', label: 'Kategori Usaha' },
  { key: 'jenis_usaha', label: 'Jenis Usaha' },
  { key: 'tanggal_mulai', label: 'Tanggal Mulai', type: 'date', required: true },
  { key: 'modal_awal', label: 'Modal Awal (Rp)', type: 'number' },
  { key: 'pengelola', label: 'Pengelola' },
  { key: 'kontak_pengelola', label: 'Kontak Pengelola' },
  { key: 'rt', label: 'RT' },
  { key: 'status', label: 'Status', type: 'select', options: ['Aktif', 'Tidak Aktif'] },
  { key: 'lokasi', label: 'Lokasi', full: true },
  { key: 'deskripsi', label: 'Deskripsi', type: 'textarea', full: true },
]
const AKSI_UNIT_BUMDES = {
  tambah: { kind: 'form', label: 'Tambah Unit', title: 'Tambah Unit Usaha', module: 'tambahUnitBumdes', fields: UNIT_BUMDES_FIELDS, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Unit Usaha', module: 'editUnitBumdes', fields: UNIT_BUMDES_FIELDS, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusUnitBumdes', confirm: (row) => `Hapus unit ${row.NAMA_UNIT || ''}? (ditolak backend jika masih ada kas)`, payload: (row) => ({ id: row.ID }) },
}

const KAS_BUMDES_FIELDS = [
  { key: 'unit_id', label: 'Unit Usaha', type: 'select', options: [], required: true },
  { key: 'tanggal', label: 'Tanggal', type: 'date', required: true },
  { key: 'jenis', label: 'Jenis', type: 'select', options: ['Masuk', 'Keluar'], required: true },
  { key: 'kategori', label: 'Kategori' },
  { key: 'nominal', label: 'Nominal (Rp)', type: 'number', required: true },
  { key: 'metode', label: 'Metode', type: 'select', options: ['Tunai', 'Transfer', 'QRIS'] },
  { key: 'uraian', label: 'Uraian', required: true, full: true },
  { key: 'bukti_url', label: 'Link Bukti', full: true },
]
const AKSI_KAS_BUMDES = {
  tambah: { kind: 'form', label: 'Tambah Kas', title: 'Tambah Transaksi Kas', module: 'tambahKasBumdes', fields: KAS_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v) => ({ data: v }), submitLabel: 'Simpan' },
  edit: { kind: 'form', label: 'Edit', icon: 'fas fa-edit', title: 'Edit Transaksi Kas', module: 'editKasBumdes', fields: KAS_BUMDES_FIELDS, prepare: muatOpsiBumdes, payload: (v, row) => ({ id: row.ID, data: v }), submitLabel: 'Update' },
  hapus: { kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusKasBumdes', confirm: (row) => `Hapus transaksi kas ${row.URAIAN || ''}?`, payload: (row) => ({ id: row.ID }) },
}

const COLS = {
  penduduk: [
    ['NIK', 'NIK'],
    ['Nama Lengkap/Panggilan', 'Nama'],
    ['Jenis Kelamin', 'L/P'],
    ['Tanggal Lahir', 'Tgl Lahir'],
    ['Pendidikan Terakhir', 'Pendidikan'],
    ['Pekerjaan', 'Pekerjaan'],
    ['Alamat Lengkap', 'Alamat'],
  ],
  surat: [
    ['NOMOR_SURAT', 'No. Surat'],
    ['JENIS_SURAT', 'Kode'],
    ['NAMA_PENERIMA', 'Penduduk'],
    ['KEPERLUAN', 'Keperluan'],
    ['STATUS', 'Status'],
    ['WAKTU_PEMBUATAN', 'Waktu'],
  ],
  template: [
    ['kode', 'Kode'],
    ['kategori', 'Kategori'],
    ['nama', 'Nama Surat'],
    ['format_nomor', 'Format Nomor'],
    ['kode_klasifikasi', 'Klasifikasi'],
  ],
  agenda: [
    ['ID', 'ID'],
    ['JUDUL_KEGIATAN', 'Kegiatan'],
    ['TANGGAL_MULAI', 'Mulai'],
    ['TANGGAL_SELESAI', 'Selesai'],
    ['TEMPAT', 'Tempat'],
    ['KATEGORI', 'Kategori'],
    ['STATUS', 'Status'],
    ['PUBLIK', 'Publik'],
  ],
  pengaduan: [
    ['ID', 'ID'],
    ['WAKTU_PENGADUAN', 'Waktu'],
    ['NAMA_PELAPOR', 'Pelapor'],
    ['JENIS_PENGADUAN', 'Jenis'],
    ['SUBJEK', 'Subjek'],
    ['STATUS', 'Status'],
  ],
  biasa: 'auto'
}

export const MODULES = {
  // ---------------- Layanan Surat ----------------
  surat: {
    tabs: [
      { id: 'buat-surat', label: 'Buat Surat Baru', icon: 'fas fa-file-pen', kind: 'surat-builder' },
      tab('arsip-surat', 'Arsip Surat', 'fas fa-folder-open', 'surat', { selectable: true, columns: COLS.surat, actions: [{ kind: 'open', label: 'Buka PDF', icon: 'fas fa-file-pdf', url: (r) => r.LINK_FILE_PDF, show: (r) => !!r.LINK_FILE_PDF }], filters: [SEARCH, { key: 'status_mode', label: 'Status', type: 'select', options: ['', 'DRAFT', 'REVISI', 'MENUNGGU_SEKDES', 'MENUNGGU_KADES', 'SELESAI'] }] }),
      tab('draft-surat', 'Draft & Menunggu', 'fas fa-hourglass-half', 'surat', { columns: COLS.surat, fixedFilter: { status_mode: 'DRAFT' }, actions: [{ kind: 'open', label: 'Buka PDF Draft', icon: 'fas fa-file-pdf', url: (r) => r.LINK_FILE_PDF_DRAFT, show: (r) => !!r.LINK_FILE_PDF_DRAFT }, AKSI_SURAT.editDraft, AKSI_SURAT.kirim] }),
      { id: 'pembersihan-draft', label: 'Pembersihan Draft', icon: 'fas fa-broom', kind: 'pembersihan-draft' },
      tab('antri-warga', 'Antri Surat Warga', 'fas fa-calendar-check', 'antriWarga', {
        stats: { module: 'antriWarga' },
        filters: [
          { key: 'tanggal', label: 'Tanggal', type: 'select', options: ['today', 'upcoming', 'all'], default: 'today' },
          { key: 'status', label: 'Status', type: 'select', options: ['', 'Menunggu', 'Selesai', 'Batal'] },
        ],
        actions: [
          { kind: 'module', label: 'Tandai Selesai', icon: 'fas fa-check', module: 'setStatusAntri', confirm: 'Tandai antrian ini selesai?', payload: (r) => ({ id: r.ID, status: 'Selesai' }), show: (r) => String(r.STATUS || '') === 'Menunggu' },
          { kind: 'module', label: 'Batalkan', icon: 'fas fa-times', module: 'setStatusAntri', confirm: 'Batalkan antrian ini?', payload: (r) => ({ id: r.ID, status: 'Batal' }), show: (r) => String(r.STATUS || '') === 'Menunggu' },
        ],
      }),
      tab('approval', 'Approval', 'fas fa-clipboard-check', 'surat', {
        columns: COLS.surat,
        fixedFilter: { status_mode: 'MENUNGGU_SEKDES' },
        actions: [AKSI_SURAT.setujuiSekdes, AKSI_SURAT.tolakSekdes, AKSI_SURAT.setujuiKades, AKSI_SURAT.tolakKades],
      }),
    ],
  },

  // ---------------- Administrasi ----------------
  administrasi: {
    tabs: [
      tab('sukel', 'Surat Masuk/Keluar', 'fas fa-envelope', 'suratAgenda', { filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }], actions: [{ kind: 'scan-surat', label: 'Scan Surat AI', icon: 'fas fa-file-circle-plus' }, AKSI_SURAT_AGENDA.edit, AKSI_SURAT_AGENDA.hapus], create: AKSI_SURAT_AGENDA.tambah }),
      tab('tamu', 'Buku Tamu', 'fas fa-user-friends', 'bukuTamu', {
        filters: [SEARCH],
        actions: [
          { kind: 'form', label: 'Jam Keluar', icon: 'fas fa-clock', title: 'Set Jam Keluar Tamu', module: 'jamKeluarTamu', submitLabel: 'Simpan Jam',
            fields: [{ key: 'jamKeluar', label: 'Jam Keluar', type: 'time', required: true }],
            payload: (v, row) => ({ id: row.ID, jamKeluar: v.jamKeluar }) },
          AKSI_TAMU.edit, AKSI_TAMU.hapus,
        ],
        create: AKSI_TAMU.tambah,
      }),
      tab('ekspedisi', 'Agenda Ekspedisi', 'fas fa-paper-plane', 'ekspedisi', { filters: [SEARCH], actions: [AKSI_EKSPEDISI.edit, AKSI_EKSPEDISI.hapus], create: AKSI_EKSPEDISI.tambah }),
      tab('inventaris', 'Inventaris', 'fas fa-warehouse', 'inventaris', { filters: [SEARCH], actions: [AKSI_INVENTARIS.edit, AKSI_INVENTARIS.hapus], create: AKSI_INVENTARIS.tambah }),
      tab('hukum', 'Produk Hukum', 'fas fa-gavel', 'produkHukum', { filters: [SEARCH], actions: [{ kind: 'scan-hukum', label: 'Scan Dokumen AI', icon: 'fas fa-file-import' }, { kind: 'sk-generator', label: 'Generator SK AI', icon: 'fas fa-wand-magic-sparkles' }, AKSI_PRODUK_HUKUM.edit, AKSI_PRODUK_HUKUM.hapus], create: AKSI_PRODUK_HUKUM.tambah }),
      tab('pemerintahan', 'Pemerintahan', 'fas fa-landmark', 'pemerintahan', { filters: [SEARCH], actions: [AKSI_PEM_PROFIL.edit, AKSI_PEM_PROFIL.hapus], create: AKSI_PEM_PROFIL.tambah }),
      tab('bpd', 'BPD', 'fas fa-users-rectangle', 'pemerintahanBpd', { filters: [SEARCH], actions: [AKSI_BPD.edit, AKSI_BPD.hapus], create: AKSI_BPD.tambah }),
      tab('sejarah', 'Sejarah Kampung', 'fas fa-book-open', 'pemerintahanSejarah', { filters: [SEARCH], actions: [AKSI_SEJARAH.edit, AKSI_SEJARAH.hapus], create: AKSI_SEJARAH.tambah }),
      tab('lkd', 'Register LKD', 'fas fa-users-rectangle', 'registerLKD', { filters: [SEARCH], actions: [AKSI_LKD.edit, AKSI_LKD.hapus], create: AKSI_LKD.tambah }),
      tab('absensi', 'Absensi', 'fas fa-user-check', 'absensi', { filters: [SEARCH], actions: [{ kind: 'delete', label: 'Hapus', icon: 'fas fa-trash', module: 'hapusAbsensiById', confirm: (row) => `Hapus absensi ${row.NAMA_PEGAWAI || ''} tanggal ${row.TANGGAL || ''}?`, payload: (row) => ({ id: row.ID }) }] }),
      { id: 'antrian-digital', label: 'Antrian Digital', icon: 'fas fa-ticket', kind: 'antrian-petugas' },
      { id: 'absensi-harian', label: 'Input Absensi Harian', icon: 'fas fa-calendar-check', kind: 'absensi-harian' },
      tab('absensi-laporan', 'Laporan Kinerja', 'fas fa-chart-bar', 'absensiLaporan', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      tab('ppid', 'PPID Desa', 'fas fa-info-circle', 'ppidList', { fixedFilter: { kategori: 'all' }, actions: [AKSI_PPID.edit, AKSI_PPID.hapus], create: AKSI_PPID.tambah }),
      { id: 'video-tv', label: 'Video TV', icon: 'fas fa-video', kind: 'video-tv' },
      tab('pengumuman', 'Pengumuman', 'fas fa-bullhorn', 'pengumuman', { filters: [SEARCH], actions: [AKSI_PENGUMUMAN.edit, AKSI_PENGUMUMAN.hapus], create: AKSI_PENGUMUMAN.tambah }),
    ],
  },

  // ---------------- Agenda ----------------
  agenda: {
    tabs: [
      { id: 'kalender', label: 'Kalender', icon: 'fas fa-calendar-days', kind: 'agenda-kalender' },
      tab('kegiatan', 'Daftar Kegiatan', 'fas fa-list', 'agenda', {
        columns: COLS.agenda,
        filters: [SEARCH, { key: 'bulan', label: 'Bulan', type: 'number' }, { key: 'tahun', label: 'Tahun', type: 'number' }],
        actions: [{ kind: 'foto-agenda', label: 'Foto', icon: 'fas fa-images' }, AKSI_AGENDA.edit, AKSI_AGENDA.hapus],
        create: AKSI_AGENDA.tambah,
      }),
      tab('pengumuman', 'Pengumuman', 'fas fa-bullhorn', 'pengumuman', {
        filters: [SEARCH],
        actions: [AKSI_PENGUMUMAN.edit, AKSI_PENGUMUMAN.hapus],
        create: AKSI_PENGUMUMAN.tambah,
      }),
      { id: 'dokumentasi', label: 'Dokumentasi', icon: 'fas fa-images', kind: 'agenda-dokumentasi' },
      { id: 'pengingat', label: 'Pengingat', icon: 'fas fa-bell', kind: 'pengingat-agenda' },
    ],
  },

  // ---------------- Perjalanan Dinas ----------------
  perjadin: {
    tabs: [
      tab('spt', 'SPT & SPD', 'fas fa-file-signature', 'perjadinSpt', {
        filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }],
        create: AKSI_SPT.tambah,
        actions: [
          { kind: 'scan-undangan', label: 'Scan Surat Undangan AI', icon: 'fas fa-file-circle-plus' },
          { kind: 'detail', label: 'Detail SPT', icon: 'fas fa-eye', title: 'Detail SPT', reads: [{ module: 'sptById', label: 'Data SPT', mode: 'kv', filter: (row) => ({ id: row.ID }) }] },
          { kind: 'pdf', label: 'PDF SPT', icon: 'fas fa-file-pdf', module: 'pdfSptPerjadin', confirm: 'Generate PDF SPT untuk SPT ini?', payload: (row) => ({ id: row.ID }) },
          { kind: 'pdf', label: 'PDF SPD', icon: 'fas fa-file-signature', module: 'pdfSpdPerjadin', confirm: 'Generate PDF SPD untuk semua pegawai di SPT ini?', payload: (row) => ({ id: row.ID }) },
          { kind: 'unduh', label: 'ZIP Dokumen', icon: 'fas fa-file-archive', module: 'zipSptPerjadin', mime: 'application/zip', namaFile: 'SPT.zip', payload: (row) => ({ id: row.ID }) },
          { kind: 'delete', label: 'Hapus SPT', icon: 'fas fa-trash', module: 'hapusSptPerjadin', confirm: (row) => `Hapus SPT ${row.NO_SURAT || row.ID || ''}? File PDF terkait juga dihapus.`, payload: (row) => ({ id: row.ID }) },
        ],
      }),
      tab('laporan', 'Laporan Perjalanan', 'fas fa-book-open', 'perjadinSpt', { filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }], actions: [{ kind: 'draf-laporan-ai', label: 'Draf AI', icon: 'fas fa-robot' }, AKSI_LAPORAN_PERJADIN.isi] }),
      tab('pegawai', 'Data Pegawai', 'fas fa-users', 'masterPegawai', { filters: [SEARCH], actions: [AKSI_PEGAWAI.edit, AKSI_PEGAWAI.hapus], create: AKSI_PEGAWAI.tambah }),
    ],
  },

  // ---------------- Pengaduan ----------------
  pengaduan: {
    tabs: [
      tab('daftar', 'Semua Pengaduan', 'fas fa-comment-dots', 'pengaduan', {
        columns: COLS.pengaduan,
        filters: [
          SEARCH,
          { key: 'status', label: 'Status', type: 'select', options: ['', 'Baru', 'Diproses', 'Selesai', 'Ditolak'] },
          { key: 'jenis', label: 'Jenis', type: 'select', options: ['', 'Infrastruktur', 'Kependudukan', 'Sosial', 'Ekonomi', 'Lingkungan', 'Lainnya'] },
        ],
        actions: [
          buatAksiDetail('pengaduanById', 'Pengaduan'),
          {
            kind: 'form', label: 'Tandai Selesai', icon: 'fas fa-check-circle', title: 'Tandai Pengaduan Selesai',
            module: 'editPengaduan', submitLabel: 'Simpan & Selesai',
            fields: [{ key: 'respon_admin', label: 'Respon / Catatan Penyelesaian', type: 'textarea', full: true, required: true }],
            payload: (v, row) => ({ id: row.ID, data: { status: 'Selesai', respon_admin: v.respon_admin } }),
            show: (r) => !['Selesai', 'Ditolak'].includes(String(r.STATUS || '')),
          },
          {
            kind: 'form', label: 'Tolak', icon: 'fas fa-times-circle', title: 'Tolak Pengaduan',
            module: 'editPengaduan', submitLabel: 'Tolak Pengaduan',
            fields: [{ key: 'respon_admin', label: 'Alasan Penolakan', type: 'textarea', full: true, required: true }],
            payload: (v, row) => ({ id: row.ID, data: { status: 'Ditolak', respon_admin: v.respon_admin } }),
            show: (r) => !['Selesai', 'Ditolak'].includes(String(r.STATUS || '')),
          },
          AKSI_PENGADUAN.edit, AKSI_PENGADUAN.hapus,
        ],
        create: AKSI_PENGADUAN.tambah,
      }),
    ],
  },

  // ---------------- Keuangan ----------------
  keuangan: {
    tabs: [
      tab('sumber-dana', 'Sumber Dana', 'fas fa-database', 'sumberDana', { filters: [SEARCH], actions: [AKSI_SUMBER_DANA.edit, AKSI_SUMBER_DANA.saldoAwal, AKSI_SUMBER_DANA.hapus], create: AKSI_SUMBER_DANA.tambah }),
      tab('bku', 'Buku Kas Umum', 'fas fa-book', 'keuangan', {
        filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'jenis', label: 'Jenis', type: 'select', options: ['', 'PENERIMAAN', 'PENGELUARAN'] }],
        actions: [AKSI_BKU.final, AKSI_BKU.edit, AKSI_BKU.hapus],
        create: AKSI_BKU.tambah,
      }),
      tab('apbkam', 'APBKam', 'fas fa-file-invoice-dollar', 'apbKam', {
        columns: [
          ['KODE_REKENING', 'Kode'],
          ['URAIAN_KEGIATAN', 'Uraian'],
          ['ANGGARAN', 'Anggaran'],
          ['SUMBER_DANA', 'Sumber'],
          ['TAHUN', 'Tahun'],
        ],
        filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }],
        actions: [AKSI_APB.edit, AKSI_APB.hapus],
        create: AKSI_APB.tambah,
      }),
      { id: 'rak', label: 'RAK', icon: 'fas fa-calendar-alt', kind: 'rak-editor' },
      {
        id: 'cetak-nominatif', label: 'Cetak Nominatif', icon: 'fas fa-print', kind: 'static',
        create: {
          kind: 'form', label: 'Cetak Daftar Gaji', title: 'Cetak Daftar Gaji', module: 'pdfGaji', openPdf: true, submitLabel: 'Generate PDF',
          fields: [
            { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
            { key: 'bulan', label: 'Bulan', type: 'number', default: String(new Date().getMonth() + 1) },
            { key: 'jenis', label: 'Jenis', type: 'select', options: ['siltap', 'bpd', 'rt'] },
          ],
        },
        content: [['Cetak Daftar Gaji', 'Pilih tahun, bulan, dan jenis nominatif. PDF dibuat dari data nominatif yang sudah tersimpan.']],
      },
      {
        id: 'cetak-hadir', label: 'Cetak Daftar Hadir', icon: 'fas fa-clipboard-user', kind: 'static',
        create: {
          kind: 'form', label: 'Cetak Daftar Hadir', title: 'Cetak Daftar Hadir', module: 'pdfHadir', openPdf: true, submitLabel: 'Generate PDF',
          fields: [
            { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
            { key: 'bulan', label: 'Bulan', type: 'number', default: String(new Date().getMonth() + 1) },
          ],
        },
        content: [['Cetak Daftar Hadir', 'Daftar hadir perangkat untuk pembayaran siltap pada periode terpilih.']],
      },
      tab('pembantu', 'Buku Pembantu', 'fas fa-bookmark', 'keuangan', { filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'sumber', label: 'Sumber Dana', type: 'text' }] }),
      tab('laporan', 'Laporan Keuangan', 'fas fa-file-invoice', 'lapKeuBulanan', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }], aiPanels: [{ module: 'aiFinancialHealth', label: 'AI Financial Health' }, { module: 'awasNara', label: 'AwasNara · Deteksi Anomali' }, { module: 'statistikKeuangan', label: 'Statistik Keuangan' }, { module: 'serapanAnggaran', label: 'Serapan Anggaran' }] }),
      tab('lra', 'Laporan LRA', 'fas fa-scale-balanced', 'lapLRA', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      { id: 'cetak-lra', label: 'Cetak LRA PDF', icon: 'fas fa-file-pdf', kind: 'static', create: { kind: 'form', label: 'Cetak LRA', title: 'Cetak Laporan Realisasi Anggaran', module: 'pdfLRA', openPdf: true, submitLabel: 'Generate PDF', fields: [{ key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) }] }, content: [['Cetak LRA', 'PDF Laporan Realisasi Anggaran berisi pagu, realisasi, sisa, dan persentase per rekening.']] },
      tab('snapshot', 'Snapshot Saldo', 'fas fa-camera', 'snapshotList', { filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      { id: 'snapshot-bulan', label: 'Generate Snapshot Bulan', icon: 'fas fa-calendar-day', kind: 'static',
        create: { kind: 'form', label: 'Snapshot 1 Bulan', title: 'Generate Snapshot Bulan', module: 'generateSnapshotBulanW', submitLabel: 'Generate',
          fields: [{ key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) }, { key: 'bulan', label: 'Bulan', type: 'number', default: String(new Date().getMonth() + 1) }] },
        content: [['Snapshot 1 Bulan', 'Menyimpan saldo akhir bulan sebagai catatan tetap. Data BKU tidak berubah.']] },
      { id: 'snapshot-tahun', label: 'Generate Snapshot Setahun', icon: 'fas fa-calendar', kind: 'static',
        create: { kind: 'form', label: 'Snapshot 1 Tahun', title: 'Generate Snapshot Setahun', module: 'generateSnapshotTahunW', submitLabel: 'Generate 12 Bulan',
          fields: [{ key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) }] },
        content: [['Snapshot Setahun', 'Membuat snapshot untuk 12 bulan sekaligus. Bulan tanpa transaksi mewarisi saldo bulan sebelumnya.']] },
      { id: 'rekonsiliasi', label: 'Rekonsiliasi Bank', icon: 'fas fa-university', kind: 'rekonsiliasi' },
      tab('tutupbuku', 'Tutup Buku', 'fas fa-lock', 'pkStatus', {
        filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }],
        actions: [
          {
            kind: 'otp', label: 'Tutup Buku', icon: 'fas fa-lock', aksi: 'TUTUP_BUKU', finalModule: 'tutupBuku',
            confirm: (r) => `Kunci seluruh transaksi bulan ${r.namaBulan || r.bulan}?`,
            show: (r) => String(r.status || '').toUpperCase() !== 'LOCKED',
            contextId: (r, f) => `${Number(f.tahun) || new Date().getFullYear()}-${r.bulan}`,
            finalPayload: (r, otp, f) => ({ tahun: Number(f.tahun) || new Date().getFullYear(), bulan: r.bulan, catatan: 'Ditutup via SIKAP', otpToken: otp }),
          },
          {
            kind: 'otp', label: 'Buka Kunci', icon: 'fas fa-unlock', aksi: 'BUKA_KUNCI', finalModule: 'bukaKunci',
            confirm: (r) => `Buka kunci periode ${r.namaBulan || r.bulan}?`,
            show: (r) => String(r.status || '').toUpperCase() === 'LOCKED',
            contextId: (r, f) => `${Number(f.tahun) || new Date().getFullYear()}-${r.bulan}`,
            finalPayload: (r, otp, f) => ({ tahun: Number(f.tahun) || new Date().getFullYear(), bulan: r.bulan, otpToken: otp }),
          },
        ],
      }),
      tab('rab', 'RAB', 'fas fa-clipboard-list', 'rabKegiatan', { filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }], actions: [{ kind: 'rab-items', label: 'Kelola Item', icon: 'fas fa-list-check' }, AKSI_RAB_KEGIATAN.detail, AKSI_RAB_KEGIATAN.edit, AKSI_RAB_KEGIATAN.hapus], create: AKSI_RAB_KEGIATAN.tambah }),
      { id: 'nominatif', label: 'Nominatif', icon: 'fas fa-users-rectangle', kind: 'nominatif' },
      tab('spp', 'SPP & SPJ', 'fas fa-file-signature', 'spp', {
        columns: [
          ['NO_SPP', 'No SPP'],
          ['TANGGAL', 'Tanggal'],
          ['URAIAN', 'Uraian'],
          ['NOMINAL', 'Nominal'],
          ['STATUS', 'Status'],
          ['PENERIMA', 'Penerima'],
        ],
        filters: [
          SEARCH,
          { key: 'tahun', label: 'Tahun', type: 'number' },
          { key: 'status', label: 'Status', type: 'select', options: ['', 'Draft', 'Diajukan', 'Diverifikasi', 'Disetujui', 'Dicairkan', 'Ditolak'] },
        ],
        stats: { module: 'sppStats', filterKey: 'tahun' },
        actions: [
          AKSI_SPP.detail, AKSI_SPP.spj,
          { kind: 'pdf', label: 'PDF SPP', icon: 'fas fa-file-pdf', module: 'pdfSPP', confirm: 'Buat PDF SPP untuk baris ini?', payload: (r) => ({ id: r.ID }) },
          { kind: 'pdf', label: 'SPTB', icon: 'fas fa-file-invoice', module: 'pdfSPTB', confirm: 'Buat PDF SPTB?', payload: (r) => ({ id: r.ID }) },
          { kind: 'pdf', label: 'Kwitansi', icon: 'fas fa-receipt', module: 'pdfKwitansi', confirm: 'Buat PDF Kwitansi?', payload: (r) => ({ id: r.ID }) },
          { kind: 'form', label: 'BAST', icon: 'fas fa-handshake', title: 'Cetak BAST', module: 'pdfBAST', fields: PIHAK_BA_FIELDS, openPdf: true,
            payload: (v, r) => ({ id: r.ID, p1: { nama: v.p1_nama, jabatan: v.p1_jabatan, alamat: v.p1_alamat }, p2: { nama: v.p2_nama, jabatan: v.p2_jabatan, alamat: v.p2_alamat } }) },
          { kind: 'form', label: 'BAHP', icon: 'fas fa-clipboard-check', title: 'Cetak BAHP', module: 'pdfBAHP', fields: PIHAK_BA_FIELDS, openPdf: true,
            payload: (v, r) => ({ id: r.ID, p1: { nama: v.p1_nama, jabatan: v.p1_jabatan, alamat: v.p1_alamat }, p2: { nama: v.p2_nama, jabatan: v.p2_jabatan, alamat: v.p2_alamat } }) },
          { kind: 'form', label: 'SPK', icon: 'fas fa-file-signature', title: 'Cetak SPK', module: 'pdfSPK', fields: SPK_FIELDS, openPdf: true,
            payload: (v, r) => ({ id: r.ID, dataPenyedia: { nama: v.peny_nama, npwp: v.peny_npwp, alamat: v.peny_alamat, jangkaWaktu: v.peny_hari }, dataTPK: { nama: v.tpk_nama } }) },
          AKSI_SPP.ajukan, AKSI_SPP.verifikasi, AKSI_SPP.tolakVerif,
          AKSI_SPP.setujui, AKSI_SPP.tolakSetuju, AKSI_SPP.cairkan,
          AKSI_SPP.edit, AKSI_SPP.hapus,
        ],
        create: AKSI_SPP.tambah,
      }),
      { id: 'alur-lanjutan', label: 'Alur & Verifikasi', icon: 'fas fa-diagram-project', kind: 'keuangan-alur' },
    ],
  },

  // ---------------- Laporan ----------------
  laporan: {
    tabs: [
      tab('pusat', 'Pusat Analisis', 'fas fa-chart-line', 'lapHealth', { kind: 'stats' }),
      tab('demografi', 'Demografi', 'fas fa-chart-pie', 'lapDemografi', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('ekonomi', 'Ekonomi & Aset', 'fas fa-chart-bar', 'lapEkonomi', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('sektor', 'Sektor Kampung', 'fas fa-th-large', 'sektorKampung', { kind: 'stats' }),
      tab('bumdes', 'BUMDes & Aset', 'fas fa-landmark', 'bumdesDash', { kind: 'stats' }),
      tab('banksampah', 'Bank Sampah', 'fas fa-recycle', 'sampahDash', { kind: 'stats' }),
      tab('aset-desa', 'Aset Desa', 'fas fa-landmark', 'asetDesaStats', { kind: 'stats' }),
      { id: 'ekspor', label: 'Ekspor Data', icon: 'fas fa-file-export', kind: 'ekspor-data' },
      { id: 'splp', label: 'Ekspor SPLP', icon: 'fas fa-share-nodes', kind: 'ekspor-splp' },
      tab('bulanan', 'Laporan Bulanan', 'fas fa-calendar-alt', 'laporan', { kind: 'stats', aiPanels: [{ module: 'narasiBulanan', label: 'Narasi AI Laporan', pakaiFilter: true }], filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      { id: 'link-publik', label: 'Buat Link Publik', icon: 'fas fa-link', kind: 'static', create: AKSI_LINK_LAPORAN.buat, content: [['Bagikan Laporan', 'Membuat tautan laporan tanpa login dengan masa berlaku. URL otomatis disalin ke clipboard.']] },
      {
        id: 'bagikan-wa', label: 'Bagikan Laporan WA', icon: 'fab fa-whatsapp', kind: 'static',
        create: {
          kind: 'form', label: 'Kirim Laporan ke WA', title: 'Bagikan Laporan Bulanan ke WhatsApp', module: 'bagikanLaporanWA', submitLabel: 'Kirim WA',
          fields: [
            { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
            { key: 'bulan', label: 'Bulan', type: 'number', default: String(new Date().getMonth() + 1) },
            { key: 'nomorWA', label: 'Nomor WhatsApp Tujuan', required: true, placeholder: '08xxxxxxxxxx' },
            { key: 'narasiAI', label: 'Narasi (opsional)', type: 'textarea', full: true, rows: 3 },
          ],
        },
        content: [['Bagikan Laporan', 'Mengirim narasi + ringkasan angka laporan bulanan ke nomor WhatsApp tujuan melalui Fonnte. Narasi boleh dikosongkan.']],
      },
      tab('kualitas', 'Kualitas Data', 'fas fa-shield-halved', 'lapKualitas', { kind: 'stats' }),
      tab('kepatuhan', 'Kepatuhan Regulasi', 'fas fa-gavel', 'lapKepatuhan', { kind: 'stats' }),
      tab('korelasi', 'Korelasi Modul', 'fas fa-diagram-project', 'lapKorelasi', { kind: 'stats' }),
      tab('prediktif', 'Alert Prediktif', 'fas fa-triangle-exclamation', 'lapPrediktif', { kind: 'stats' }),
      tab('benchmark', 'Benchmark Kecamatan', 'fas fa-scale-balanced', 'lapBenchmark', { kind: 'stats' }),
      {
        id: 'benchmark-input', label: 'Input Benchmark', icon: 'fas fa-pen', kind: 'static',
        create: {
          kind: 'form', label: 'Input Data Kecamatan', title: 'Input Rata-rata Kecamatan', module: 'simpanBenchmark', submitLabel: 'Simpan',
          fields: [
            { key: 'stunting', label: 'Prevalensi Stunting (%)', type: 'number' },
            { key: 'kecepatan_surat', label: 'Rata-rata Penyelesaian Surat (hari)', type: 'number' },
            { key: 'realisasi', label: 'Realisasi Belanja APBKam (%)', type: 'number' },
            { key: 'rasio_umkm', label: 'Rasio UMKM per 100 Warga', type: 'number' },
          ],
        },
        content: [['Benchmark Kecamatan', 'Masukkan angka rata-rata kecamatan dari data resmi agar panel Benchmark bisa membandingkan posisi kampung.']],
      },
      tab('anomali', 'Anomali Data', 'fas fa-bug', 'lapAnomali', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('indeks', 'Indeks Kesejahteraan', 'fas fa-chart-line', 'lapIndeks', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('insight', 'Insight', 'fas fa-lightbulb', 'lapInsight', { kind: 'stats' }),
      tab('eksekutif', 'Laporan Eksekutif', 'fas fa-file-invoice', 'lapEksekutif', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      tab('inklusi', 'Inklusi', 'fas fa-venus-mars', 'lapInklusi', { kind: 'stats' }),
      tab('smart', 'Smart Analytics', 'fas fa-brain', 'lapSmart', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('seasonal', 'Pola Musiman', 'fas fa-chart-area', 'seasonalEkonomi', { kind: 'stats' }),

      tab('fraud', 'Fraud Detection', 'fas fa-user-secret', 'lapFraud', { kind: 'stats' }),
      tab('cashflow', 'Cash Flow Forecast', 'fas fa-money-bill-trend-up', 'lapCashFlow', { kind: 'stats', filters: [{ key: 'monthsBack', label: 'Bulan ke belakang', type: 'number' }] }),
      { id: 'tanya-ai', label: 'Tanya AI', icon: 'fas fa-wand-magic-sparkles', kind: 'ai-query' },
      { id: 'asisten-ai', label: 'Asisten AI', icon: 'fas fa-robot', kind: 'ai-query', aiContext: 'penduduk-chat' },
      tab('timemachine', 'Time Machine', 'fas fa-clock-rotate-left', 'lapTimeMachine', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      tab('tren', 'Tren Multi-Tahun', 'fas fa-arrow-trend-up', 'lapTren', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      { id: 'cetak-eksekutif', label: 'Cetak Eksekutif', icon: 'fas fa-file-pdf', kind: 'static', create: { kind: 'form', label: 'Generate PDF Eksekutif', title: 'Laporan Eksekutif PDF', module: 'generateEksekutifPdf', openPdf: true, submitLabel: 'Generate PDF', fields: [{ key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) }] }, content: [['Laporan Eksekutif', 'PDF ringkasan demografi, keuangan, program, dan SDGs dari data terkini.']] },
      { id: 'cetak-ringkas', label: 'Cetak Ringkas Eksekutif', icon: 'fas fa-file-pdf', kind: 'static', create: { kind: 'form', label: 'Generate PDF Ringkas', title: 'Ringkasan Eksekutif PDF', module: 'pdfRingkasEksekutif', openPdf: true, submitLabel: 'Generate PDF', fields: [] }, content: [['Ringkasan Eksekutif', 'PDF ringkas kondisi kampung untuk pimpinan.']] },
      { id: 'report-builder', label: 'Report Builder', icon: 'fas fa-table-columns', kind: 'report-builder' },
    ],
  },

  // ---------------- Peta Terpadu ----------------
  gis: {
    tabs: [
      { id: 'peta', label: 'Peta Terpadu', icon: 'fas fa-map-location-dot', kind: 'map', read: { module: 'gisPeta' }, pdf: true },
    ],
  },

  // ---------------- Kependudukan ----------------
  penduduk: {
    tabs: [
      tab('kartu-keluarga', 'Kartu Keluarga', 'fas fa-house', 'kartuKeluarga', { filters: [SEARCH], actions: [{ kind: 'anggota-kk', label: 'Kelola Anggota', icon: 'fas fa-users' }, AKSI_KK_INFO.edit] }),
      tab('buku-mutasi', 'Buku Mutasi', 'fas fa-exchange-alt', 'peristiwa', { filters: [SEARCH], create: AKSI_MUTASI.tambah }),
      tab('kia', 'KIA Terdaftar', 'fas fa-id-card', 'kiaList', { filters: [SEARCH], actions: [AKSI_KIA.edit, AKSI_KIA.hapus] }),
      tab('kia-belum', 'Anak Belum KIA', 'fas fa-user-clock', 'kiaBelum', { filters: [SEARCH], actions: [AKSI_KIA.input] }),
      { id: 'impor-penduduk', label: 'Impor Excel', icon: 'fas fa-file-import', kind: 'impor-penduduk' },
      tab('analitik', 'Kecerdasan Data', 'fas fa-brain', 'pendudukStats', { kind: 'stats' }),
      { id: 'tanya-ai', label: 'Tanya AI', icon: 'fas fa-wand-magic-sparkles', kind: 'ai-query' },
      tab('kualitas', 'Kualitas Data', 'fas fa-shield-alt', 'kualitasBadge', { kind: 'stats' }),
      tab('data-penduduk', 'Data Penduduk', 'fas fa-users', 'penduduk', {
        columns: COLS.penduduk,
        filters: [SEARCH, { key: 'rt', label: 'RT', type: 'text' }, { key: 'jenis_kelamin', label: 'Jenis Kelamin', type: 'select', options: ['', 'Laki-laki', 'Perempuan'] }],
        actions: [
          { kind: 'scan-ktp', label: 'Scan KTP', icon: 'fas fa-id-card' },
          { kind: 'detail', label: 'Prediksi 5 Tahun', icon: 'fas fa-chart-line', title: 'Prediksi Penduduk', reads: [{ module: 'prediksiPenduduk', label: 'Prediksi Penduduk', mode: 'kv' }] },
          { kind: 'doc-private', label: 'Buka KTP', icon: 'fas fa-id-card-clip', fileId: (r) => String(r.LINK_KTP || '').match(/[-\w]{25,}/)?.[0] || '', show: (r) => !!(String(r.LINK_KTP || '').match(/[-\w]{25,}/)) },
          { kind: 'doc-private', label: 'Buka KK', icon: 'fas fa-file-lines', fileId: (r) => String(r.LINK_KK || '').match(/[-\w]{25,}/)?.[0] || '', show: (r) => !!(String(r.LINK_KK || '').match(/[-\w]{25,}/)) },
          { kind: 'profil360', label: 'Profil 360', icon: 'fas fa-id-card', title: 'Buka Profil 360 Warga', show: (r) => !!String(r.NIK || '').replace(/^'/, '').trim() },
          AKSI_PENDUDUK.detail, AKSI_PENDUDUK.edit, AKSI_PENDUDUK.hapus],
        create: AKSI_PENDUDUK.tambah,
      }),
    ],
  },

  // ---------------- Bantuan Sosial ----------------
  bansos: {
    tabs: [
      tab('penerima', 'Data Penerima', 'fas fa-users', 'bansos', {
        filters: [
          SEARCH,
          { key: 'jenis_bantuan', label: 'Jenis Bantuan', type: 'select', options: ['', 'BLT Dana Desa', 'Bantuan Fakir Miskin', 'Bantuan Jompo/Lansia', 'Bantuan Sembako', 'Bantuan Tunai', 'Lainnya'] },
          { key: 'status', label: 'Status', type: 'select', options: ['', 'Tersalurkan', 'Belum Tersalurkan', 'Ditolak'] },
          { key: 'periode', label: 'Periode', type: 'text' },
        ],
        actions: [buatAksiDetail('bansosById', 'Bansos'), AKSI_BANSOS.edit, AKSI_BANSOS.hapus],
        create: AKSI_BANSOS.tambah,
      }),
      { id: 'laporan', label: 'Laporan Penyaluran', icon: 'fas fa-chart-pie', kind: 'bansos-laporan' },
      tab('usulan', 'Rekap Usulan per RT', 'fas fa-clipboard-list', 'bansosUsulan', { kind: 'stats' }),
      tab('audit-ai', 'Audit AI', 'fas fa-robot', 'bansosAudit', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
    ],
  },

  // ---------------- Posyandu ----------------
  posyandu: {
    tabs: [
      { id: 'ringkasan', label: 'Ringkasan', icon: 'fas fa-chart-pie', kind: 'posyandu-ringkasan' },
      { id: 'peta-sebaran', label: 'Peta Sebaran', icon: 'fas fa-map-marked-alt', kind: 'map', read: { module: 'posyanduPeta' }, simple: true },
      tab('dashboard-kesehatan', 'Laporan', 'fas fa-heart-pulse', 'posyanduKesehatanDash', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }], aiPanels: [{ module: 'posyanduAI', label: 'AI Insight Kesehatan', filter: { bidang: 'kesehatan' } }] }),
      tab('imunisasi', 'Imunisasi', 'fas fa-syringe', 'imunisasiScan', { kind: 'stats' }),

      tab('dash-pu', 'Laporan', 'fas fa-helmet-safety', 'posyanduPUDash', { kind: 'stats', aiPanels: [{ module: 'posyanduAI', label: 'AI Insight Pekerjaan Umum', filter: { bidang: 'pekerjaan_umum' } }] }),
      tab('dash-pendidikan', 'Laporan', 'fas fa-graduation-cap', 'posyanduPendDash', { kind: 'stats', aiPanels: [{ module: 'posyanduAI', label: 'AI Insight Pendidikan', filter: { bidang: 'pendidikan' } }] }),
      tab('dash-perumahan', 'Laporan', 'fas fa-house', 'posyanduRumahDash', { kind: 'stats', aiPanels: [{ module: 'posyanduAI', label: 'AI Insight Perumahan', filter: { bidang: 'perumahan' } }] }),
      tab('dash-sosial', 'Laporan', 'fas fa-hands-helping', 'posyanduSosialDash', { kind: 'stats', aiPanels: [{ module: 'posyanduAI', label: 'AI Insight Sosial', filter: { bidang: 'sosial' } }] }),
      tab('dash-trantibum', 'Laporan', 'fas fa-shield-halved', 'posyanduTrantDash', { kind: 'stats', aiPanels: [{ module: 'posyanduAI', label: 'AI Insight Trantibumlinmas', filter: { bidang: 'trantibumlinmas' } }] }),
      tab('balita', 'Data Balita', 'fas fa-baby', 'posyanduBalita', { filters: [SEARCH], actions: [{ kind: 'chart', label: 'Grafik Pertumbuhan', icon: 'fas fa-chart-line' }, { kind: 'sdidtk', label: 'SDIDTK', icon: 'fas fa-clipboard-check' }, AKSI_BALITA.edit, AKSI_BALITA.hapus], create: AKSI_BALITA.tambah }),
      tab('pengukuran', 'Pengukuran', 'fas fa-ruler-vertical', 'posyanduUkur', { filters: [SEARCH], actions: [AKSI_PENGUKURAN.edit, AKSI_PENGUKURAN.hapus], create: AKSI_PENGUKURAN.tambah }),
      tab('ibuhamil', 'Ibu Hamil', 'fas fa-person-pregnant', 'posyanduHamil', { filters: [SEARCH], actions: [{ kind: 'anc', label: 'ANC', icon: 'fas fa-stethoscope' }, AKSI_IBU_HAMIL.edit, AKSI_IBU_HAMIL.hapus], create: AKSI_IBU_HAMIL.tambah }),
      tab('kejadian', 'Log Kejadian', 'fas fa-exclamation-triangle', 'posyanduKejadian', { filters: [SEARCH], actions: [AKSI_KEJADIAN.edit, AKSI_KEJADIAN.hapus], create: AKSI_KEJADIAN.tambah }),
      tab('poskamling', 'Pos Kamling', 'fas fa-shield-alt', 'posyanduKamling', { filters: [SEARCH], actions: [AKSI_POSKAMLING.edit, AKSI_POSKAMLING.hapus], create: AKSI_POSKAMLING.tambah }),
      tab('linmas', 'Anggota Linmas', 'fas fa-user-shield', 'posyanduLinmas', { filters: [SEARCH] }),
      { id: 'peta-bencana', label: 'Peta Bencana', icon: 'fas fa-map-marked-alt', kind: 'map', read: { module: 'bencanaPeta' }, simple: true },
      tab('sosial', 'Data Penerima', 'fas fa-hands-helping', 'posyanduSosial', { filters: [SEARCH], actions: [AKSI_SOSIAL.edit, AKSI_SOSIAL.hapus], create: AKSI_SOSIAL.tambah }),
      tab('bantuan', 'Penyaluran Bantuan', 'fas fa-box-open', 'posyanduBantuan', { filters: [SEARCH], actions: [AKSI_BANTUAN_SOSIAL.edit, AKSI_BANTUAN_SOSIAL.hapus], create: AKSI_BANTUAN_SOSIAL.tambah }),
      tab('rumah', 'Data Rumah', 'fas fa-home', 'posyanduRumah', { filters: [SEARCH], actions: [AKSI_PERUMAHAN.edit, AKSI_PERUMAHAN.hapus], create: AKSI_PERUMAHAN.tambah }),
      tab('pu', 'Data Infrastruktur', 'fas fa-hard-hat', 'posyanduPU', { filters: [SEARCH], actions: [AKSI_PU.edit, AKSI_PU.hapus], create: AKSI_PU.tambah }),
      tab('anak', 'Data Anak', 'fas fa-child', 'posyanduAnak', { filters: [SEARCH], actions: [AKSI_PEND_ANAK.edit, AKSI_PEND_ANAK.hapus], create: AKSI_PEND_ANAK.tambah }),
      tab('kegiatan', 'Kegiatan Pendidikan', 'fas fa-book-open', 'posyanduKegiatan', { filters: [SEARCH], actions: [AKSI_PEND_KEGIATAN.edit, AKSI_PEND_KEGIATAN.hapus], create: AKSI_PEND_KEGIATAN.tambah }),
      tab('perpustakaan', 'Perpustakaan', 'fas fa-book', 'posyanduPustaka', { filters: [SEARCH], actions: [AKSI_PUSTAKA.edit, AKSI_PUSTAKA.hapus], create: AKSI_PUSTAKA.tambah }),
      tab('ape', 'APE', 'fas fa-puzzle-piece', 'posyanduAPE', { filters: [SEARCH], actions: [AKSI_APE.edit, AKSI_APE.hapus], create: AKSI_APE.tambah }),
      tab('kader', 'Kader', 'fas fa-user-nurse', 'posyanduKader', { filters: [SEARCH], actions: [AKSI_KADER.edit, AKSI_KADER.hapus], create: AKSI_KADER.tambah }),
      tab('pengurus', 'Pengurus', 'fas fa-sitemap', 'posyanduPengurus', { filters: [SEARCH], actions: [AKSI_PENGURUS.edit, AKSI_PENGURUS.hapus], create: AKSI_PENGURUS.tambah }),
      tab('tp', 'Tim Pembina (TP)', 'fas fa-people-group', 'posyanduTP', { filters: [SEARCH], actions: [AKSI_TP_POSYANDU.edit, AKSI_TP_POSYANDU.hapus], create: AKSI_TP_POSYANDU.tambah }),
      tab('profil-posyandu', 'Profil Posyandu', 'fas fa-building-user', 'posyanduProfil', { kind: 'stats' }),
      tab('checklist', 'Checklist Registrasi', 'fas fa-clipboard-check', 'posyanduChecklist', { kind: 'stats' }),
    ],
  },

  // ---------------- Ekonomi ----------------
  ekonomi: {
    tabs: [
      tab('ikhtisar', 'Ikhtisar Ekonomi', 'fas fa-chart-pie', 'ekonomiIkhtisar', { kind: 'stats', aiQuery: 'ekonomi', aiPanels: [{ module: 'ekonomiInsight', label: 'AI Morning Briefing' }, { module: 'ekonomiPriceAlert', label: 'AI Price Alert' }, { module: 'cockpitEkonomi', label: 'Cockpit Ekonomi' }, { module: 'sinergiKelompok', label: 'Analisis Sinergi Kelompok' }] }),
      { id: 'deteksi-hama', label: 'Deteksi Hama', icon: 'fas fa-bug', kind: 'deteksi-hama' },
      tab('umkm', 'UMKM', 'fas fa-store', 'umkmList', { filters: [SEARCH], actions: [buatAksiDetail('umkmById', 'UMKM'), { kind: 'detail', label: 'Skor Kesehatan AI', icon: 'fas fa-heart-pulse', title: 'AI Health Score UMKM', reads: [{ module: 'umkmHealth', label: 'Analisis Kesehatan', mode: 'kv', filter: (row) => ({ id: row.ID }) }] }, AKSI_UMKM.edit, AKSI_UMKM.hapus], create: AKSI_UMKM.tambah }),
      tab('nelayan', 'Kelompok Nelayan', 'fas fa-ship', 'nelayanList', { filters: [SEARCH], actions: [buatAksiDetail('nelayanById', 'Kelompok Nelayan'), AKSI_NELAYAN.edit, AKSI_NELAYAN.hapus], create: AKSI_NELAYAN.tambah }),
      tab('kub', 'KUB', 'fas fa-people-group', 'kubList', { filters: [SEARCH], actions: [buatAksiDetail('kubById', 'KUB'), AKSI_KUB.edit, AKSI_KUB.hapus], create: AKSI_KUB.tambah }),
      tab('poktan', 'Poktan', 'fas fa-seedling', 'poktanList', { filters: [SEARCH], actions: [buatAksiDetail('poktanById', 'Poktan'), AKSI_POKTAN.edit, AKSI_POKTAN.hapus], create: AKSI_POKTAN.tambah }),
      tab('pokdakan', 'Pokdakan', 'fas fa-fish', 'pokdakanList', { filters: [SEARCH], actions: [buatAksiDetail('pokdakanById', 'Pokdakan'), AKSI_POKDAKAN.edit, AKSI_POKDAKAN.hapus], create: AKSI_POKDAKAN.tambah }),
      tab('peternak', 'Peternak', 'fas fa-cow', 'peternakList', { filters: [SEARCH], actions: [buatAksiDetail('peternakById', 'Peternak'), AKSI_PETERNAK.edit, AKSI_PETERNAK.hapus], create: AKSI_PETERNAK.tambah }),
      tab('pokdarwis', 'Pokdarwis', 'fas fa-mountain-sun', 'pokdarwisList', { filters: [SEARCH], actions: [buatAksiDetail('pokdarwisById', 'Pokdarwis'), AKSI_POKDARWIS.edit, AKSI_POKDARWIS.hapus], create: AKSI_POKDARWIS.tambah }),

      { id: 'harga-input', label: 'Input Harga Harian', icon: 'fas fa-pen-to-square', kind: 'harga-input' },
      tab('harga-riwayat', 'Riwayat Harga', 'fas fa-clock-rotate-left', 'riwayatHarga', { actions: [{ kind: 'detail', label: 'Prediksi Harga AI', icon: 'fas fa-chart-line', title: 'Prediksi Harga AI', reads: [{ module: 'prediksiHarga', label: 'Prediksi 7 Hari', mode: 'kv', filter: (row) => ({ komoditasId: row.KOMODITAS_ID || row.ID_KOMODITAS || '', sumberId: row.SUMBER_ID || '' }) }] }], filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      tab('harga-master', 'Master Komoditas', 'fas fa-list', 'masterKomoditas', { filters: [SEARCH] }),
      tab('harga-sumber', 'Master Sumber Harga', 'fas fa-tags', 'masterSumberHarga', { filters: [SEARCH] }),
    ],
  },

  // ---------------- Aset Warga ----------------
  aset: {
    tabs: [
      tab('ringkasan', 'Ringkasan Aset', 'fas fa-chart-pie', 'asetWargaDashboard', { kind: 'stats' }),
      tab('indeks', 'Indeks Kesejahteraan', 'fas fa-chart-line', 'lapIndeks', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      { id: 'peta', label: 'Peta Aset', icon: 'fas fa-map-marked-alt', kind: 'map', read: { module: 'asetWargaPeta' }, simple: true },
      tab('rumah', 'Rumah', 'fas fa-home', 'asetRumah', { filters: [SEARCH], actions: [AKSI_ASET_RUMAH.edit, AKSI_ASET_RUMAH.qr, AKSI_ASET_RUMAH.hapus], create: AKSI_ASET_RUMAH.tambah }),
      tab('lahan', 'Lahan', 'fas fa-seedling', 'asetLahan', { filters: [SEARCH], actions: [AKSI_ASET_LAHAN.edit, AKSI_ASET_LAHAN.qr, AKSI_ASET_LAHAN.hapus], create: AKSI_ASET_LAHAN.tambah }),
      tab('tambak', 'Tambak', 'fas fa-water', 'asetTambak', { filters: [SEARCH], actions: [AKSI_ASET_TAMBAK.edit, AKSI_ASET_TAMBAK.qr, AKSI_ASET_TAMBAK.hapus], create: AKSI_ASET_TAMBAK.tambah }),
      tab('ternak', 'Ternak', 'fas fa-paw', 'asetTernak', { filters: [SEARCH], actions: [AKSI_ASET_TERNAK.edit, AKSI_ASET_TERNAK.qr, AKSI_ASET_TERNAK.hapus], create: AKSI_ASET_TERNAK.tambah }),
      tab('alat-produksi', 'Alat Produksi', 'fas fa-tools', 'asetAlatProduksi', { filters: [SEARCH], actions: [AKSI_ASET_ALAT_PRODUKSI.edit, AKSI_ASET_ALAT_PRODUKSI.qr, AKSI_ASET_ALAT_PRODUKSI.hapus], create: AKSI_ASET_ALAT_PRODUKSI.tambah }),
      tab('transportasi', 'Transportasi', 'fas fa-ship', 'asetTransportasi', { filters: [SEARCH], actions: [AKSI_ASET_TRANSPORTASI.edit, AKSI_ASET_TRANSPORTASI.qr, AKSI_ASET_TRANSPORTASI.hapus], create: AKSI_ASET_TRANSPORTASI.tambah }),
      tab('alat-tangkap', 'Alat Tangkap', 'fas fa-fish', 'asetAlatTangkap', { filters: [SEARCH], actions: [AKSI_ASET_ALAT_TANGKAP.edit, AKSI_ASET_ALAT_TANGKAP.qr, AKSI_ASET_ALAT_TANGKAP.hapus], create: AKSI_ASET_ALAT_TANGKAP.tambah }),
      tab('peminjaman', 'Peminjaman Aset', 'fas fa-hand-holding', 'asetWargaPinjam', { filters: [SEARCH], actions: [{ kind: 'trigger-pinjam', label: 'Notif Telegram', icon: 'fab fa-telegram' }], create: AKSI_PINJAM_ASET.tambah }),
    ],
  },

  // ---------------- Aset Desa ----------------
  aset_desa: {
    tabs: [
      tab('ringkasan', 'Ringkasan', 'fas fa-chart-pie', 'asetDesaStats', { kind: 'stats' }),
      tab('data', 'Data Aset', 'fas fa-building', 'aset', {
        filters: [
          SEARCH,
          { key: 'kategori', label: 'Kategori', type: 'select', options: ['', 'Tanah', 'Bangunan', 'Kendaraan', 'Peralatan', 'Lainnya'] },
          { key: 'kondisi', label: 'Kondisi', type: 'select', options: ['', 'Baik', 'Rusak Ringan', 'Rusak Berat'] },
          { key: 'status_aset', label: 'Status', type: 'select', options: ['', 'Aktif', 'Dipinjam', 'Rusak', 'Dihapuskan'] },
        ], actions: [AKSI_ASET_DESA.detail, AKSI_ASET_DESA.edit, { kind: 'qr', label: 'QR Verifikasi', icon: 'fas fa-qrcode', title: 'QR Aset Desa', url: (row) => `${window.location.origin}${window.location.pathname}#/verify-aset-desa?id=${encodeURIComponent(row.ID)}` }, AKSI_MAINTENANCE_ASET.tambah, AKSI_PEMINJAMAN_ASET.tambah, AKSI_ASET_DESA.hapus], create: AKSI_ASET_DESA.tambah }),
      { id: 'batas-wilayah', label: 'Batas Wilayah', icon: 'fas fa-draw-polygon', kind: 'peta-batas' },
      tab('mutasi', 'Log Mutasi', 'fas fa-exchange-alt', 'asetMutasi', { filters: [SEARCH], actions: [AKSI_MUTASI_ASET.hapus], create: AKSI_MUTASI_ASET.tambah }),
      tab('disposal', 'Penghapusan', 'fas fa-trash-alt', 'asetDisposal', { filters: [SEARCH], actions: [{ kind: 'preview-html', label: 'Pratinjau BA', icon: 'fas fa-file-lines', judul: 'Berita Acara Penghapusan', module: 'previewDisposal', filter: (row) => ({ id: row.ID }) }, AKSI_DISPOSAL_ASET.hapus], create: AKSI_DISPOSAL_ASET.tambah }),
      { id: 'pratinjau-semester', label: 'Pratinjau Semester', icon: 'fas fa-eye', kind: 'static',
        create: { kind: 'preview-html', label: 'Pratinjau Laporan Semester', title: 'Pratinjau Laporan Semester Aset', module: 'previewSemester', judul: 'Pratinjau Laporan Semester',
          fields: [{ key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) }, { key: 'semester', label: 'Semester', type: 'select', options: ['1', '2'] }] },
        content: [['Pratinjau Semester', 'Lihat laporan semester aset sebelum diunduh PDF.']] },
      { id: 'pratinjau-dokumen', label: 'Pratinjau Dokumen', icon: 'fas fa-eye', kind: 'static',
        create: { kind: 'preview-html', label: 'Pratinjau Dokumen', title: 'Pratinjau Dokumen Aset', module: 'previewAsetDok', judul: 'Pratinjau Dokumen Aset',
          fields: [{ key: 'jenis', label: 'Jenis Dokumen', type: 'select', options: [{ value: 'buku_inventaris', label: 'Buku Inventaris' }, { value: 'sk_penggunaan', label: 'SK Penggunaan' }] }, { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) }] },
        content: [['Pratinjau Dokumen', 'Lihat dokumen sebelum diunduh sebagai PDF.']] },
      { id: 'kir', label: 'KIR', icon: 'fas fa-file-invoice', kind: 'static',
        create: { kind: 'preview-html', label: 'Pratinjau KIR', title: 'Kartu Inventaris Ruangan', module: 'previewKir', judul: 'Pratinjau KIR',
          fields: [{ key: 'lokasi', label: 'Lokasi / Ruangan', required: true }] },
        content: [['KIR', 'Kartu Inventaris Ruangan untuk satu lokasi. Isi lokasi lalu pratinjau.']] },
      { id: 'peta', label: 'Peta Aset', icon: 'fas fa-map-marked-alt', kind: 'map', read: { module: 'asetDesaPeta' }, simple: true },
      {
        id: 'dokumen', label: 'Dokumen & Laporan', icon: 'fas fa-file-pdf', kind: 'static',
        create: {
          kind: 'form', label: 'Cetak Dokumen', title: 'Cetak Dokumen Aset', module: 'generateDokumenAset', openPdf: true, submitLabel: 'Generate PDF',
          fields: [
            { key: 'jenis', label: 'Jenis Dokumen', type: 'select', options: [{ value: 'buku_inventaris', label: 'Buku Inventaris' }, { value: 'sk_penggunaan', label: 'SK Penggunaan' }] },
            { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
          ],
        },
        content: [['Dokumen Aset Desa', 'Buku Inventaris dan SK Penggunaan dibuat dari data aset terkini. PDF akan terbuka di tab baru.']],
      },
      {
        id: 'laporan-semester', label: 'Laporan Semester', icon: 'fas fa-file-lines', kind: 'static',
        create: {
          kind: 'form', label: 'Cetak Laporan Semester', title: 'Laporan Semester Aset', module: 'generateLapSemesterAset', openPdf: true, submitLabel: 'Generate PDF',
          fields: [
            { key: 'tahun', label: 'Tahun', type: 'number', default: String(new Date().getFullYear()) },
            { key: 'semester', label: 'Semester', type: 'select', options: ['1', '2'] },
          ],
        },
        content: [['Laporan Semester Aset', 'Rekapitulasi aset per semester berdasarkan snapshot. PDF akan terbuka di tab baru.']],
      },
      tab('statistik', 'Statistik Aset', 'fas fa-chart-pie', 'asetDesaStats', { kind: 'stats' }),
    ],
  },

  // ---------------- Pembangunan ----------------
  pembangunan: {
    tabs: [
      tab('data', 'Data Pembangunan', 'fas fa-hard-hat', 'pembangunan', { filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }], actions: [AKSI_PEMBANGUNAN.edit, AKSI_PEMBANGUNAN.hapus], create: AKSI_PEMBANGUNAN.tambah, aiPanels: [{ module: 'pembangunanAI', label: 'AI Insight Proyek' }] }),
      { id: 'laporan', label: 'Laporan', icon: 'fas fa-chart-pie', kind: 'pembangunan-laporan' },
    ],
  },

  // ---------------- Program ----------------
  program: {
    tabs: [
      tab('ringkasan', 'Ringkasan', 'fas fa-chart-pie', 'programDash', { kind: 'stats' }),
      tab('program', 'Daftar Program', 'fas fa-list', 'programList', { filters: [SEARCH], actions: [AKSI_PROGRAM.detail], create: AKSI_PROGRAM.tambah }),
      tab('konvergensi', 'Konvergensi', 'fas fa-project-diagram', 'konvergensiData', { kind: 'stats' }),
      tab('kapasitas', 'Kapasitas Lembaga', 'fas fa-clipboard-check', 'kapasitasList', { kind: 'stats' }),
      { id: 'penilaian-kapasitas', label: 'Penilaian Kapasitas', icon: 'fas fa-file-circle-check', kind: 'kapasitas-form' },
    ],
  },

  // ---------------- BUMDes ----------------
  bumdes: {
    tabs: [
      { id: 'ringkasan', label: 'Ringkasan & Tren', icon: 'fas fa-chart-pie', kind: 'bumdes-laporan' },
      tab('restock-ai', 'AI Smart Restock', 'fas fa-boxes-packing', 'bumdesRestock', { kind: 'stats' }),
      tab('unit', 'Unit Usaha', 'fas fa-store', 'bumdesUnit', { filters: [SEARCH], actions: [AKSI_UNIT_BUMDES.edit, AKSI_UNIT_BUMDES.hapus], create: AKSI_UNIT_BUMDES.tambah }),
      { id: 'kasir', label: 'Kasir (POS)', icon: 'fas fa-cash-register', kind: 'pos' },
      tab('profil', 'Profil BUMDes', 'fas fa-id-card', 'bumdesProfil', { actions: [AKSI_PROFIL_BUMDES.simpan], create: AKSI_PROFIL_BUMDES.simpan }),
      { id: 'riwayat-pos', label: 'Riwayat Kasir', icon: 'fas fa-receipt', kind: 'pos-riwayat' },
      tab('katalog', 'Katalog Produk', 'fas fa-shopping-basket', 'katalog', {
        filters: [SEARCH],
        create: AKSI_KATALOG.tambah,
        actions: [
          AKSI_KATALOG_EDIT.edit,
          { kind: 'detail', label: 'Saran Harga AI', icon: 'fas fa-tags', title: 'Saran Harga AI', reads: [{ module: 'saranHargaProduk', label: 'Saran Harga', mode: 'kv', filter: (row) => ({ id: row.ID }) }] },
          { kind: 'module', label: 'Tampil/Sembunyikan', icon: 'fas fa-eye', module: 'toggleKatalog', confirm: 'Ubah status tampil produk ini?', payload: (r) => ({ id: r.ID }), show: (r) => String(r.STATUS || '') !== 'Dihapus' },
          { kind: 'module', label: 'Hapus Produk', icon: 'fas fa-trash', module: 'hapusKatalog', confirm: 'Pindahkan produk ini ke sampah?', payload: (r) => ({ id: r.ID }), show: (r) => String(r.STATUS || '') !== 'Dihapus' },
          { kind: 'module', label: 'Pulihkan', icon: 'fas fa-rotate-left', module: 'pulihkanKatalog', confirm: 'Pulihkan produk ini?', payload: (r) => ({ id: r.ID }), show: (r) => String(r.STATUS || '') === 'Dihapus' },
        ],
      }),

      tab('kas', 'Kas', 'fas fa-wallet', 'bumdesKas', { filters: [SEARCH], actions: [AKSI_KAS_BUMDES.edit, AKSI_KAS_BUMDES.hapus], create: AKSI_KAS_BUMDES.tambah }),
      tab('aset', 'Aset Tetap', 'fas fa-laptop-house', 'bumdesAset', { filters: [SEARCH], actions: [AKSI_ASET_TETAP_BUMDES.edit, AKSI_ASET_TETAP_BUMDES.hapus], create: AKSI_ASET_TETAP_BUMDES.tambah }),
      tab('utang', 'Utang', 'fas fa-hand-holding-usd', 'bumdesUtang', { filters: [SEARCH], actions: [AKSI_UTANG_BUMDES.edit, AKSI_UTANG_BUMDES.hapus], create: AKSI_UTANG_BUMDES.tambah }),
      tab('piutang', 'Piutang', 'fas fa-hand-holding', 'bumdesPiutang', { filters: [SEARCH], actions: [AKSI_PIUTANG_BUMDES.edit, AKSI_PIUTANG_BUMDES.hapus], create: AKSI_PIUTANG_BUMDES.tambah }),
      tab('sak-laba-rugi', 'Laba Rugi', 'fas fa-file-invoice-dollar', 'sakLabaRugi', { kind: 'stats', filters: [{ key: 'unitId', label: 'Unit ID', type: 'text' }, { key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      tab('sak-neraca', 'Neraca', 'fas fa-scale-balanced', 'sakNeraca', { kind: 'stats', filters: [{ key: 'unitId', label: 'Unit ID', type: 'text' }, { key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      tab('sak-ekuitas', 'Perubahan Ekuitas', 'fas fa-chart-line', 'sakEkuitas', { kind: 'stats', filters: [{ key: 'unitId', label: 'Unit ID', type: 'text' }, { key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      tab('sak-arus-kas', 'Arus Kas', 'fas fa-water', 'sakArusKas', { kind: 'stats', filters: [{ key: 'unitId', label: 'Unit ID', type: 'text' }, { key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
    ],
  },

  // ---------------- Lumbung Pangan ----------------
  lumbung: {
    tabs: [
      tab('ringkasan', 'Ringkasan', 'fas fa-chart-pie', 'lumbungDash', { kind: 'stats' }),
      tab('komoditas', 'Komoditas', 'fas fa-wheat-awn', 'lumbungKomoditas', { filters: [SEARCH], actions: [AKSI_KOMODITAS_LUMBUNG.edit, { kind: 'module', label: 'Nonaktifkan', icon: 'fas fa-ban', module: 'editKomoditasLumbung', confirm: (row) => 'Nonaktifkan komoditas ' + (row.NAMA || '') + '? Riwayat transaksi tetap aman.', payload: (row) => ({ id: row.ID, data: { status: 'Nonaktif' } }), show: (row) => String(row.STATUS || '').toLowerCase() !== 'nonaktif' }, AKSI_KOMODITAS_LUMBUNG.hapus], create: AKSI_KOMODITAS_LUMBUNG.tambah }),
      tab('laporan', 'Laporan Bulanan', 'fas fa-file-alt', 'lumbungLaporan', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
      tab('transaksi', 'Transaksi', 'fas fa-exchange-alt', 'lumbungTransaksi', { filters: [SEARCH, { key: 'tahun', label: 'Tahun', type: 'number' }], actions: [AKSI_TRANSAKSI_LUMBUNG.edit, AKSI_TRANSAKSI_LUMBUNG.hapus], create: AKSI_TRANSAKSI_LUMBUNG.tambah }),
    ],
  },

  // ---------------- Bank Sampah ----------------
  banksampah: {
    tabs: [
      tab('ringkasan', 'Ringkasan', 'fas fa-chart-pie', 'sampahDash', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      tab('nasabah', 'Nasabah', 'fas fa-users', 'sampahNasabah', { filters: [SEARCH], actions: [{ kind: 'buku-tabungan', label: 'Buku Tabungan', icon: 'fas fa-book' }, { kind: 'kartu-nasabah', label: 'Kartu Nasabah', icon: 'fas fa-id-card' }, AKSI_NASABAH.edit, AKSI_NASABAH.hapus], create: AKSI_NASABAH.tambah }),
      tab('setoran', 'Setoran', 'fas fa-recycle', 'sampahSetoran', { filters: [SEARCH], actions: [AKSI_SETORAN.edit, AKSI_SETORAN.hapus], create: AKSI_SETORAN.tambah }),
      tab('penarikan', 'Penarikan', 'fas fa-hand-holding-usd', 'sampahPenarikan', { filters: [SEARCH], actions: [AKSI_PENARIKAN.edit, AKSI_PENARIKAN.hapus], create: AKSI_PENARIKAN.tambah }),
      tab('kas', 'Kas Bank Sampah', 'fas fa-wallet', 'sampahKas', { filters: [SEARCH], actions: [AKSI_KAS_SAMPAH.edit, AKSI_KAS_SAMPAH.hapus], create: AKSI_KAS_SAMPAH.tambah }),
      tab('penjualan', 'Penjualan', 'fas fa-truck', 'sampahJual', { filters: [SEARCH], actions: [AKSI_JUAL_SAMPAH.edit, AKSI_JUAL_SAMPAH.hapus], create: AKSI_JUAL_SAMPAH.tambah }),
      tab('penjemputan', 'Penjemputan', 'fas fa-motorcycle', 'sampahJemput', { filters: [SEARCH], actions: [AKSI_JEMPUT_SAMPAH.proses, AKSI_JEMPUT_SAMPAH.selesai, AKSI_JEMPUT_SAMPAH.edit, AKSI_JEMPUT_SAMPAH.hapus], create: AKSI_JEMPUT_SAMPAH.tambah }),
      tab('stok', 'Stok Sampah', 'fas fa-cubes', 'stokSampah', { kind: 'stats' }),
      tab('jenis', 'Jenis Sampah', 'fas fa-tags', 'sampahJenis', { filters: [SEARCH], actions: [AKSI_JENIS_SAMPAH.edit, AKSI_JENIS_SAMPAH.hapus], create: AKSI_JENIS_SAMPAH.tambah }),
      tab('laporan', 'Laporan Bulanan', 'fas fa-file-alt', 'sampahLaporan', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }, { key: 'bulan', label: 'Bulan', type: 'number' }] }),
    ],
  },

  // ---------------- Potensi & Kebudayaan ----------------
  potensi: {
    tabs: [
      tab('ringkasan', 'Ringkasan', 'fas fa-chart-pie', 'potensiDash', { kind: 'stats' }),
      tab('sda', 'Potensi SDA', 'fas fa-mountain-sun', 'potensiSda', { filters: [SEARCH], actions: [AKSI_POTENSI_SDA.edit, AKSI_POTENSI_SDA.hapus], create: AKSI_POTENSI_SDA.tambah }),
      tab('sdm', 'Potensi SDM', 'fas fa-users', 'potensiSdm', { filters: [SEARCH], actions: [AKSI_POTENSI_SDM.edit, AKSI_POTENSI_SDM.hapus], create: AKSI_POTENSI_SDM.tambah }),
      tab('prasarana', 'Prasarana', 'fas fa-road', 'potensiPrasarana', { filters: [SEARCH], actions: [AKSI_POTENSI_PRASARANA.edit, AKSI_POTENSI_PRASARANA.hapus], create: AKSI_POTENSI_PRASARANA.tambah }),
      tab('kelembagaan', 'Kelembagaan', 'fas fa-people-roof', 'potensiKelembagaan', { filters: [SEARCH], actions: [AKSI_POTENSI_KELEMBAGAAN.edit, AKSI_POTENSI_KELEMBAGAAN.hapus], create: AKSI_POTENSI_KELEMBAGAAN.tambah }),
      tab('sosbud', 'Sosial Budaya', 'fas fa-masks-theater', 'sosbud', { filters: [SEARCH], actions: [AKSI_SOSBUD.edit, AKSI_SOSBUD.hapus], create: AKSI_SOSBUD.tambah }),
    ],
  },

  // ---------------- SDGs ----------------
  sdgs: {
    tabs: [
      tab('ringkasan', 'Ringkasan', 'fas fa-chart-pie', 'sdgsRingkas', { kind: 'stats', aiPanels: [{ module: 'sdgsAdvisor', label: 'AI Policy Advisor' }] }),

      tab('goal1', 'Goal 1 · Tanpa Kemiskinan', 'fas fa-hand-holding-heart', 'sdgsGoal1', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal2', 'Goal 2 · Tanpa Kelaparan', 'fas fa-utensils', 'sdgsGoal2', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal3', 'Goal 3 · Kehidupan Sehat', 'fas fa-heart-pulse', 'sdgsGoal3', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal4', 'Goal 4 · Pendidikan Berkualitas', 'fas fa-graduation-cap', 'sdgsGoal4', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal5', 'Goal 5 · Kesetaraan Gender', 'fas fa-venus', 'sdgsGoal5', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal6', 'Goal 6 · Air Bersih & Sanitasi', 'fas fa-droplet', 'sdgsGoal6', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal7', 'Goal 7 · Energi Bersih', 'fas fa-bolt', 'sdgsGoal7', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal8', 'Goal 8 · Pekerjaan Layak & Ekonomi', 'fas fa-chart-line', 'sdgsGoal8', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal9', 'Goal 9 · Industri & Infrastruktur', 'fas fa-road', 'sdgsGoal9', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal10', 'Goal 10 · Mengurangi Kesenjangan', 'fas fa-balance-scale', 'sdgsGoal10', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal11', 'Goal 11 · Permukiman Layak', 'fas fa-house', 'sdgsGoal11', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal12', 'Goal 12 · Konsumsi Bertanggung Jawab', 'fas fa-leaf', 'sdgsGoal12', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal13', 'Goal 13 · Penanganan Iklim', 'fas fa-cloud-sun', 'sdgsGoal13', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal14', 'Goal 14 · Ekosistem Laut', 'fas fa-water', 'sdgsGoal14', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal15', 'Goal 15 · Ekosistem Darat', 'fas fa-tree', 'sdgsGoal15', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal16', 'Goal 16 · Perdamaian & Kelembagaan', 'fas fa-dove', 'sdgsGoal16', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
      tab('goal17', 'Goal 17 · Kemitraan', 'fas fa-handshake', 'sdgsGoal17', { kind: 'stats', filters: [{ key: 'rt', label: 'RT', type: 'text' }] }),
    ],
  },

  // ---------------- Indeks Desa ----------------
  indeksdesa: {
    tabs: [
      tab('snapshot', 'Snapshot Indeks', 'fas fa-chart-line', 'indeksDesaSnapshot', { kind: 'stats', filters: [{ key: 'tahun', label: 'Tahun', type: 'number' }] }),
      { id: 'detail', label: 'Detail Dimensi', icon: 'fas fa-sitemap', kind: 'table', read: { module: 'indeksReferensi' } },
      {
        id: 'referensi', label: 'Referensi & Tautan', icon: 'fas fa-book', kind: 'static',
        content: [
          ['Regulasi', 'Permendesa PDTT No. 9 Tahun 2024 tentang Indeks Desa. Hasil pengukuran menentukan status: Sangat Tertinggal, Tertinggal, Berkembang, Maju, atau Mandiri.'],
          ['Portal Rujukan', 'id.kemendesa.go.id (Indeks Desa), JDIH Kemendesa, dan Satu Data Kabupaten Berau. Buka tautannya dari portal resmi masing-masing.'],
          ['Bobot 6 Dimensi', 'Layanan Dasar 26,77 · Sosial 13,39 · Ekonomi 25,20 · Lingkungan 14,17 · Aksesibilitas 7,87 · Tata Kelola 12,60 (total 100).'],
          ['Ambang Klasifikasi', 'Sangat Tertinggal ≤ 49,48 · Tertinggal ≤ 57,38 · Berkembang ≤ 69,34 · Maju ≤ 79,62 · Mandiri > 79,62.'],
        ],
      },
      tab('ai-advisor', 'AI Policy Advisor', 'fas fa-robot', 'indeksAdvisor', { kind: 'stats' }),
      { id: 'input', label: 'Input Skor', icon: 'fas fa-pen', kind: 'static', create: AKSI_INDEKS_INPUT, content: [['Input Skor Indeks Desa', 'Masukkan 6 skor dimensi (0–100) untuk tahun dan periode tertentu. Nilai berbobot, status klasifikasi, dan snapshot dihitung backend saat disimpan.']] },
    ],
  },

  // ---------------- Kelola User ----------------
  user: {
    tabs: [
      tab('daftar', 'Daftar User', 'fas fa-user-cog', 'users', {
        columns: [['USERNAME', 'Username'], ['NAMA_LENGKAP', 'Nama'], ['ROLE', 'Role'], ['STATUS', 'Status'], ['LAST_LOGIN', 'Terakhir Login']],
        actions: [
          AKSI_USER.edit,
          {
            kind: 'form', label: 'Ubah Username', icon: 'fas fa-at', title: 'Ubah Username',
            module: 'ubahUsernameUser', submitLabel: 'Simpan Username',
            fields: [{ key: 'usernameBaru', label: 'Username Baru (huruf kecil/angka/garis bawah)', required: true }],
            payload: (v, row) => ({ id: row.ID, usernameBaru: String(v.usernameBaru || '').toLowerCase().trim() }),
          },
          {
            kind: 'form', label: 'Test OTP', icon: 'fas fa-paper-plane', title: 'Test Kirim OTP Telegram',
            module: 'tesOtpUser', submitLabel: 'Kirim OTP',
            fields: [{ key: 'chatId', label: 'Chat ID Telegram', required: true }],
            fromRow: (row, f) => (f.key === 'chatId' ? String(row.TELEGRAM_CHAT_ID || '') : row[f.key.toUpperCase()] ?? ''),
            payload: (v) => ({ chatId: String(v.chatId || '').trim() }),
          },
          AKSI_USER.hapus,
        ],
        create: AKSI_USER.tambah,
      }),
      tab('log', 'Log Aktivitas', 'fas fa-history', 'userLog', { filters: [{ key: 'limit', label: 'Jumlah', type: 'number' }] }),
    ],
  },

  // ---------------- Audit Trail ----------------
  audit: {
    tabs: [
      tab('log', 'Audit Trail', 'fas fa-clipboard-list', 'auditTrail', {
        filters: [
          SEARCH,
          { key: 'user', label: 'User', type: 'text' },
          { key: 'modul', label: 'Modul', type: 'text' },
          { key: 'aksi', label: 'Aksi', type: 'text' },
        ],
      }),
    ],
  },

  // ---------------- Pengaturan ----------------
  pengaturan: {
    tabs: [
      { id: 'setelan', label: 'Setelan Aplikasi', icon: 'fas fa-gear', kind: 'settings', read: { module: 'settings' } },
      { id: 'backup', label: 'Backup & Restore', icon: 'fas fa-database', kind: 'backup-panel' },
      { id: 'integrasi', label: 'Uji Integrasi', icon: 'fas fa-satellite-dish', kind: 'integrasi-panel' },
      { id: 'status-sistem', label: 'Status Sistem', icon: 'fas fa-heart-pulse', kind: 'status-sistem' },
      { id: 'pemeliharaan', label: 'Pemeliharaan & File', icon: 'fas fa-broom', kind: 'pemeliharaan-panel' },
      { id: 'laporan-otomatis', label: 'Laporan Otomatis', icon: 'fas fa-file-pdf', kind: 'laporan-otomatis-panel' },
    ],
  },

  // ---------------- Panduan ----------------
  panduan: {
    tabs: [
      {
        id: 'panduan',
        label: 'Panduan',
        icon: 'fas fa-book-open',
        kind: 'static',
        content: PANDUAN_SECTIONS.map((x) => [x.judul, x.isi.join('\n\n')]),
      },
    ],
  },

  // ---------------- Link Publik ----------------
  pusatpublik: {
    tabs: [
      { id: 'publik', label: 'Link Publik', icon: 'fas fa-share-nodes', kind: 'pusat-publik' },
    ],
  },
}

// ============================================================
// Hierarki grup → sub-tab, meniru struktur menu aplikasi GAS.
// Tab yang tidak tercantum otomatis masuk grup "Lainnya".
// ============================================================
export const TAB_GROUPS = {
  surat: [
    ['Buat Surat', ['buat-surat']],
    ['Arsip Surat', ['arsip-surat']],
    ['Draft & Menunggu', ['draft-surat', 'pembersihan-draft']],
    ['Approval', ['approval']],
    ['Antri Warga', ['antri-warga']],
  ],
  penduduk: [
    ['Data Penduduk', ['data-penduduk', 'impor-penduduk']],
    ['Kartu Keluarga', ['kartu-keluarga']],
    ['Buku Mutasi', ['buku-mutasi']],
    ['KIA', ['kia', 'kia-belum']],
    ['Kecerdasan Data', ['analitik', 'kualitas', 'tanya-ai', 'asisten-ai']],
  ],
  administrasi: [
    ['Surat Masuk/Keluar', ['sukel']],
    ['Buku Tamu', ['tamu']],
    ['Agenda Ekspedisi', ['ekspedisi']],
    ['Inventaris', ['inventaris']],
    ['Produk Hukum', ['hukum']],
    ['Pemerintahan', ['pemerintahan', 'bpd', 'sejarah']],
    ['Register LKD', ['lkd']],
    ['Absensi', ['absensi', 'absensi-harian', 'absensi-laporan']],
    ['Antrian', ['antrian-digital']],
  ['PPID Desa', ['ppid']],
  ['Media & TV', ['video-tv']],
    ['Pengumuman', ['pengumuman']],
  ],
  keuangan: [
    ['Ringkasan', ['laporan']],
    ['Perencanaan', ['sumber-dana', 'apbkam', 'rak', 'rab']],
    ['Pelaksanaan', ['spp', 'nominatif', 'cetak-nominatif', 'cetak-hadir']],
    ['Penatausahaan', ['bku', 'pembantu', 'rekonsiliasi']],
    ['Pelaporan', ['lra', 'cetak-lra', 'snapshot', 'snapshot-bulan', 'snapshot-tahun']],
    ['Pertanggungjawaban', ['tutupbuku', 'alur-lanjutan']],
  ],
  laporan: [
    ['Pusat Analisis', ['pusat', 'eksekutif', 'cetak-eksekutif', 'cetak-ringkas', 'inklusi', 'indeks', 'anomali', 'insight', 'smart']],
    ['Analitik Lanjutan', ['kualitas', 'kepatuhan', 'korelasi', 'prediktif', 'benchmark', 'benchmark-input', 'timemachine', 'tren', 'fraud', 'cashflow', 'seasonal', 'tanya-ai', 'asisten-ai']],
    ['Demografi', ['demografi']],
    ['Ekonomi & Aset', ['ekonomi']],
    ['Sektor Kampung', ['sektor']],
    ['BUMDes & Aset Desa', ['bumdes', 'aset-desa']],
    ['Bank Sampah', ['banksampah']],
    ['Laporan Bulanan', ['bulanan', 'link-publik', 'bagikan-wa']],
    ['Ekspor Data', ['ekspor']],
    ['Ekspor SPLP', ['splp']],
    ['Report Builder', ['report-builder']],
  ],
  posyandu: [
    ['Ringkasan', ['ringkasan']],
    ['Peta Sebaran', ['peta-sebaran']],
    ['Kesehatan', ['balita', 'pengukuran', 'ibuhamil', 'imunisasi', 'dashboard-kesehatan']],
    ['Pendidikan', ['anak', 'kegiatan', 'perpustakaan', 'ape', 'dash-pendidikan']],
    ['Pekerjaan Umum', ['pu', 'dash-pu']],
    ['Perumahan', ['rumah', 'dash-perumahan']],
    ['Trantibumlinmas', ['kejadian', 'poskamling', 'linmas', 'peta-bencana', 'dash-trantibum']],
    ['Sosial', ['sosial', 'bantuan', 'dash-sosial']],
    ['Kelembagaan', ['profil-posyandu', 'kader', 'pengurus', 'tp', 'checklist']],
  ],
  ekonomi: [
    ['Ikhtisar Ekonomi', ['ikhtisar', 'ai-insight', 'price-alert', 'ai-advisor', 'deteksi-hama']],
    ['Pelaku Ekonomi', ['umkm', 'nelayan', 'kub', 'poktan', 'pokdakan', 'peternak', 'pokdarwis']],
    ['Harga & Pasar', ['harga-input', 'harga-riwayat', 'harga-master', 'harga-sumber']],
  ],
  bumdes: [
    ['Profil', ['profil']],
    ['Unit Usaha', ['unit']],
    ['Perdagangan', ['kasir', 'riwayat-pos', 'katalog']],
    ['Keuangan', ['kas', 'utang', 'piutang', 'aset']],
    ['Laporan', ['ringkasan', 'restock-ai', 'sak-laba-rugi', 'sak-neraca', 'sak-ekuitas', 'sak-arus-kas']],
  ],
  aset: [
    ['Ringkasan', ['ringkasan']],
    ['Peta Aset', ['peta']],
    ['Indeks Kesejahteraan', ['indeks']],
    ['Data Aset', ['rumah', 'lahan', 'tambak', 'ternak', 'alat-produksi', 'transportasi', 'alat-tangkap']],
    ['Peminjaman', ['peminjaman']],
  ],
  aset_desa: [
    ['Ringkasan', ['ringkasan']],
    ['Data Aset', ['data']],
    ['Peta Aset', ['peta', 'batas-wilayah']],
    ['Log Mutasi', ['mutasi']],
    ['Penghapusan', ['disposal']],
    ['Dokumen & Laporan', ['dokumen', 'pratinjau-dokumen', 'kir', 'laporan-semester', 'pratinjau-semester', 'statistik']],
  ],
  lumbung: [
    ['Ringkasan', ['ringkasan']],
    ['Transaksi', ['transaksi']],
    ['Laporan', ['laporan']],
    ['Master Komoditas', ['komoditas']],
  ],
  potensi: [
    ['Ringkasan', ['ringkasan']],
    ['Potensi', ['sda', 'sdm', 'prasarana', 'kelembagaan']],
    ['Sosial Budaya', ['sosbud']],
  ],
  sdgs: [
    ['Ringkasan', ['ringkasan', 'ai-advisor']],
    ['Goal 1–17', ['goal1', 'goal2', 'goal3', 'goal4', 'goal5', 'goal6', 'goal7', 'goal8', 'goal9', 'goal10', 'goal11', 'goal12', 'goal13', 'goal14', 'goal15', 'goal16', 'goal17']],
  ],
  indeksdesa: [
    ['Ringkasan', ['snapshot']],
    ['Detail Dimensi', ['detail']],
    ['Input Skor', ['input']],
    ['Referensi & Tautan', ['referensi']],
    ['AI Policy Advisor', ['ai-advisor']],
  ],
  user: [
    ['Daftar User', ['daftar']],
    ['Log Aktivitas', ['log']],
  ],
}
