// Definisi modul untuk frontend. Backend dibaca lewat action=module.read
// dengan whitelist fungsi baca di ApiHttp.gs.

export const MODULE_GROUPS = [
  { label: 'Utama', items: ['dashboard'] },
  { label: 'Data Desa', items: ['penduduk', 'surat', 'suratTpl', 'bansos', 'agenda', 'pengaduan'] },
  { label: 'Keuangan & Aset', items: ['keuangan', 'aset', 'katalog'] },
  { label: 'Laporan', items: ['laporan'] },
]

export const MODULES = {
  dashboard: {
    label: 'Dashboard',
    icon: '🏠',
    desc: 'Ringkasan kondisi desa',
  },
  penduduk: {
    label: 'Penduduk',
    icon: '👥',
    desc: 'Data warga dan kartu keluarga',
    pick: (r) => r?.table,
    columns: [
      ['NIK', 'NIK'],
      ['Nama Lengkap/Panggilan', 'Nama'],
      ['Jenis Kelamin', 'L/P'],
      ['Tanggal Lahir', 'Tgl Lahir'],
      ['Pendidikan Terakhir', 'Pendidikan'],
      ['Pekerjaan', 'Pekerjaan'],
      ['Alamat Lengkap', 'Alamat'],
    ],
    filters: [
      { key: 'rt', label: 'RT', options: ['all', '001', '002', '003'] },
      { key: 'jenis_kelamin', label: 'Jenis Kelamin', options: ['all', 'Laki-laki', 'Perempuan'] },
    ],
  },
  surat: {
    label: 'Arsip Surat',
    icon: '📄',
    desc: 'Surat yang sudah dicetak/diarsipkan',
    columns: [
      ['NO_SURAT', 'No. Surat'],
      ['KODE_SURAT', 'Kode'],
      ['NAMA_SURAT', 'Jenis Surat'],
      ['NAMA_PENDUDUK', 'Penduduk'],
      ['TANGGAL_SURAT', 'Tanggal'],
      ['STATUS', 'Status'],
    ],
    filters: [{ key: 'status', label: 'Status', options: ['all', 'Selesai', 'Draft', 'Diproses'] }],
  },
  suratTpl: {
    label: 'Template Surat',
    icon: '🧾',
    desc: 'Daftar jenis surat yang tersedia',
    pick: (r) => (Array.isArray(r) ? { data: r, total: r.length, page: 1, totalPages: 1 } : r),
    columns: [
      ['kode', 'Kode'],
      ['kategori', 'Kategori'],
      ['nama', 'Nama Surat'],
      ['format_nomor', 'Format Nomor'],
      ['kode_klasifikasi', 'Klasifikasi'],
    ],
  },
  bansos: {
    label: 'Bansos',
    icon: '🤝',
    desc: 'Data penerima bantuan sosial',
    columns: [
      ['ID', 'ID'],
      ['NIK_PENERIMA', 'NIK'],
      ['NAMA_PENERIMA', 'Nama Penerima'],
      ['JENIS_BANTUAN', 'Jenis'],
      ['PERIODE', 'Periode'],
      ['NOMINAL', 'Nominal'],
      ['STATUS', 'Status'],
    ],
    filters: [{ key: 'status', label: 'Status', options: ['all', 'Aktif', 'Selesai', 'Diajukan'] }],
  },
  agenda: {
    label: 'Agenda',
    icon: '📅',
    desc: 'Agenda dan kegiatan desa',
    columns: [
      ['ID', 'ID'],
      ['JUDUL', 'Judul'],
      ['TANGGAL', 'Tanggal'],
      ['JAM', 'Jam'],
      ['TEMPAT', 'Tempat'],
      ['STATUS', 'Status'],
    ],
    filters: [{ key: 'status', label: 'Status', options: ['all', 'Terjadwal', 'Selesai'] }],
  },
  pengaduan: {
    label: 'Pengaduan',
    icon: '📢',
    desc: 'Laporan dan pengaduan warga',
    columns: [
      ['ID', 'ID'],
      ['WAKTU_PENGADUAN', 'Waktu'],
      ['NAMA_PELAPOR', 'Pelapor'],
      ['JENIS_PENGADUAN', 'Jenis'],
      ['SUBJEK', 'Subjek'],
      ['STATUS', 'Status'],
    ],
    filters: [{ key: 'status', label: 'Status', options: ['all', 'Baru', 'Diproses', 'Selesai'] }],
  },
  keuangan: {
    label: 'Buku Kas',
    icon: '💰',
    desc: 'Pemasukan dan pengeluaran desa',
    pick: (r) => r,
    columns: [
      ['TANGGAL', 'Tanggal'],
      ['NO_BUKTI', 'No. Bukti'],
      ['URAIAN', 'Uraian'],
      ['JENIS', 'Jenis'],
      ['KATEGORI', 'Kategori'],
      ['JUMLAH', 'Jumlah'],
      ['_SALDO', 'Saldo'],
    ],
    filters: [
      { key: 'tahun', label: 'Tahun', options: ['all', '2026', '2025', '2024'] },
      { key: 'jenis', label: 'Jenis', options: ['all', 'PENERIMAAN', 'PENGELUARAN'] },
    ],
  },
  aset: {
    label: 'Aset Desa',
    icon: '🏛️',
    desc: 'Inventaris dan aset desa',
    columns: [
      ['ID', 'ID'],
      ['NAMA_ASET', 'Nama Aset'],
      ['KODE_ASET', 'Kode'],
      ['KATEGORI', 'Kategori'],
      ['LOKASI', 'Lokasi'],
      ['STATUS', 'Status'],
    ],
    filters: [{ key: 'status', label: 'Status', options: ['all', 'Baik', 'Rusak'] }],
  },
  katalog: {
    label: 'Katalog',
    icon: '🛍️',
    desc: 'Produk warga & BUMDes',
    pick: (r) => r,
    columns: [
      ['ID', 'ID'],
      ['NAMA_PRODUK', 'Produk'],
      ['KATEGORI', 'Kategori'],
      ['HARGA', 'Harga'],
      ['STOK', 'Stok'],
      ['NAMA_PEMILIK', 'Pemilik'],
      ['STATUS', 'Status'],
    ],
    filters: [{ key: 'status', label: 'Status', options: ['all', 'Aktif', 'Nonaktif'] }],
  },
  laporan: {
    label: 'Laporan Bulanan',
    icon: '📊',
    desc: 'Rekapitulasi per bulan',
    special: 'laporan',
  },
}

export function moduleList() {
  return MODULE_GROUPS.flatMap((g) => g.items.map((key) => ({ key, ...MODULES[key], group: g.label })))
}
