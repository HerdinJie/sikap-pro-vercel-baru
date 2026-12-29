// Panduan pengguna SIKAP-PRO versi Vercel.
// Ditulis untuk fitur yang benar-benar ada di aplikasi ini (bukan janji).

export const PANDUAN_SECTIONS = [
  {
    judul: 'Mulai & Navigasi',
    isi: [
      'Masuk dengan username dan password petugas. Jika 2FA aktif, masukkan kode OTP 6 digit dari Telegram.',
      'Sidebar kiri berisi 28 menu yang tersaring sesuai role akun. Menu disembunyikan jika role Anda tidak berhak.',
      'Bar di atas isi halaman (breadcrumb) menunjukkan posisi Anda: Dashboard › Menu › Sub-tab.',
      'Panel "Tampilan" di bawah sidebar mengatur Mode Gelap, ukuran Font, Kontras Tinggi, dan 4 tema warna (Biru, Hijau, Merah, Ungu). Preferensi tersimpan di browser.',
      'Sesi otomatis berakhir setelah 15 menit tanpa aktivitas. Simpan pekerjaan sebelum meninggalkan layar.',
    ],
  },
  {
    judul: 'Dashboard',
    isi: [
      'Menampilkan ringkasan kampung: total penduduk, KK, komposisi laki-laki/perempuan, surat bulan ini, dan pengaduan.',
      'Strip "Hari ini di kampung" merangkum antrean kerja sesuai role (surat menunggu, pengaduan baru, bansos belum salur, kegiatan hari ini, SPT hari ini, imunisasi terlambat). Klik chip untuk membuka modul terkait.',
      'Kartu Pengumuman menampilkan pengumuman aktif (Mendesak didahulukan). Kartu Agenda menampilkan kegiatan 7 hari ke depan.',
      '4 kartu Sektor Kampung merangkum Kesehatan, Bank Sampah, Sosial, dan Infrastruktur.',
      'Grafik di bawah merangkum umur, RT, status perkawinan, dan pekerjaan.',
    ],
  },
  {
    judul: 'Layanan Surat',
    isi: [
      'Tab "Buat Surat Baru": pilih kategori (A–E) → pilih jenis surat → isi form. Field bertanda * wajib. Autocomplete warga mencari berdasarkan NIK/nama dan mengisi alamat atau field lain otomatis.',
      'Klik "Buat Surat & Simpan PDF". Jika workflow approval aktif, surat dibuat sebagai DRAFT berwatermark; nomor resmi diisi saat disetujui. Jika tidak, surat langsung final bernomor.',
      'Tab "Arsip Surat" hanya berisi surat final. Tab "Draft & Menunggu" berisi draft, revisi, dan surat yang menunggu verifikasi.',
      'Alur approval: Draft → Kirim ke Sekdes → (Setujui/Revisi) → mensetujui tahap 2? Menunggu Kades → (Setujui/Revisi) → Selesai.',
      'Maksimal 3 kali revisi per surat. Self-approval diblokir: pembuat tidak bisa menyetujui suratnya sendiri.',
      'Tab "Antri Surat Warga" menampilkan antrian dari portal warga; petugas menandai Selesai atau Batal.',
      'Tab "Approval" hanya muncul untuk SEKDES/KADES.',
    ],
  },
  {
    judul: 'Administrasi',
    isi: [
      'Surat Masuk/Keluar, Buku Tamu, Agenda Ekspedisi, Inventaris, Register LKD, Pemerintahan (perangkat, BPD, sejarah), serta Pengumuman dan Produk Hukum bisa ditambah, diedit, dan dihapus.',
      'Tombol tambah ada di atas tabel; edit/hapus ada di kolom Aksi tiap baris.',
      'Input Absensi Harian: pilih tanggal, isi status tiap pegawai, klik "Semua Hadir" bila perlu, lalu Simpan. Data tanggal yang sama akan ditimpa.',
    ],
  },
  {
    judul: 'Agenda',
    isi: [
      'Daftar kegiatan dengan filter pencarian, bulan, dan tahun.',
      'Tambah/edit kegiatan: judul, deskripsi, tanggal mulai/selesai, tempat, penanggung jawab, peserta, kategori, status, dan pilihan tampil ke warga.',
      'Kegiatan dengan status Dibatalkan tidak dihitung sebagai kegiatan berjalan.',
    ],
  },
  {
    judul: 'Pengaduan',
    isi: [
      'Daftar pengaduan warga dengan filter status dan pencarian.',
      'Tambah/edit: NIK pelapor (16 digit), subjek, jenis, isi, status, target tindak lanjut, respon admin, link dokumentasi, dan koordinat.',
      'Pengaduan yang diselesaikan dengan respon admin akan dikirim ke warga melalui WhatsApp jika nomor warga tersedia dan Fonnte aktif.',
    ],
  },
  {
    judul: 'Keuangan',
    isi: [
      'Semua tab mengikuti tahun anggaran aktif. Gunakan filter Tahun untuk berpindah periode.',
      'BKU: tambah transaksi (tanggal, uraian, jenis, nominal, kode rekening, sumber dana), edit, hapus, dan Sahkan (Final). Transaksi Final tetap bisa diedit tetapi sebaiknya tidak.',
      'APBKam: input pagu per kode rekening (master standar). RAB/RAK mengikuti pagu ini.',
      'RAK: isi rencana kas 12 bulan per rekening. Selisih terhadap pagu dihitung langsung; merah berarti melebihi pagu.',
      'SPP & SPJ: Buat SPP → Ajukan → Verifikasi (Sekdes) → Setujui (Kades) → Cairkan (Bendahara / Kaur Keuangan, otomatis membuat BKU) → Input SPJ (unggah dokumen).',
      'Tab Laporan/LRA/Pembantu/Snapshot/Rekonsiliasi/Tutup Buku menampilkan data pendukung. Gunakan tombol Excel untuk mengunduh data yang sedang ditampilkan.',
    ],
  },
  {
    judul: 'Laporan & Analisis',
    isi: [
      '17 sub-tab: Pusat Analisis, Demografi, Ekonomi & Aset, Sektor Kampung, BUMDes & Aset, Bank Sampah, Laporan Bulanan, Kualitas Data, Kepatuhan, Korelasi, Alert Prediktif, Benchmark, Anomali, Indeks Kesejahteraan, Insight, Time Machine, dan Tren Multi-Tahun.',
      'Filter RT/tahun/bulan muncul di tab yang membutuhkannya. Angka besar ditampilkan sebagai kartu; rincian sebagai tabel.',
      'Kualitas Data memberi skor 0–100; Kepatuhan memberi grade A–E untuk kewajiban regulasi.',
    ],
  },
  {
    judul: 'Peta Terpadu',
    isi: [
      'Peta satelit/jalan dengan 7 lapisan: batas wilayah, pembangunan, pengaduan, aset desa, aset warga, UMKM, dan rawan bencana.',
      'Panel Kontrol Peta di kiri atas untuk menyalakan/mematikan lapisan dan menghitung jumlah titik.',
      'Choropleth mewarnai wilayah berdasarkan jumlah penduduk, UMKM, RTLH, atau stunting. Klik poligon untuk detail.',
      'Popup titik menampilkan foto (dari Drive), status, dan nilai aset/proyek.',
    ],
  },
  {
    judul: 'Kependudukan',
    isi: [
      'Data Penduduk: filter RT, jenis kelamin, status kawin; pencarian dan filter lanjutan (umur, pendidikan, pekerjaan).',
      'Tambah Penduduk memerlukan NIK 16 digit unik dan nama. Edit mempertahankan NIK.',
      'Hapus bersifat permanen dan hanya untuk SEKDES/ADMIN. Untuk warga meninggal/pindah gunakan Buku Mutasi, bukan hapus.',
      'Detail warga menampilkan data MASTER_DATA dan ekstensi (golongan darah, orang tua, paspor, dll.).',
    ],
  },
  {
    judul: 'Bantuan Sosial',
    isi: [
      'Daftar penerima dengan CRUD. NIK wajib 16 digit.',
      'Isi periode secara konsisten (mis. "Januari 2026") agar filter dan rekap bekerja.',
      'Status: Belum Tersalurkan, Tersalurkan, atau Ditolak.',
    ],
  },
  {
    judul: 'Posyandu (6 SPM)',
    isi: [
      'Bidang: Kesehatan, Pendidikan, Pekerjaan Umum, Perumahan, Trantibumlinmas, dan Sosial, ditambah Ringkasan, Peta, dan Kelembagaan.',
      'Kesehatan: Data Balita, Pengukuran (Z-score WHO otomatis), Ibu Hamil + ANC, Imunisasi, dan Laporan stunting/BGM.',
      'Data lain: rumah (skor kelayakan), infrastruktur, kejadian, Pos Kamling, Linmas, data sosial, penyaluran bantuan, perpustakaan, APE, kader, dan pengurus.',
      'Form Pengukuran memakai dropdown balita aktif; Z-score dan status gizi dihitung backend.',
    ],
  },
  {
    judul: 'Ekonomi',
    isi: [
      'Ikhtisar Ekonomi: skor kesehatan ekonomi, AI Morning Briefing, 4 KPI, radar sektor, dan Top 5 produk.',
      'Pelaku Ekonomi: UMKM, Kelompok Nelayan, KUB, Poktan, Pokdakan, Peternak, Pokdarwis. Semua bisa ditambah, diedit, dihapus.',
      'Harga & Pasar: input harga harian per komoditas dan sumber, riwayat & tren, serta master komoditas/sumber harga.',
    ],
  },
  {
    judul: 'Aset Warga & Aset Desa',
    isi: [
      'Aset Warga: rumah, lahan, tambak, ternak, alat produksi, transportasi, alat tangkap. Peta aset menampilkan sebaran titik; peminjaman aset tercatat dengan tanggal pinjam/kembali.',
      'Aset Desa: data inventaris dengan kodefikasi Berau, mutasi lokasi, penghapusan (berita acara), perawatan, peminjaman, peta, statistik, dan dokumen KIR.',
      'Nilai buku dihitung otomatis dari nilai perolehan dan umur ekonomis.',
    ],
  },
  {
    judul: 'BUMDes',
    isi: [
      'Profil BUMDes berisi identitas, badan hukum, pengurus, modal, visi/misi, dan mitra.',
      'Unit Usaha: daftar unit usaha; Kas: pemasukan/pengeluaran per unit; Aset Tetap: nilai perolehan, umur ekonomis, nilai buku.',
      'Kasir (POS): buka sesi kasir (pilih unit atau Warung Umum), klik produk, atur qty, pilih metode, lalu Proses Pembayaran. Setelah sukses Anda bisa mencetak struk atau mengirimnya ke WhatsApp.',
      'Riwayat Kasir: filter transaksi, lihat detail, cetak ulang struk, dan void (stok dikembalikan).',
    ],
  },
  {
    judul: 'Program & Dampak',
    isi: [
      'Ringkasan menampilkan jumlah program, indikator, capaian, dan program yang perlu perhatian.',
      'Daftar Program: klik Detail untuk membuka panel 3 tab (Indikator, Kegiatan & Anggaran, Penerima Manfaat). Tambah/hapus data langsung dari panel.',
      'Konvergensi menyorot stunting tanpa bansos dan penerima bansos dengan rumah RTLH.',
      'Kapasitas Lembaga: checklist penilaian kelembagaan menghasilkan skor.',
    ],
  },
  {
    judul: 'Bank Sampah & Lumbung',
    isi: [
      'Bank Sampah: Nasabah (saldo), Setoran (harga per kg otomatis dari jenis), Penarikan (ditolak bila saldo kurang), Jenis Sampah, dan Ringkasan dashboard.',
      'Lumbung Pangan: komoditas, transaksi masuk/keluar, stok berbobot rata-rata, dan laporan bulanan. Peringatan muncul bila stok keluar melebihi stok fisik.',
    ],
  },
  {
    judul: 'SDGs Desa & Indeks Desa',
    isi: [
      'SDGs: Ringkasan + Goal 1–17. Tabel indikator menunjukkan capaian, target, status (Tercapai/Belum/N-A), dan tombol "Isi" menuju modul sumber bila data belum ada. Filter RT tersedia.',
      'Indeks Desa: Snapshot menampilkan nilai 6 dimensi dan status klasifikasi. Isi skor per dimensi lewat "Input Skor" → backend menghitung nilai berbobot dan klasifikasi.',
    ],
  },
  {
    judul: 'Pengguna & Audit',
    isi: [
      'Kelola User (SEKDES/ADMIN): tambah user, edit (termasuk reset password), hapus. Role menentukan menu yang terlihat.',
      'Role yang tersedia: KADES, SEKDES, ADMIN, KAUR_KASI, KAUR_KEU, BENDAHARA, OPERATOR, USER, BUMDES_ADMIN, BUMDES_PENGAWAS, WARGA.',
      'Audit Trail menampilkan LOG_AKTIVITAS: waktu, user, aksi, modul, keterangan, IP. Bisa difilter per kolom dan diekspor.',
    ],
  },
  {
    judul: 'Pengaturan',
    isi: [
      'Semua setelan aplikasi ditampilkan per kelompok. Ubah nilai yang perlu, lalu klik "Simpan Semua" (muncul di bawah) dan konfirmasi.',
      'Nilai rahasia seperti token bot/API ditampilkan sebagai [DI-SCRIPT-PROPERTIES] dan tidak bisa diubah dari browser; ubah di Script Properties Apps Script.',
      'Hati-hati: perubahan berlaku untuk semua pengguna dan bisa memengaruhi integrasi (Telegram, WhatsApp, folder Drive, workflow surat).',
    ],
  },
  {
    judul: 'Link Publik & Halaman Tanpa Login',
    isi: [
      'Menu "Link Publik" berisi kartu untuk membuka, menyalin link, atau menampilkan QR (bisa diunduh PNG) dari semua halaman publik.',
      '#/publik: portal transparansi (11 tab data publik). #/warga: portal warga (login NIK + tanggal lahir). #/kiosk: anjungan mandiri. #/display: TV antrian. #/tv: command center TV.',
      'Halaman verifikasi surat/aset memakai token QR pada dokumen. Laporan publik dibuat dari Laporan → Laporan Bulanan → "Buat Link Publik".',
    ],
  },
  {
    judul: 'Portal Warga (#/warga)',
    isi: [
      'Masuk dengan NIK dan tanggal lahir; pendaftaran juga tersedia (opsional No HP untuk notifikasi WhatsApp).',
      'Menu: Profil, Keluarga, Riwayat Surat, Bantuan Sosial, Pengaduan, Pengumuman, Agenda, Kontak Kampung, dan Antri Surat.',
      'Pengaduan bisa dikirim dari portal. Antrian surat bisa diambil, diedit, atau dibatalkan selama status masih Menunggu.',
      'Sesi berakhir otomatis setelah 30 menit tanpa aktivitas.',
    ],
  },
  {
    judul: 'Tips & Troubleshooting',
    isi: [
      'Data tidak berubah setelah diedit di spreadsheet? Klik tombol Sync di topbar (di GAS) atau muat ulang halaman; backend punya cache.',
      'Kolom tabel kosong? Biasanya nama kolom frontend tidak cocok dengan header sheet. Laporkan menu + nama kolomnya.',
      'Aksi tulis gagal dengan pesan "aksi tidak dikenali"? Backend ApiHttp.gs belum versi terbaru; paste ulang dan Deploy → New version.',
      'Error 404 di console umumnya favicon lama; sudah diperbaiki dengan favicon inline.',
      'Gunakan tombol Excel di header modul untuk mengunduh data sesuai filter (hingga 5.000 baris).',
    ],
  },
  {
    judul: 'Pemerintahan & BPD',
    isi: [
      'Perangkat Kampung: catat Kades, Sekdes, Kaur, Kasi, staf lengkap dengan NIK, NIP, jabatan, pendidikan, SK, tupoksi, foto, dan status.',
      'BPD: daftar anggota Badan Permusyawaratan Desa beserta periode, dapil, komisi, dan SK.',
      'Sejarah Kampung: kronologi dan milestone dalam bentuk timeline, bisa berstatus Publik atau Draft.',
    ],
  },
  {
    judul: 'Produk Hukum',
    isi: [
      'Mencatat Perkam, Perkakam, SK Kepala Kampung, dan peraturan lain: jenis, nomor, tahun, tentang, tanggal ditetapkan, status, ringkasan, dasar hukum, dan link PDF.',
      'Dokumen berstatus Berlaku tampil di halaman publik (tab Produk Hukum) bila publikasi aktif.',
      'Gunakan ringkasan singkat agar warga mudah memahami isi peraturan.',
    ],
  },
  {
    judul: 'Perjalanan Dinas',
    isi: [
      'Data Pegawai: master pegawai (nama, NIK, jabatan, tingkat biaya, status) dipakai form SPT dan absensi.',
      'SPT & SPD: buat SPT baru dengan tanggal berangkat/kembali, maksud, dasar pelaksanaan, rute, alat angkut, beban anggaran, dan daftar pegawai. Sistem membuat nomor SPT dan SPD per pegawai.',
      'PDF SPT/SPD dan laporan dibuat backend dari template. ZIP mengunduh semua dokumen sekaligus.',
      'Laporan: isi hasil, masalah, solusi, saran; dokumentasi maksimal 3 file.',
    ],
  },
  {
    judul: 'Sumber Dana & APBKam',
    isi: [
      'Sumber Dana dikelola per tahun anggaran: kode, nama, saldo awal. APBKam (pagu) diinput per kode rekening standar (BAS) dengan sumber dana.',
      'Kode rekening 4 = pendapatan, 5 = belanja, 6 = pembiayaan. RAK dan SPP mengikuti pagu ini.',
      'Master rekening berasal dari Perbup; jangan mengubah kode sembarangan karena semua modul keuangan merujuk ke sana.',
    ],
  },
  {
    judul: 'SPP & SPJ',
    isi: [
      'Alur: Buat SPP (rincian barang + pajak) → Ajukan → Verifikasi Sekdes → Setujui Kades → Cairkan Bendahara / Kaur Keuangan (otomatis menulis BKU) → Input SPJ (unggah dokumen).',
      'Pajak dihitung otomatis: PPN 11%, PPh 22 (1,5% ber-NPWP / 3% tanpa), PPh 23 2%, PPh 4(2). Bruto ≤ Rp2 juta atau rekening pegawai/pembiayaan dibebaskan.',
      'SPP berstatus Final dikunci dari edit/hapus biasa; aksi kritis memerlukan OTP.',
      'SPJ: pilih jenis dokumen wajib (SPTB, BAHP, BAST, nota, bukti pajak, dokumentasi), unggah PDF/gambar maks 5 MB, lalu simpan.',
    ],
  },
  {
    judul: 'RAB',
    isi: [
      'Kegiatan RAB terhubung ke bidang/sub bidang dan sumber dana, dengan pagu total.',
      'Kelola Item per kegiatan: kode rekening, uraian, volume, satuan, harga satuan; jumlah dihitung otomatis.',
      'Realisasi diambil dari BKU, dibandingkan dengan pagu RAB untuk melihat sisa dan potensi over-budget.',
    ],
  },
  {
    judul: 'Tutup Buku & OTP',
    isi: [
      'Tutup Buku mengunci transaksi BKU dan SPP per bulan. Buka Kunci hanya untuk Sekdes/Admin dengan alasan kuat.',
      'Kedua aksi memerlukan OTP 6 digit dari Telegram. Kode berlaku 5 menit; jika kanal gagal, kode darurat ditampilkan.',
      'Pastikan semua SPJ bulan tersebut lengkap sebelum menutup buku.',
    ],
  },
  {
    judul: 'LRA, Snapshot, dan Rekonsiliasi Bank',
    isi: [
      'LRA: realisasi anggaran per rekening (pagu vs realisasi, sisa, persentase). Bisa dicetak PDF.',
      'Snapshot Saldo: arsip saldo akhir bulan (satu bulan atau setahun). Tidak mengubah BKU.',
      'Rekonsiliasi: unggah CSV mutasi bank, jalankan Auto Match ke BKU, cocokkan sisanya secara manual.',
    ],
  },
  {
    judul: 'Analisis & Laporan',
    isi: [
      'Pusat Analisis menampilkan Village Health Score, kualitas data, korelasi antar modul, alert prediktif, kepatuhan regulasi, dan benchmark kecamatan.',
      'Time Machine menelusuri data historis 12 bulan dari snapshot (atau data live bila snapshot belum ada).',
      'Laporan Eksekutif, Inklusi, Smart Analytics, Demografi, Ekonomi & Aset, Sektor Kampung, BUMDes & Aset, dan Bank Sampah tersedia sebagai sub-tab.',
      'Ekspor Data mengunduh 25 modul ke Excel; Ekspor SPLP menghasilkan 3 sheet standar Satu Data Indonesia + CSV.',
    ],
  },
  {
    judul: 'Dashboard TV, Display, dan KiosK',
    isi: [
      'Dashboard TV (#/tv): command center untuk TV kantor — antrian, surat hari ini, saldo kas, pembangunan, kependudukan, pengumuman. Refresh 30 detik.',
      'Display Antrian (#/display): nomor dipanggil raksasa + suara panggilan. Refresh 3 detik. Gunakan tombol bisu bila perlu.',
      'KiosK (#/kiosk): anjungan untuk warga mengambil nomor antrian atau membuat surat mandiri. Kembali otomatis setelah 90 detik tidak dipakai.',
    ],
  },
  {
    judul: 'Audit Trail',
    isi: [
      'Mencatat aktivitas sistem: waktu, user, aksi, modul, keterangan, NIK terkait, dan IP.',
      'Bisa difilter per kolom dan diekspor Excel. Hanya SEKDES/ADMIN yang dapat mengaksesnya.',
      'Periksa berkala untuk aktivitas mencurigakan (login jam ganjil, edit massal, hapus data).',
    ],
  },
  {
    judul: 'Backup & Restore',
    isi: [
      'Backup menyalin seluruh spreadsheet ke Google Drive. Backup lama dibersihkan otomatis sesuai retensi.',
      'Restore menimpa data saat ini. Pengaman: role SEKDES/ADMIN, password restore, ketik RESTORE, dan konfirmasi; sistem juga membuat safety backup dulu.',
      'Akun user, log login, dan SETTING tidak ikut dipulihkan agar tidak menimpa konfigurasi terkini.',
      'Jangan pernah restore dari file backup yang diunggah manual; hanya dari backup yang dibuat sistem ini.',
    ],
  },
  {
    judul: 'PWA (Install di HP/PC)',
    isi: [
      'Banner install muncul setelah beberapa detik; bisa ditutup selama 14 hari.',
      'iPhone/iPad: buka di Safari → Share → Add to Home Screen.',
      'Android: menu ⋮ → Install app / Add to Home screen.',
      'Desktop Chrome/Edge: ikon install di address bar atau menu → Install page as app.',
    ],
  },
  {
    judul: 'Kode Klasifikasi Surat',
    isi: [
      'Penomoran mengikuti Permendagri 83/2022 dan Perbup Berau 41/2024. Format contoh: 001/400.12.2.1/PEM-KPB/X/2026.',
      'Kode klasifikasi diatur per template di sheet TEMPLATE_SURAT dan bisa disinkronkan lewat menu Keuangan/Surat di GAS.',
      'Prefix internal (A–E) hanya untuk kategori kiosk; nomor resmi tetap mengikuti kode klasifikasi.',
    ],
  },
  {
    judul: 'KIA (Kartu Identitas Anak)',
    isi: [
      'KIA untuk anak 0–17 tahun. Dua tampilan: anak yang belum punya KIA dan daftar KIA terdaftar.',
      'Isi nomor KIA, tanggal terbit (masa berlaku dihitung otomatis sesuai Permendagri 2/2016), foto, dan data orang tua.',
      'Gunakan filter usia (balita, SD, SMP/SMA) saat mendata ulang.',
    ],
  },

]
