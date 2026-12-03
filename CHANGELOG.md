# Catatan perubahan Tumbler

Catat setiap perubahan kode, dokumentasi, konfigurasi, dan dependensi di sini. Tambahkan butir ke **Unreleased** dengan tanggal pengerjaan, dampak, dan hasil verifikasi. Kelompokkan dengan **Added**, **Changed**, **Fixed**, **Removed**, atau **Security** sesuai perubahan. Tandai perubahan yang memutus kompatibilitas. Pindahkan entri ke bagian versi hanya setelah rilis terverifikasi.

Riwayat Git lokal tidak memiliki tag rilis pada baseline `c36e930`. Bagian tanggal yang dipertahankan di bawah merupakan catatan pekerjaan, tanpa nomor versi rilis.

## [Unreleased]

### Added

- 2026-12-02. Menambahkan dokumentasi produk, alur, database, keamanan, UI, engineering, dan kontribusi berdasarkan baseline repo. [Indeks](README.md#direktori-dan-dokumentasi)

### Changed

- 2026-12-02. Memperluas panduan agen, PRD, desain, dan arsitektur dengan acuan lintas dokumen, persyaratan yang dapat ditelusuri, serta perbedaan antara kode saat ini dan target Tumbler. [Panduan agen](AGENTS.md) · [PRD](prd.md) · [Desain](design.md) · [Arsitektur](docs/architecture.md)

Verifikasi dokumentasi mencocokkan 80 halaman Inertia dan 95 pola GET/HEAD dengan registrasi rute, serta 45 tabel, 500 kolom, dan 39 FK dengan sumber skema. Tautan, struktur Markdown, ruang lingkup diff, dan referensi diagram diperiksa secara statis.

## 2026-12-02

- Membuat catatan perubahan ini dan menambahkan aturan pencatatan untuk agen. [Panduan agen](AGENTS.md#catatan-perubahan)
- Memasang BMad Core Tools dan Method 7.1.0 untuk Codex. Mengatur Tumbler sebagai proyek satu repo dengan keluaran lokal di `_bmad-output/`. [Konfigurasi BMad](_bmad/config.toml)
- Memperbarui `AGENTS.md` dengan aturan repo dan petunjuk membaca PRD, desain, serta arsitektur sesuai tugas. Menyelaraskan panduan pembayaran dengan DOKU. [Panduan agen](AGENTS.md)
- Menetapkan target katalog dalam PRD. Satu model tumbler punya satu halaman, dengan SKU, harga, dan stok untuk tiap kombinasi kapasitas dan warna yang dijual. [PRD](prd.md)
- Menyesuaikan dokumentasi desain untuk tumbler dengan layout storefront yang ada. Menambahkan panduan foto, spesifikasi, pemilihan varian, dan aksesibilitas. [Desain](design.md)
- Mendokumentasikan batas sistem dan alur yang sudah berjalan, termasuk keranjang, checkout, reservasi stok, DOKU, serta Biteship. [Arsitektur](docs/architecture.md)
- Menyimpan riset template dokumentasi untuk pengembangan Tumbler. [Riset template](docs/documentation-template-research.md)
- Mencatat perubahan pada baseline `c36e930`. Dua workflow deployment dihapus dari repo dan sumber beranda mendapat perubahan layout serta kontrol jeda carousel. [Beranda](resources/js/pages/welcome.tsx) · [Catatan deployment](README.md#deployment)

Verifikasi setup BMad dan dokumentasi Tumbler mencakup status kedua modul, 80 tautan lokal yang valid saat diperiksa, dan 135 tes Pest terkait yang lulus. ESLint melaporkan 83 error dan 1 warning pada berkas di luar perubahan setup tersebut.
