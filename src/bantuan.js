// Bantuan kontekstual per halaman — diadaptasi dari HELP_DATA aplikasi asli GAS
// ke struktur menu & workflow aplikasi Vercel yang sebenarnya.

export const BANTUAN_DATA = {
  dashboard: {
    judul: 'Dashboard',
    icon: 'fas fa-chart-pie',
    bagian: [
      ['Apa yang ditampilkan?', [
        'Ringkasan data kampung dan "Hari ini di kampung" (antrean kerja sesuai jabatan Anda).',
        'Aksi Cepat berisi tombol pintas ke modul yang paling sering dipakai.',
        'Aktivitas Terakhir menampilkan 1 baris catatan aktivitas terbaru.',
      ]],
      ['Tips', [
        'Klik chip notifikasi atau tombol Aksi Cepat untuk langsung membuka modul terkait.',
        'Kalau data diedit langsung di spreadsheet lalu tidak muncul, klik ikon Sinkronkan (awan) di kanan atas.',
      ]],
    ],
  },

  surat: {
    judul: 'Layanan Surat',
    icon: 'fas fa-file-pen',
    bagian: [
      ['Grup & Sub-tab', [
        'Buat Surat Baru — pilih salah satu dari 55 jenis surat, atau ketik perintah ke AI lalu konfirmasi jenis & warga.',
        'Arsip Surat — hanya surat final (sudah ditandatangani).',
        'Draft & Menunggu — draft, revisi, dan surat yang belum final; PDF-nya ber-watermark "DRAFT — BELUM SAH".',
        'Approval — persetujuan berjenjang Operator → Sekdes → Kades bila workflow aktif.',
        'Antri Surat Warga — permintaan surat yang masuk dari portal warga.',
      ]],
      ['Tips', [
        'Tombol "Atur Counter Surat" di samping judul kategori membuka modal penomoran 55 jenis surat per tahun.',
        'Di Undangan Massal, Dasar Pelaksanaan bisa diketik manual atau dipindai dari foto/PDF.',
        'Setelah surat Selesai, notifikasi otomatis dikirim ke petugas (Telegram) dan warga (WhatsApp bila aktif).',
      ]],
    ],
  },

  administrasi: {
    judul: 'Administrasi',
    icon: 'fas fa-folder-tree',
    bagian: [
      ['Sub-tab utama', [
        'Surat Masuk/Keluar — buku agenda surat, bisa pindai surat dengan AI.',
        'Buku Tamu — kunjungan kantor.',
        'Agenda Ekspedisi — pengiriman surat ke instansi lain.',
        'Inventaris — aset perlengkapan kantor.',
        'Produk Hukum — Perkam, Perkakam, SK, dengan Generator SK AI.',
        'Pemerintahan — perangkat kampung, BPD, sejarah.',
        'Register LKD — legalitas lembaga kemasyarakatan desa.',
        'Absensi — kehadiran pegawai dan laporan kinerja.',
        'Antrian — antrian digital untuk hari ramai.',
        'PPID Desa, Media & TV, dan Pengumuman.',
      ]],
      ['Tips', [
        'Klik ikon ? saat berada di sub-tab Antrian untuk panduan khusus antrian digital.',
      ]],
    ],
  },

  agenda: {
    judul: 'Agenda Desa',
    icon: 'fas fa-calendar-days',
    bagian: [
      ['Sub-tab', [
        'Kalender — tampilan kalender bulanan.',
        'Daftar Kegiatan — agenda + filter kategori.',
        'Pengumuman — mading digital dan tayangan layar TV.',
        'Dokumentasi — kegiatan yang memuat LINK_DOKUMENTASI.',
        'Pengingat — daftar pengingat jadwal.',
      ]],
      ['Tips', [
        'Isi kolom LINK_DOKUMENTASI di agenda agar kegiatan muncul otomatis di sub-tab Dokumentasi.',
      ]],
    ],
  },

  perjadin: {
    judul: 'Perjalanan Dinas',
    icon: 'fas fa-route',
    bagian: [
      ['3 Sub-tab', [
        'SPT & SPD — buat SPT multi-pegawai, generate PDF SPT & SPD.',
        'Laporan — isi laporan perjalanan + generate PDF.',
        'Data Pegawai — master pegawai (input sekali, dipakai ulang).',
      ]],
      ['Cara buat SPT', [
        'Pastikan pegawai sudah terdaftar di tab Data Pegawai.',
        'Klik "Buat SPT Baru", isi field, lalu pilih pegawai.',
        'Simpan → buka detail → Generate PDF SPT / Generate Semua PDF SPD → Download ZIP.',
      ]],
    ],
  },

  pengaduan: {
    judul: 'Pengaduan Masyarakat',
    icon: 'fas fa-comment-dots',
    bagian: [
      ['Cara proses', [
        'Klik baris pengaduan untuk membuka modal detail.',
        'Klik Edit → ubah status dan isi respon admin → Simpan.',
      ]],
      ['Status', [
        'Baru — belum ditangani · Diproses — sedang ditangani · Selesai — sudah ditangani · Ditolak — tidak valid.',
      ]],
    ],
  },

  keuangan: {
    judul: 'Keuangan Kampung',
    icon: 'fas fa-coins',
    bagian: [
      ['Alur pengelolaan (Permendagri 20/2018)', [
        'Perencanaan: Sumber Dana, APBKam, RAK, RAB — fondasi pagu anggaran.',
        'Pelaksanaan: Nominatif (Siltap, BPD, RT otomatis), SPP & SPJ, Cetak Nominatif/Hadir.',
        'Penatausahaan: BKU, Buku Pembantu, Rekonsiliasi Bank.',
        'Pelaporan: LRA, Snapshot Saldo, Cetak LRA PDF.',
        'Pertanggungjawaban: Tutup Buku — kunci transaksi akhir bulan.',
      ]],
      ['Kontrol & keamanan', [
        'Rekonsiliasi Bank: upload CSV mutasi rekening → Auto Match → cocokkan sisanya manual.',
        'AwasNara: deteksi anomali otomatis di Ringkasan, lalu Tandai Reviewed.',
        'OTP Aksi Kritis: Tutup Buku, Buka Kunci, Hapus BKU final, dan Hapus SPP butuh kode OTP (berlaku 5 menit).',
      ]],
    ],
  },

  laporan: {
    judul: 'Laporan & Statistik',
    icon: 'fas fa-chart-simple',
    bagian: [
      ['Grup utama', [
        'Pusat Analisis — ringkasan, Laporan Eksekutif, Cetak Ringkas, Inklusi, Indeks Kesejahteraan, Anomali, Insight, Smart Analytics.',
        'Analitik Lanjutan — Kualitas Data, Kepatuhan, Korelasi, Prediktif, Benchmark, Time Machine, Tanya AI, Report Builder.',
        'Demografi, Ekonomi & Aset, Sektor Kampung, BUMDes & Aset Desa, Bank Sampah.',
        'Laporan Bulanan (Narasi AI & Bagikan WA), Ekspor Data, Ekspor SPLP.',
      ]],
      ['Tips', [
        'Ketik pertanyaan natural di "Tanya AI", misalnya "berapa saldo kas tahun ini".',
        'Buat link laporan tanpa login lewat "Buat Link Publik" di grup Laporan Bulanan.',
      ]],
    ],
  },

  gis: {
    judul: 'Peta Terpadu',
    icon: 'fas fa-map-marked-alt',
    bagian: [
      ['Fitur', [
        'Sebaran spasial penduduk, aset warga, aset desa, posyandu, dan infrastruktur dalam satu peta.',
        'Kontrol layer untuk menyalakan/mematikan tiap lapisan data.',
      ]],
      ['Tips', [
        'Titik peta hanya muncul bila koordinat GPS valid sudah diisi di sheet sumber.',
      ]],
    ],
  },

  penduduk: {
    judul: 'Kependudukan',
    icon: 'fas fa-users',
    bagian: [
      ['Sub-tab', [
        'Data Penduduk — daftar warga, pencarian, filter, dan Impor Penduduk.',
        'Kartu Keluarga — daftar KK beserta anggotanya.',
        'Buku Mutasi — catat kelahiran, kematian, pindah, nikah, cerai.',
        'KIA — Kartu Identitas Anak 0–17 tahun + pantau anak belum punya KIA.',
        'Kecerdasan Data — analitik, kualitas data, dan Tanya AI.',
      ]],
      ['Tips', [
        'Cari nama/NIK di kolom atas lalu klik hasil Warga untuk membuka Profil 360 (keluarga, aset, peta, bansos, desil, kelembagaan).',
        'Profil 360 juga bisa dibuka dari ikon pada baris Data Penduduk, lewat tautan ?nik=<16 digit NIK>, atau dicetak/disimpan sebagai PDF lewat tombol Cetak / PDF.',
        'Klik baris tabel untuk melihat detail dan Riwayat Peristiwa (timeline kronologi warga).',
        'Warga yang meninggal TIDAK dihapus — hanya diberi keterangan.',
        'Catat kelahiran membutuhkan NIK Ibu yang sudah terdaftar.',
      ]],
    ],
  },

  bansos: {
    judul: 'Bantuan Sosial',
    icon: 'fas fa-hand-holding-heart',
    bagian: [
      ['Sub-tab', [
        'Data Penerima — daftar penerima + filter.',
        'Penyaluran Bantuan — pencatatan penyaluran.',
        'Laporan — statistik & grafik.',
      ]],
      ['Tips', [
        'Isi kolom PERIODE dengan format konsisten (misal "Januari 2026") supaya filter periode bekerja baik.',
      ]],
    ],
  },

  posyandu: {
    judul: 'Posyandu (6 SPM)',
    icon: 'fas fa-heart-pulse',
    bagian: [
      ['6 Bidang Standar Pelayanan Minimal (Permendagri 13/2024)', [
        'Kesehatan — Data Balita, Pengukuran, Ibu Hamil, Imunisasi, SDIDTK.',
        'Pendidikan — Data Anak, Kegiatan, Perpustakaan, APE.',
        'Pekerjaan Umum — Data Infrastruktur.',
        'Perumahan — Data Rumah & skoring RTLH.',
        'Trantibumlinmas — Log Kejadian, Pos Kamling, Linmas, Peta Bencana.',
        'Sosial — Data Penerima & Penyaluran Bantuan.',
      ]],
      ['Fitur pendukung', [
        'Ringkasan, Peta Sebaran, dan Kelembagaan (profil, kader, pengurus, checklist).',
        'Laporan PDF rekapitulasi 6 SPM berkop surat resmi dan Ekspor Excel.',
      ]],
    ],
  },

  ekonomi: {
    judul: 'Ekonomi & Pemberdayaan',
    icon: 'fas fa-shopping-basket',
    bagian: [
      ['Grup', [
        'Ikhtisar Ekonomi — Economic Cockpit, AI Insight, Price Alert, AI Advisor, Deteksi Hama.',
        'Pelaku Ekonomi — UMKM, Nelayan, KUB, Poktan, Pokdakan, Peternak, Pokdarwis.',
        'Harga & Pasar — input harga komoditas harian, riwayat, master harga, sumber.',
      ]],
      ['Catatan', [
        'Katalog & Kasir ada di menu BUMDes → Perdagangan, bukan di Ekonomi.',
      ]],
    ],
  },

  aset: {
    judul: 'Aset Warga',
    icon: 'fas fa-building',
    bagian: [
      ['Fitur utama', [
        'Ringkasan & BI — total aset, Top 5 Warga Terkaya, tren nilai tahunan.',
        'Peta Aset (GIS) — sebaran Rumah, Lahan, Tambak dengan kontrol layer & heatmap.',
        'Indeks Kesejahteraan — skoring otomatis 6 indikator.',
        'Data Spesifik — Rumah, Lahan, Tambak, Ternak, Alat Produksi, Transportasi, Alat Tangkap.',
        'Peminjaman — pencatatan pinjam/sewa, tarif, denda, notifikasi.',
      ]],
      ['Tips', [
        'Isi koordinat GPS & foto aset agar tampil di Peta Aset; autocomplete warga mempermudah input.',
      ]],
    ],
  },

  aset_desa: {
    judul: 'Aset Desa',
    icon: 'fas fa-landmark',
    bagian: [
      ['Aset milik kampung (bukan aset warga)', [
        'Ringkasan — statistik total aset, nilai buku, alert aset rusak.',
        'Data Aset — inventaris lengkap dengan kodefikasi.',
        'Peta Aset — sebaran geografis bila koordinat tersedia.',
        'Log Mutasi — perpindahan aset (tunggal maupun batch).',
        'Penghapusan — aset rusak berat/hilang + Berita Acara.',
        'Dokumen & Laporan — Buku Inventaris, SK, KIR, Laporan Semester.',
      ]],
    ],
  },

  pembangunan: {
    judul: 'Pembangunan Kampung',
    icon: 'fas fa-helmet-safety',
    bagian: [
      ['Cara pakai', [
        'Buka Data Proyek → Tambah Proyek → isi nama, kategori, tahun, lokasi, anggaran, jadwal.',
        'Update progress berkala lewat Edit; foto milestone bisa ditaruh di kolom milestone.',
        'Sub-tab Laporan menampilkan statistik & grafik proyek.',
      ]],
      ['Halaman publik', [
        'Warga dapat memantau progress proyek lewat halaman publik tanpa login.',
      ]],
    ],
  },

  program: {
    judul: 'Program & Dampak',
    icon: 'fas fa-bullseye',
    bagian: [
      ['Sub-tab', [
        'Ringkasan — ikhtisar program & dampak.',
        'Daftar Program — data program kampung.',
        'Konvergensi — analisis konvergensi antar program.',
        'Kapasitas Lembaga — penilaian kapasitas kelembagaan.',
      ]],
    ],
  },

  bumdes: {
    judul: 'BUMDes',
    icon: 'fas fa-store',
    bagian: [
      ['5 Grup Menu', [
        'Profil — identitas, badan hukum, pengurus.',
        'Unit Usaha — daftar unit (warung, air bersih, dll).',
        'Perdagangan — Katalog Produk + Kasir (POS).',
        'Keuangan — Kas, Utang, Piutang, Aset Tetap.',
        'Laporan — Ringkasan, Restock AI, Laporan SAK EMKM.',
      ]],
      ['Kasir (POS)', [
        'Buka Sesi dulu sebelum transaksi; Tutup Kasir di akhir hari → auto-post ke Kas BUMDes.',
        'Pintasan keyboard: Cmd+K cari produk, Cmd+Enter bayar.',
        'Tanpa Buka Sesi, produk tidak bisa masuk keranjang.',
      ]],
    ],
  },

  lumbung: {
    judul: 'Lumbung Pangan',
    icon: 'fas fa-wheat-awn',
    bagian: [
      ['4 Sub-tab (Permendesa 16/2025)', [
        'Ringkasan — statistik, grafik, stok terkini.',
        'Transaksi — barang masuk (Pembelian, Bantuan, Panen, Hibah) & keluar (Distribusi, Penjualan, Rusak).',
        'Laporan — rekap bulanan per komoditas.',
        'Master Komoditas — daftar barang, satuan, stok minimum.',
      ]],
      ['Tips', [
        'Isi Kuantitas & Total Nilai; Harga Satuan dihitung otomatis (Weighted Average).',
      ]],
    ],
  },

  banksampah: {
    judul: 'Bank Sampah',
    icon: 'fas fa-recycle',
    bagian: [
      ['Alur utama', [
        'Nasabah — daftar warga penyetor + cetak kartu QR & buku tabungan.',
        'Setoran — input sampah masuk (otomatis update saldo).',
        'Penarikan — pencairan saldo (validasi saldo cukup).',
        'Stok & Penjualan — stok per jenis otomatis; tombol "Jual" langsung catat penjualan.',
        'Kas — kas operasional terpisah dari saldo warga.',
        'Penjemputan — Menunggu → Dijemput → Selesai.',
      ]],
    ],
  },

  potensi: {
    judul: 'Potensi & Kebudayaan',
    icon: 'fas fa-seedling',
    bagian: [
      ['Grup', [
        'Ringkasan — statistik SDA, SDM, Lembaga, Prasarana + Ekspor Profil.',
        'Potensi — SDA, SDM, Prasarana, Kelembagaan.',
        'Sosial Budaya — 10 objek pemajuan kebudayaan (UU 5/2017).',
      ]],
      ['Tips', [
        'SDA: catat luas + satuan dan produksi + satuan; SDM cukup data agregat.',
        'Data di sini terintegrasi ke halaman publik kampung.',
      ]],
    ],
  },

  sdgs: {
    judul: 'SDGs Desa',
    icon: 'fas fa-bullseye',
    bagian: [
      ['Fitur', [
        'Ringkasan + AI Advisor untuk analisis 17 tujuan SDGs Desa.',
        'Goal 1–17 — input & pantau indikator per tujuan.',
      ]],
      ['Beda dengan Indeks Desa', [
        'SDGs Desa = 17 goal dengan ratusan indikator; Indeks Desa = satu skor tunggal status kampung.',
      ]],
    ],
  },

  indeksdesa: {
    judul: 'Indeks Desa',
    icon: 'fas fa-chart-line',
    bagian: [
      ['Apa itu?', [
        'Pengukuran status pembangunan kampung sesuai Permendesa 9/2024: Mandiri, Maju, Berkembang, Tertinggal, atau Sangat Tertinggal.',
        '6 dimensi × 13 sub-dimensi × 48 indikator (Layanan Dasar, Sosial, Ekonomi, Lingkungan, Aksesibilitas, Tata Kelola).',
      ]],
      ['Sub-tab', [
        'Ringkasan — skor agregat + klasifikasi.',
        'Detail Dimensi — per dimensi & sub-dimensi.',
        'Input Skor — input skor per indikator.',
        'Referensi & Tautan — regulasi & portal resmi.',
        'AI Policy Advisor — saran kebijakan berbasis skor.',
      ]],
    ],
  },

  user: {
    judul: 'Kelola User',
    icon: 'fas fa-user-cog',
    bagian: [
      ['Hanya untuk Administrator & Sekretaris Kampung', [
        'Daftar User — tambah/edit akun, reset password, nonaktifkan akun yang tidak dipakai (jangan dihapus).',
        'Log Aktivitas — riwayat login & aksi per user.',
      ]],
      ['Tips', [
        'Pilihan role mengikuti Pola Organisasi di Pengaturan.',
      ]],
    ],
  },

  audit: {
    judul: 'Audit Trail',
    icon: 'fas fa-clipboard-list',
    bagian: [
      ['Siapa yang bisa akses?', [
        'Hanya role SEKDES & ADMIN. Sumber data: sheet LOG_AKTIVITAS.',
      ]],
      ['Cara pakai', [
        'Filter berdasarkan User, Modul, Aksi, tanggal, atau kata kunci.',
        'Klik Ekspor Excel untuk mengunduh log sesuai filter.',
      ]],
      ['Tips', [
        'Cek log seminggu sekali untuk mendeteksi aktivitas mencurigakan.',
      ]],
    ],
  },

  panduan: {
    judul: 'Panduan',
    icon: 'fas fa-book-open',
    bagian: [
      ['Isi', [
        'Dokumentasi lengkap aplikasi Vercel: navigasi, workflow surat, keuangan, kependudukan, keamanan, dan fitur AI.',
        'Untuk panduan singkat sesuai halaman yang sedang dibuka, klik ikon ? di bar atas.',
      ]],
    ],
  },

  pengaturan: {
    judul: 'Pengaturan',
    icon: 'fas fa-gear',
    bagian: [
      ['Sub-tab', [
        'Setelan Aplikasi — konfigurasi inti aplikasi.',
        'Backup & Restore — cadangan dan pemulihan data.',
        'Uji Integrasi — pengujian koneksi ke layanan eksternal.',
        'Status Sistem — kesehatan backend & cache.',
        'Pemeliharaan & File — perawatan file dan data.',
        'Laporan Otomatis — jadwal laporan terjadwal.',
      ]],
      ['Tips', [
        'Penomoran surat per tahun diatur dari menu Layanan Surat → tombol "Atur Counter Surat".',
      ]],
    ],
  },

  pusatpublik: {
    judul: 'Link Publik',
    icon: 'fas fa-link',
    bagian: [
      ['Fitur', [
        'Semua akses ke halaman publik dalam satu tempat.',
        'Klik Buka untuk mengakses, atau QR untuk mencetak kode akses.',
      ]],
    ],
  },

  'antrian-digital': {
    judul: 'Sistem Antrian Digital',
    icon: 'fas fa-ticket-alt',
    bagian: [
      ['Kapan dipakai?', [
        'Hari biasa — event OFF, warga langsung ke petugas.',
        'Hari ramai (BLT, bansos, rapat) — aktifkan event, warga ambil nomor dari KiosK.',
      ]],
      ['Alur', [
        'Buat Event Baru → isi nama, jenis, tanggal, prefix, loket.',
        'Klik Aktifkan pada event draft.',
        'Warga ambil nomor di KiosK Anjungan Mandiri.',
        'Panggil Selanjutnya → Display TV menampilkan nomor + suara otomatis.',
        'Selesaikan Event setelah selesai.',
      ]],
    ],
  },

  'tutupbuku': {
    judul: 'Tutup Buku (Penutupan Kas)',
    icon: 'fas fa-lock',
    bagian: [
      ['Apa itu?', [
        'Sesuai Permendagri 20/2018 Pasal 63, BKU wajib ditutup setiap akhir bulan.',
      ]],
      ['Cara pakai', [
        'Pilih Tahun Anggaran, cari bulan yang akan dikunci, klik Tutup Buku, lalu konfirmasi OTP.',
        'Setelah terkunci, transaksi BKU dan SPP di bulan itu tidak bisa diedit/dihapus.',
        'Bila ada kesalahan fatal, Admin/Sekdes bisa klik Buka Kunci (butuh OTP).',
      ]],
      ['Penting', [
        'Pastikan semua SPJ bulan tersebut sudah lengkap sebelum Tutup Buku.',
      ]],
    ],
  },
}

// Kunci khusus sub-tab bila diperlukan: `${moduleKey}:${subTab}`
export const BANTUAN_SUBTAB = {
  'administrasi:antrian-digital': BANTUAN_DATA['antrian-digital'],
  'keuangan:tutupbuku': BANTUAN_DATA['tutupbuku'],
}

export function bantuanUntuk(moduleKey, subTab) {
  if (moduleKey && subTab && BANTUAN_SUBTAB[`${moduleKey}:${subTab}`]) {
    return BANTUAN_SUBTAB[`${moduleKey}:${subTab}`]
  }
  return (moduleKey && BANTUAN_DATA[moduleKey]) || BANTUAN_DATA.dashboard
}
