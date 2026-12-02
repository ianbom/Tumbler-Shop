# Catatan perubahan Tumbler

Catat setiap perubahan kode, dokumentasi, konfigurasi, dan dependensi di sini. Urutkan tanggal terbaru di atas. Tambahkan butir ke bagian tanggal yang sama jika sudah ada. Sertakan ringkasan, berkas atau area yang berubah, dan hasil verifikasi bila tersedia.

## 2026-12-02

- Membuat catatan perubahan ini dan menambahkan aturan pencatatan untuk agen. [Panduan agen](AGENTS.md#catatan-perubahan)
- Memasang BMad Core Tools dan Method 7.1.0 untuk Codex. Mengatur Tumbler sebagai proyek satu repo dengan keluaran lokal di `_bmad-output/`. [Konfigurasi BMad](_bmad/config.toml)
- Memperbarui `AGENTS.md` dengan aturan repo dan petunjuk membaca PRD, desain, serta arsitektur sesuai tugas. Menyelaraskan panduan pembayaran dengan DOKU. [Panduan agen](AGENTS.md)
- Menetapkan target katalog dalam PRD. Satu model tumbler punya satu halaman, dengan SKU, harga, dan stok untuk tiap kombinasi kapasitas dan warna yang dijual. [PRD](prd.md)
- Menyesuaikan dokumentasi desain untuk tumbler dengan layout storefront yang ada. Menambahkan panduan foto, spesifikasi, pemilihan varian, dan aksesibilitas. [Desain](design.md)
- Mendokumentasikan batas sistem dan alur yang sudah berjalan, termasuk keranjang, checkout, reservasi stok, DOKU, serta Biteship. [Arsitektur](docs/architecture.md)
- Menyimpan riset template dokumentasi untuk pengembangan Tumbler. [Riset template](docs/documentation-template-research.md)

Verifikasi setup BMad dan dokumentasi Tumbler mencakup status kedua modul, 80 tautan lokal yang valid saat diperiksa, dan 135 tes Pest terkait yang lulus. ESLint melaporkan 83 error dan 1 warning pada berkas di luar perubahan setup tersebut.
