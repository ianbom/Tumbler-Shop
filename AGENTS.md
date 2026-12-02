# Panduan agen Tumbler

Tumbler adalah nama kerja toko botol minum yang diadaptasi dari AxeGear. Gunakan pola storefront dan alur e-commerce yang sudah ada. Target katalog adalah satu halaman produk dengan SKU terpisah untuk setiap kombinasi kapasitas dan warna yang dijual.

<!-- bmad:context -->
<!-- Verified 2026-12-02 against 5c58f98. Managed by bmad-project-context. -->

## Baca sesuai tugas

- Katalog, varian, dan cakupan fitur. Baca [PRD](prd.md) untuk aturan bisnis, alur pembeli/admin, dan kriteria penerimaan.
- UI, konten toko, dan aksesibilitas. Baca [panduan desain](design.md) untuk bentuk katalog, foto produk, dan keadaan pemilih varian.
- Perubahan lintas modul, stok, pembayaran, dan pengiriman. Baca [arsitektur](docs/architecture.md) untuk perilaku saat ini, batas modul, dan kontrak integrasi.
- Jika `.codegraph/` berisi indeks, gunakan `codegraph_explore` atau `codegraph explore "<simbol atau pertanyaan>"` sebelum pencarian teks atau pembacaan file untuk memahami kode. Gunakan pencarian biasa jika indeks belum tersedia.

## Batas implementasi

- Backend Laravel 13 dan PHP 8.3+, frontend Inertia 3, React 19, dan TypeScript. Rute berawal di `routes/web.php` dan `routes/api.php`. Halaman Inertia ada di `resources/js/pages`.
- `resources/js/actions`, `resources/js/routes`, dan `resources/js/wayfinder` adalah hasil Wayfinder. Ubah rute/controller Laravel dan regenerasikan lewat plugin Vite. Gunakan fungsi rute hasil Wayfinder untuk tautan dan form Laravel.
- Browser masuk lewat `resources/js/app.tsx` dan `resources/css/app.css`. Perubahan shared props di `app/Http/Middleware/HandleInertiaRequests.php` memengaruhi semua halaman.
- `@/*` mengarah ke `resources/js/*`. Gunakan top-level type imports dan urutan grup import ESLint. ESLint mengecualikan direktori Wayfinder dan `resources/js/components/ui/*`. Pertahankan pengecualian optimasi Vite untuk `leaflet` dan `react-leaflet` kecuali perilaku peta diuji kembali.

## Setup dan verifikasi

- `composer run setup` menyiapkan dependensi, `.env`, key, migrasi, dan build. `composer run dev` menjalankan Laravel, Vite, worker antrean, dan scheduler. Default lokal memakai SQLite dan driver database untuk session, cache, serta queue.
- Checkout memakai DOKU dan Biteship. Rujuk `.env.example` serta `config/services.php` untuk nama konfigurasi. Gunakan HTTP fake untuk tes aplikasi yang menyentuh provider.
- `composer run ci:check` menjalankan ESLint, Prettier, TypeScript, Pint, dan Pest. Gunakan `composer test` untuk sisi PHP. Untuk satu kasus gunakan `php artisan test --filter="nama tes"`.
- Tes Pest memakai SQLite in-memory, array cache/session/mail, dan antrean sinkron. Aktifkan `RefreshDatabase` di tes yang memerlukan isolasi database. Untuk frontend gunakan `npm run lint:check`, `npm run format:check`, dan `npm run types:check`.
- Terapkan formatter secara sengaja. `composer run lint` menjalankan Pint, `npm run lint` memperbaiki temuan ESLint, dan `npm run format` menulis ulang file yang cocok di `resources/`.

<!-- /bmad:context -->

## BMad di Codex

- Dalam sesi Codex baru, gunakan `$bmad` untuk status dan memilih workflow. Untuk pembaruan instruksi repo gunakan `$bmad-project-context`. Untuk revisi produk, UX, atau arsitektur, sebutkan dokumen yang relevan dari daftar di atas.
- BMad Core Tools dan Method dipasang per proyek. Konfigurasi tim berada di `_bmad/config.toml`. Simpan artefak kerja BMad di `_bmad-output/`. Perbarui dokumen yang ditautkan di atas saat keputusan menjadi acuan proyek.
- Periksa instalasi dengan `npx --yes bmad-method@7.1.0 status`.

## Catatan perubahan

Setiap selesai mengubah repo, catat perubahan di [CHANGELOG.md](CHANGELOG.md) pada tanggal pengerjaan. Tulis satu butir per perubahan yang berkaitan, sertakan area yang terdampak, alasan bila relevan, dan hasil verifikasi yang dijalankan.
